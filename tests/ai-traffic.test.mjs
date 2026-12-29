import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

test("AI requests stay out of guest views and private values stay out of logs", async () => {
  const src = readFileSync(new URL("../lib/portal/listing-metrics.ts", import.meta.url), "utf8");
  const {recordView} = await import("data:text/javascript,"+encodeURIComponent(stripTypeScriptTypes(src)));
  const messages = [];
  const writes = [];
  const db = {run: async (...args) => writes.push(args)};
  const original = console.log;
  try {
    console.log = msg => messages.push(JSON.parse(msg));
    for (const agent of ["GPTBot","ChatGPT-User","OAI-SearchBot","Mozilla"]) {
      const r = new Request("https://kamehame-japan.com/en/kyoto/evening-with-geiko/?name=private", {headers:{"user-agent":agent+"/1.0"}});
      await recordView(db,r,new Response("",{headers:{"content-type":"text/html"}}));
      await recordView(db,r,new Response("",{status:404}));
    }
  } finally {console.log = original}
  assert.deepEqual(messages, ["gptbot","chatgpt-user","oai-searchbot"].map(agent=>({event:"ai_public_html",agent,topic:"geisha"})));
  assert.equal(writes.length,1);
});
