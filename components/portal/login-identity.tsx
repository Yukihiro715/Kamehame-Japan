/** Server-rendered identity under the sign-in box. The sign-in form itself is
 *  rendered in the browser, so without this the HTML a crawler or a security
 *  filter sees is only "Loading…": a young domain with a bare login page is a
 *  classic phishing heuristic (NordVPN flagged the site on 2026-12-11). Plain
 *  text, both languages, no scripts: who runs the page and how to reach them. */
import Link from "next/link";

export function LoginIdentity({ kind }: { kind: "hotel" | "ops" }) {
  return (
    <section className="pt-login-identity" aria-label="Site operator">
      <p>
        <b>KAMEHAME JAPAN</b> · {kind === "hotel" ? "提携先（ホテル・旅行会社・ガイド）専用の管理画面です。" : "運営スタッフ専用の管理画面です。"}
        {kind === "hotel" ? " Partner portal for hotels, travel agencies and guides working with KAMEHAME JAPAN." : " Operations console for KAMEHAME JAPAN staff."}
      </p>
      <p>
        運営 / Operated by: 株式会社プロセント（Prosent Inc.）, 1-3-1 Kachidoki, Chuo-ku, Tokyo 104-0054, Japan · <a href="mailto:hello@kamehame-japan.com">hello@kamehame-japan.com</a>
      </p>
      <p>
        <Link href="/ja/">kamehame-japan.com</Link> · <Link href="/ja/legal/">特定商取引法に基づく表記</Link> · <Link href="/ja/privacy/">プライバシー</Link> · <Link href="/en/privacy/">Privacy</Link>
      </p>
    </section>
  );
}
