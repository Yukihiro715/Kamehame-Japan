# NordVPN 誤検知（2026-12-11）: 調査メモとメール文面

## 事実
- 2026-12-11 から NordVPN「脅威対策」が kamehame-japan.com 全体を「フィッシングの可能性・高リスク」でブロック（トップ・管理画面とも）。
- Google セーフブラウジング: 危険なし。PhishTank: 未登録。urlscan.io: 履歴なし。ドメイン登録 2026-08-31。
- ログイン画面は JavaScript 実行前の HTML が「読み込み中…」のみで、パスワード設定リンクが `#password-token=` だった。新しいドメイン＋中身の見えないログイン画面＋password を含むURLは自動判定で誤検知されやすい。

## 対応（2026-12-12 公開）
- `/partner/login/` と `/ops/login/` の初期HTMLに運営会社・用途・連絡先・法的ページを静的に表示（`components/portal/login-identity.tsx`、シェルがログイン経路で描画）。
- パスワード設定リンクを `#setup=` に変更（`lib/portal/auth.ts`）。送信済みリンク用に `#password-token=` も受け付ける。
- 残りはオーナー作業: NordVPN サポートへの解除依頼（下記文面）、Google Search Console / Bing Webmaster への登録。

# NordVPN 誤検知の解除依頼メール（英文）

宛先: support@nordvpn.com（または NordVPN サポートチャット）
件名: False positive: kamehame-japan.com flagged as phishing by Threat Protection

---

Hello NordVPN Support,

I am the owner and operator of https://kamehame-japan.com/. Since around 11 December 2026, NordVPN Threat Protection has been blocking the whole domain with the warning "Potential phishing blocked – High risk" (see the attached screenshot). Every page is affected, including the public home page and our partner sign-in page (https://kamehame-japan.com/partner/login/).

This is a false positive. Details:

- Site: https://kamehame-japan.com/ (and all paths under it)
- Operator: Prosent Inc. (株式会社プロセント), 1-3-1 Kachidoki, Chuo-ku, Tokyo 104-0054, Japan. Corporate number (Japan): 7010001232139
- Purpose: an online booking site for cultural and outdoor experiences in Japan (cooking classes, tea ceremony, pottery, hiking and similar). The /partner/ area is a sign-in portal for the hotels, travel agencies and guides that refer their guests to us. It uses e-mail and password sign-in for our own partner accounts only; it never asks for banking details or for credentials of any other service.
- Domain registered 31 August 2026 and operated by us since then; hosted on Cloudflare. HSTS, CSP and the other security headers are in place.
- Google Safe Browsing reports no unsafe content for the domain, and the domain is not listed on PhishTank.
- Contact for verification: hello@kamehame-japan.com. A security.txt is published at https://kamehame-japan.com/.well-known/security.txt.

The block appeared on a password set-up link that we e-mail to new partner users (https://kamehame-japan.com/partner/login/#setup=...). This is our own account-activation flow, not an impersonation of any other brand.

Could you please review the classification and remove kamehame-japan.com from the phishing list? If you need any further information to verify ownership (for example a DNS record or a file on the site), I will add it right away.

Thank you,

伊藤 ゆきひろ / Yukihiro Ito
Prosent Inc. – KAMEHAME JAPAN
hello@kamehame-japan.com
https://kamehame-japan.com/

---

# 提携先・お客様向けの案内メール（日本語）

件名: 【KAMEHAME JAPAN】一部のセキュリティソフトで表示される警告について

---

〇〇様

いつもお世話になっております。KAMEHAME JAPAN（株式会社プロセント）の伊藤です。

KAMEHAME JAPAN のサイト（kamehame-japan.com）や提携先向け管理画面を開いた際に、NordVPN の「脅威対策」機能をお使いの環境で「フィッシングの可能性をブロックしました」という警告が表示される事象を確認しております。ご心配をおかけし申し訳ございません。

調査の結果、これは NordVPN 側の自動判定による誤検知で、当サイトに改ざんやフィッシングの事実はございません。Google セーフブラウジングをはじめとする主要なセキュリティ機関の判定では、当サイトは「安全」と確認されています。現在、NordVPN に対して誤検知の解除を申請しており、あわせて警告が出にくくなるようサイト側の表示も改善いたしました。

当面のあいだ、次のいずれかの方法でご利用ください。

1. 警告画面の「無視してアクセスする」を選ぶ（当サイトのURLが https://kamehame-japan.com/ で始まっていることをご確認ください）
2. NordVPN アプリの「脅威対策」設定で kamehame-japan.com を許可リストに追加する
3. 警告画面右下の「問題を報告」から「誤検知」として報告していただけますと、解除が早まります

なお、当サイトからお送りするメール内のリンクは、すべて https://kamehame-japan.com/ で始まります。それ以外のドメインに誘導するメールは当社からのものではございませんので、ご注意ください。

ご不明な点がございましたら、本メールへの返信、または hello@kamehame-japan.com までお気軽にお問い合わせください。

株式会社プロセント / KAMEHAME JAPAN
伊藤 ゆきひろ
hello@kamehame-japan.com
https://kamehame-japan.com/

---

# Partner / customer notice (English)

Subject: [KAMEHAME JAPAN] About a security warning some users may see

---

Dear partner,

Some users of NordVPN's "Threat Protection" feature currently see a warning reading "Potential phishing blocked" when opening the KAMEHAME JAPAN website (kamehame-japan.com) or our partner portal. We apologise for the concern this may cause.

We have investigated and this is a false positive produced by NordVPN's automatic classification. The site has not been tampered with and is not involved in phishing: Google Safe Browsing and the other major services report it as safe. We have asked NordVPN to lift the block and have also adjusted the site so that the warning is less likely to be triggered.

In the meantime, you can:

1. Choose "Proceed anyway" on the warning screen, after checking that the address begins with https://kamehame-japan.com/
2. Add kamehame-japan.com to the allow list in the NordVPN app's Threat Protection settings
3. Use "Report a problem" on the warning screen to report it as a false positive, which helps speed up the review

Every link in an e-mail from us starts with https://kamehame-japan.com/. Please treat any message pointing to another domain as not from us.

If you have any questions, reply to this e-mail or write to hello@kamehame-japan.com.

Yukihiro Ito
Prosent Inc. – KAMEHAME JAPAN
hello@kamehame-japan.com
https://kamehame-japan.com/
