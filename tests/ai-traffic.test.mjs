import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

const load = async () => {
  const src = readFileSync(new URL("../lib/portal/listing-metrics.ts", import.meta.url), "utf8");
  return import("data:text/javascript,"+encodeURIComponent(stripTypeScriptTypes(src)));
};
const html = () => new Response("",{headers:{"content-type":"text/html"}});
const capture = async run => {
  const messages = [];
  const original = console.log;
  try { console.log = msg => messages.push(JSON.parse(msg)); await run(); } finally { console.log = original; }
  return messages;
};

test("AI requests stay out of guest views and private values stay out of logs", async () => {
  const {recordView, recordAiVisit} = await load();
  const writes = [];
  const db = {run: async (...args) => writes.push(args)};
  const geiko = path => path === "/en/kyoto/evening-with-geiko/" ? {kind:"experience",lang:"en",slug:"evening-with-geiko"} : null;
  const messages = await capture(async () => {
    for (const agent of ["GPTBot","ChatGPT-User","OAI-SearchBot","Mozilla"]) {
      const r = new Request("https://kamehame-japan.com/en/kyoto/evening-with-geiko/?name=private", {headers:{"user-agent":agent+"/1.0"}});
      for (const out of [html(), new Response("",{status:404})]) if (!recordAiVisit(r,out,geiko)) await recordView(db,r,out);
      await recordView(db,r,html());
    }
  });
  assert.deepEqual(messages, ["gptbot","chatgpt-user","oai-searchbot"].map(agent=>({event:"ai_public_html",agent,kind:"experience",lang:"en",slug:"evening-with-geiko",topic:"geisha"})));
  assert.equal(writes.length,2, "only the browser visit is counted, and an AI agent is skipped even when recordView is called directly");
  assert.ok(!JSON.stringify(messages).includes("private"));
});

test("every AI agent family is recognised, and a page outside the public lists is logged without its path", async () => {
  const {recordAiVisit, aiAgentOf} = await load();
  const agents = ["GPTBot","OAI-SearchBot","ChatGPT-User","ClaudeBot","Claude-SearchBot","Claude-User","anthropic-ai","PerplexityBot","Perplexity-User","Amazonbot","CCBot","Bytespider","meta-externalagent","DuckAssistBot","MistralAI-User","cohere-ai"];
  for (const agent of agents) assert.equal(aiAgentOf(`Mozilla/5.0 (compatible; ${agent}/1.0; +https://example.com/bot)`), agent.toLowerCase());
  for (const ua of ["Mozilla/5.0 (iPhone) Safari/604.1", "Mozilla/5.0 (compatible; Googlebot/2.1)", "Mozilla/5.0 (compatible; bingbot/2.0)", ""]) assert.equal(aiAgentOf(ua), undefined);
  const messages = await capture(async () => {
    const r = path => new Request("https://kamehame-japan.com"+path, {headers:{"user-agent":"Mozilla/5.0 (compatible; Claude-User/1.0)"}});
    // A quote link a guest pasted into an assistant: counted, never named.
    assert.equal(recordAiVisit(r("/en/quote/7f3c2a9e-secret-token/?email=guest%40example.com"), html(), () => null), true);
    assert.equal(recordAiVisit(r("/"), html(), () => ({kind:"home",lang:"en"})), true);
    // Not a public HTML page: nothing is logged, and it is still not a guest view.
    assert.equal(recordAiVisit(r("/en/kyoto/"), new Response("",{status:404}), () => ({kind:"city",lang:"en",slug:"kyoto"})), true);
    assert.equal(recordAiVisit(new Request("https://staging.example.com/en/kyoto/", {headers:{"user-agent":"ClaudeBot/1.0"}}), html(), () => ({kind:"city"})), true);
  });
  assert.deepEqual(messages, [{event:"ai_public_html",agent:"claude-user",kind:"other"},{event:"ai_public_html",agent:"claude-user",kind:"home",lang:"en"}]);
  assert.ok(!/secret|guest|quote/.test(JSON.stringify(messages)));
});
