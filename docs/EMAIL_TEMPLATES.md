# 問い合わせ対応メールのテンプレート

メールの署名は全メール共通(英語: Best regards, Yukihiro / KAMEHAME JAPAN | Prosent Inc. / hello@ / ◆About our company…。`lib/mail-copy.ts` の SIGN に5言語分)。フォーム送信時の自動返信(①)はサイトが自動で送ります(`lib/mail-copy.ts`、5言語)。その15分後に、担当者(ゆきひろ)名義の自動フォローアップ(①′【2026-10-19 一時停止中:文面改善のため `lib/contact.ts` の FOLLOW_UP_ENABLED=false。予約されず、社内通知に「一時停止中」と出ます。true に戻せば再開】:「担当になりました。コース/日程を手配中、ご案内と支払い方法をお待ちください」)が同じ hello@ から同じ件名で送られます(Resend の送信予約。取引先の問い合わせには送りません)。自動返信・フォローアップ・hello@ に届く社内通知は同じ件名(お客様の言語、例: Your request — Private Golf Day from Tokyo · 2026-11-16 07:00 — KAMEHAME JAPAN)なので、社内通知にそのまま返信すればお客様側で1本のスレッドになります。件名の差し替えは不要。hello@ に届く社内通知メールは日本語で(`lib/notification.ts`)、Slack 通知にも同じ全文が付きます。記録は台帳(docs/LEDGER_SYNC.md)に自動登録されるので、他の受信箱へのコピーは送りません(ARCHIVE_TO は未設定)。お客様が入力した欄(備考・クラブの希望・お迎え場所など)は原文のすぐ下に「(日本語訳)」を付けます(Cloudflare Workers AI の自動翻訳、`lib/translate.ts`。失敗時は「自動翻訳できませんでした」と表示)。末尾にお客様へ送った自動返信の全文と送信状況(送信済み/未送信)を付けています。フォームの全項目(ゴルフ:エリア・コース・日程と出発時刻・人数・経験とハンディ・各ゴルファーのレンタルと利き手・クラブの希望・お迎え場所またはホテル未定とエリア・WhatsApp・オプション・備考/一般:プラン・日程と時間・人数・通訳・オプション・概算・備考)が通知に入ることを 2026-10-10 に確認済み。
ここにあるのは、担当者が hello@kamehame-japan.com から**手で送る**メールです。
英語が本文、日本語は担当者向けの対訳です。`{ }` の箇所を置き換えて送ってください。

送る順番:
```
① 自動返信(サイトが送信)
② 受け入れ先に空き確認 → 結果が出たら
③-A 空きあり → 条件案内(このファイルの A)
③-B 空きなし → 代替日の提案(B)
④ 入金確認 → 正式手配 → 確定通知(C)
⑤ 前日リマインド(D、任意)
```

---

## A. 条件案内(空きあり・支払いリンク付き)

芸妓・舞妓の新規案件は、仕入先の取消条件と正式手配時期を照合し、下記の具体的な取消条件を事前に提示する。条件が未確認のまま決済リンクを送らない。既に案内・合意した条件は一方的に変更しない。

**件名:** `Your date is available — {experience}, {date} at {time}`

```
Hello {name},

Good news: the host currently has a room available for your party of {n} on {date} at {time}. The booking and performers are not yet confirmed.

Here is everything you need to decide.

PLAN AND PRICE
{Plan name, e.g. Signature — Private Geisha Evening with Live Shamisen}
¥{total} for {n} guests — the total for your private group ({regular / peak} season rate).
Tax and service charge are included. Nothing is added on the day.

WHAT'S INCLUDED
- A private tatami room for your party
- The multi-course Japanese dinner (seasonal menu) — or, if you told us: vegetarian / gluten-free / wagyu steak set
- Free-flow drinks, including alcohol
- {By plan — The Evening: one geiko or maiko / With Live Shamisen: one geiko or maiko + live shamisen / Two Performers: two geiko or maiko + live shamisen}: conversation, one or two dances, ozashiki games
- An interpreter guide throughout — English, Spanish or French (as chosen in the request)
- Commemorative photographs

NOT INCLUDED
- Anything beyond your plan. If you would like live shamisen (+¥70,000) or a second performer with shamisen (+¥135,000), reply and we re-quote

MEETING
Gion / Higashiyama, Kyoto, about 8 minutes on foot from Gion-Shijo Station.
The house's name and street address come with your confirmation, together with a map and your guide's contact.

CANCELLATION
The cancellation conditions for your booking are as follows (Japan time):
- Free cancellation ends: {exact date and time, or no free period after formal arrangements begin}
- Cancellation fees: {each start date/time and customer-facing amount or rate, including no-shows}
- Date changes and reductions in party size: {agreed conditions and amounts/rates}
We will begin formal arrangements at {agreed timing} only after you accept these conditions and pay. If we cannot provide the agreed experience and no suitable alternative is agreed, you receive a full refund. Any cancellation conditions already individually agreed with you remain valid.

TO CONFIRM
Please pay by {deadline, e.g. Friday 26 September, 17:00 Japan time} through this secure link:
{Stripe payment link}
Please use the same name and email address as in your request, so we can match your payment straight away.
(Bank transfer is also possible — reply and we will send the details.)

We will acknowledge your payment and begin formal arrangements at the agreed timing. Once the room and performers are secured, we will send the final confirmation with the address, map and your guide's contact.

Anything we should pass on to the kitchen or the house (allergies, a birthday)? Just reply to this email.

-----
Best regards,
Yukihiro
KAMEHAME JAPAN | Prosent Inc.
hello@kamehame-japan.com

◆About our company
KAMEHAME JAPAN launched in September 2026 and is operated by Prosent Inc. We also operate Mimipo for Travel, an online medical consultation service for international visitors, in partnership with over 3,500 hotels across Japan.

Our experience supporting visitors throughout Japan is at the heart of the care we bring to every KAMEHAME JAPAN experience.

Mimipo for Travel: https://travel.mimipo.jp/
```

**日本語対訳(担当者用)**
> {name} 様 / ご希望の {date} {time}、{n}名様で現時点の個室の空きを確認しました。予約・出演者は未確定です。
> プランと料金:{プラン名}、{n}名で合計 ¥{total}({通常期/繁忙期}料金。税・サービス料込。当日の追加なし)
> 含まれるもの:貸切座敷/和食コース/飲み放題(アルコール含む)/プランに応じた出演者(お座敷:芸妓または舞妓1名/生三味線つき:1名+地方の生三味線/出演者2名:2名+地方の生三味線。歓談・舞・お座敷遊び)/通訳ガイド(英・西・仏から選択)/記念撮影
> 含まれないもの:プラン外のもの。生三味線(+¥70,000)や2名出演(+¥135,000)を希望なら再見積
> 集合:祇園・東山エリア、祇園四条駅から徒歩約8分。店名・住所・地図・ガイド連絡先は確定通知でお伝えします
> キャンセル:無料期間の終了日時（または正式手配開始後は無料期間なし）、取消料が発生する具体的日時・金額または割合、日程変更・人数減少・無連絡不参加の条件を日本時間で明示。条件の同意・入金後、合意した時期に正式手配を開始。合意した体験を提供できず代替案に同意いただけない場合は全額返金。既に個別に合意した取消条件は変更しない。
> 確定するには:{期限}までに決済リンクからお支払いください(銀行振込も可)。お問い合わせ時と同じ氏名・メールアドレスで決済してください
> 入金確認の連絡後、合意した時期に正式手配を開始。個室・出演者が確定後、住所・地図・ガイド連絡先を記載した確定通知を送ります
> アレルギー・お祝いなど、伝えておくことがあれば返信してください

---

## B. 空きなし → 代替日の提案

**件名:** `About your request — {experience}, {date}`

```
Hello {name},

Thank you for your patience. I'm sorry — the host cannot take {date} at {time}: {short reason, e.g. no geiko or maiko is available that evening / the room is already booked}.

These dates are open, if any of them works for you:
- {date 1} at {time}
- {date 2} at {time}
- {date 3} at {time}

Reply with the one you prefer (or another date, and we will check it) and I will hold it while we confirm the details. The price and conditions are the same as on the experience page.

If none of these fit, I completely understand — and if you would like a hand with a different experience in Kyoto or Tokyo, just say so.

-----
Best regards,
Yukihiro
KAMEHAME JAPAN | Prosent Inc.
hello@kamehame-japan.com

◆About our company
KAMEHAME JAPAN launched in September 2026 and is operated by Prosent Inc. We also operate Mimipo for Travel, an online medical consultation service for international visitors, in partnership with over 3,500 hotels across Japan.

Our experience supporting visitors throughout Japan is at the heart of the care we bring to every KAMEHAME JAPAN experience.

Mimipo for Travel: https://travel.mimipo.jp/
```

**日本語対訳**
> 申し訳ありません、{date} {time} は受け入れ先の都合({理由})でお取りできませんでした。
> 代わりに {候補1〜3} が空いています。ご希望があれば返信ください。別の日でも確認します。
> 料金・条件は体験ページのとおりです。都合が合わなければ、他の体験のご相談もどうぞ。

---

## C. 確定通知(入金確認後)

**件名:** `Confirmed — {experience}, {date} at {time} · {予約番号 KJ-YYMMDD-NN}`

```
Hello {name},

Your evening is confirmed. Thank you — we have received your payment of ¥{total} and the house has arranged your geiko or maiko for the date.

DATE AND TIME
{Weekday, date} — please arrive by {time minus 10 min} (the banquet begins at {time})

WHERE
{Venue name}
{Street address in Japanese and English}
Map: {Google Maps link}
About 10 minutes on foot from Gion-Shijo Station (Keihan line). Look for the red lantern.

YOUR GUIDE
{Guide name} will meet you at {meeting point, e.g. the entrance / the station exit} at {time minus 10 min}.
Phone / WhatsApp: {number} — for the day itself, if you are running late or cannot find the way.

WHAT WE HAVE PASSED ON
{e.g. One vegetarian guest; birthday of Ms. X}
If anything has changed, reply to this email as soon as you can.

GOOD TO KNOW
- No dress code. Seating is on tatami.
- Photos and video are welcome throughout, the dance included — no flash, no tripods.
- Your host will pour and talk but, by custom, will not eat at the table — please don't press food or drink on her.
- Cancellation conditions: {repeat exactly the individual terms agreed before payment, including applicable dates/times in Japan time and fees}.

We hope you have a wonderful evening. If anything comes up before then, we are at hello@kamehame-japan.com.

Warm regards,
{your name}
KAMEHAME JAPAN · Prosent Inc.
```

**日本語対訳**
> ご予約が確定しました。¥{total} のお支払いを確認し、受け入れ先が芸舞妓を手配しました。
> 日時:{日付} {開始10分前}までに到着(開始 {time})
> 場所:{店名}{住所}{地図リンク}。祇園四条駅から徒歩約10分、赤提灯が目印
> ガイド:{名前} が {集合場所} で {開始10分前} にお待ちします。当日連絡先:{番号}
> 受け入れ先に伝えた内容:{食事制限・お祝いなど}。変更があればすぐ返信を
> 補足:ドレスコードなし/畳席/撮影可(フラッシュ・三脚不可)/芸舞妓は席で飲食しない慣習/決済前に個別に合意した取消条件を日時・料率・金額まで再掲（新しい条件に置き換えない）

---

## D. 前日リマインド(任意)

**件名:** `Tomorrow — {experience}, {time}`

```
Hello {name},

A quick note for tomorrow: {Guide name} will meet you at {meeting point} at {time minus 10 min}.
Address: {address} — map: {link}
Guide's phone / WhatsApp: {number}

The forecast for Kyoto is {weather}; {e.g. bring an umbrella / it will be warm}.

See you tomorrow evening.
{your name}, KAMEHAME JAPAN
```

---

## E. お礼と口コミ・写真動画のお願い(体験翌日)

**件名:** `Thank you for last night — could you help us with one small thing?`

```
Hello {name},

Thank you for spending the evening with us. We hope {geiko/maiko name, if shared} and the house made it one to remember.

KAMEHAME JAPAN has only just started, and we have a small favour to ask. Would you leave a short review, and, if you took any, add a few photos or a short video from the evening? It takes a few minutes, and nothing helps the next guests, or us, more than the real thing.
https://kamehame-japan.com/en/review/?experience=evening-with-geiko&ref={予約番号}   (日本語ページは /ja/review/、他言語も同様)

On the form you can tick whether we may use your photos and videos on our website and social media (Instagram, Facebook, YouTube); we show only your first name, and you can withdraw it any time by email. If you would rather we did not, simply leave that box unticked: your review is just as welcome.

Only guests with a confirmed booking can review, and we publish reviews as written.

If anything fell short, please tell us directly by replying to this email — we read every message.

Warm regards,
{your name}
KAMEHAME JAPAN · Prosent Inc.
```

**日本語対訳**
> 昨夜はありがとうございました。KAMEHAME JAPAN はまだ始まったばかりのサービスで、ひとつお願いがあります。短い口コミと、もしあれば当日の写真や短い動画を({予約ごとのフォームリンク})から送っていただけませんか。実際の写真・動画ほど、次のお客様と私たちの力になるものはありません。
> フォームでは、写真・動画をサイトやSNS(Instagram、Facebook、YouTube)で使ってよいかをチェックで選べます。表示はファーストネームのみで、メールでいつでも撤回できます。使ってほしくない場合はチェックしないままで結構です。口コミだけでも大歓迎です。
> 予約確認済みの方だけが投稿でき、内容は手を加えずに掲載します。至らない点があれば、このメールへの返信で直接お知らせください。

**予約番号のルール:** `KJ-体験日(YYMMDD)-連番`(例 `KJ-261012-01`)。入金確認時に採番し、確定通知(C)の件名・本文、口コミ依頼(E)のリンク、Stripe の決済メモに同じ番号を入れる。

**口コミフォーム**(サイト内 `/{lang}/review/`。URL に体験と予約番号を入れて送る。届いた内容は写真付きで hello@ にメールされ、件名に予約番号が付く。半自動運用: 確定通知を送る際に E も書き、Gmail の「送信日時を設定」で体験翌日の朝に予約送信しておく)
- 総合評価(1〜5)/ タイトル / 感想 / 表示名(イニシャル可)/ 国 / 利用シーン(カップル・家族・友人・ひとり・仕事)/ 写真・動画(任意、5ファイルまで。写真12MB・動画100MBまで)/ 「サイトへの掲載に同意する」(必須)/ 「写真・動画のサイト・SNS利用に同意する」(任意)
- 写真・動画は R2 バケット MEDIA(`reviews/<月>/<送信ID>/`)に保存され、運営画面 `/ops/reviews/` で本文・許諾の有無と一緒に確認・ダウンロードできます(docs/REVIEW_MEDIA.md)。許諾なしの素材はサイト・SNSに使わない。
- 届いたものは `lib/reviews.ts` に追加して公開(`verified: true`)。最初の1件からでも表示できます。**自作・依頼による創作は不可**(景表法のステマ規制、Google のレビューポリシー)。
- Google のビジネスプロフィールへの投稿は、上記フォームの完了画面で任意にお願いする(サブ)。

---

## G. ゴルフ(Private Golf Day from Tokyo — Mt. Fuji or Tokyo Area)の流れ

> **2026-10-10 改定(LP改修指示書 v4)。** 1ページで2エリア、2〜4名すべて料金表示(lib/golf-prices.ts が唯一の価格マスタ):東京近郊 ¥250,000 / ¥290,000 / ¥330,000、富士山エリア ¥270,000 / ¥310,000 / ¥350,000(2名 / 3名 / 4名、おすすめコース、平日・土日祝共通の開始価格、税・サービス料込み)。**希望コースの指定だけ**個別見積もり(Custom quote)。両エリアともハイヤー送迎・英語ガイド・18ホールのプレー代・レンタルクラブ(標準セット)・規定内の昼食込み。**ガイドはプレーしない**(送迎同行・チェックイン・レンタル手配のサポート)。問い合わせには「エリア」「人数」「コース方式(おすすめ / 指定+コース名)」「希望日と出発希望(希望なし可)」「ホテル(未定なら『Hotel not decided yet』+おおよそのエリア)」「ゴルフ経験・ハンディキャップ」「参加者ごとのレンタル要否と利き手」「クラブの希望」「WhatsApp」「オプション」が付く。第2希望日は廃止。通知メールの `Price:` 行はサーバーが価格マスタから計算した参考価格(版 `2026-10-10`)で、ブラウザの表示額は使わない。以下のテンプレートの「guide … plays the round with you」「course caddie」の行は使わず、送迎込み・ガイド同行(プレーなし)の表現に読み替える。旧価格(¥180,000/220,000/280,000)は 2026-10-10 以前の予約にのみ適用。
> Stripe の商品名はエリアが分かる名前にする(例 `Golf · Tokyo Area · 2 golfers`、`Golf · Mt. Fuji Area · 2 golfers`): 決済完了ページの `purchase` イベントが商品名をそのまま GA4 に送るので、エリア別の成約数が取れる。予約番号は決済リンクの `?client_reference_id=KJ-…` で渡せる。

芸妓と同じ骨格ですが、**支払いの前にコース名とティータイムを提示する**とページで約束しているので、順番が一つ増えます。

```
① 自動返信(サイトが送信)
② 初回返信(G-0)— 24時間以内。提携先がすぐ返せる場合は「今日か明日」、週末などで時間がかかる場合は日付を伝える
③ ゴルフ提携先に照会(G-1)→ コース・ティータイム・料金・仮押さえ期限が出たら
④ 条件案内+支払いリンク(G-A)
⑤ 入金確認 → 提携先に正式手配 → 確定通知(G-C:集合場所・ガイド連絡先・車両)
⑥ 前日リマインド(任意)、翌日お礼+口コミ依頼(E と同じ)
```

**Stripe の商品(ゴルフ)** — 初回に作成し、以後は価格だけ差し替える
- 2026-10-10 以降(v4): 人数×エリアで6本。`Golf · Tokyo Area · 2 golfers` ¥250,000 / `… · 3 golfers` ¥290,000 / `… · 4 golfers` ¥330,000、`Golf · Mt. Fuji Area · 2 golfers` ¥270,000 / `… · 3 golfers` ¥310,000 / `… · 4 golfers` ¥350,000(決済額は必ずグループ総額。3名の1名あたり参考額 ¥96,667 / ¥103,333 を掛け戻さない)。コース指定(個別見積もり)は見積もりごとにリンクを作る。旧: `Private Mt. Fuji Golf Experience from Tokyo` 3価格 ¥180,000 / ¥220,000 / ¥280,000(既存予約のみ)
- `Highlight film — Mt. Fuji golf`:¥96,000(2〜3名のグループ。4名は不可。当日の追加も可。卸 ¥80,000)
- `Kanji ball marker — Mt. Fuji golf`:¥6,000、ユニットラベル `golfer`、数量 = 人数(2週間前までに確定した予約のみ。卸 1名 ¥5,000)
- 支払いリンクは**人数ごとに1本を使い回す**(2026-10-04 決定。「支払い回数を制限」は付けない)。品目 = 人数に合う価格 ×1、数量変更は「許可しない」。「支払い後」のリダイレクトは `https://kamehame-japan.com/{lang}/booked/?session_id={CHECKOUT_SESSION_ID}`(お客様の言語。英語なら `/en/`)。オプション付き(映像 ×1、マーカー ×人数)・5〜6名・コース指定の追加料金ありは、その予約用に別のリンクを作る。
- 入金の照合は Stripe の通知の**氏名・メールアドレス・金額**で行う(メールで「問い合わせと同じ氏名・メールで決済」を依頼済み)。照合できたら Stripe の支払いに予約番号をメモする。
- 作成済みのリンク(2026-10-04):

| 人数 | 金額 | リンク |
| --- | --- | --- |
| 2名 | ¥180,000 | https://book.stripe.com/6oU9AT3fHa390YnaZc3Je0d |
| 3名 | ¥220,000 | https://book.stripe.com/cNi28r7vX6QX6iH2sG3Je0c |
| 4名 | ¥280,000 | https://book.stripe.com/14AfZh6rT1wD9uT5ES3Je0b |

  無効化済み(金額が ¥18,000 になっていた最初の2名用): https://book.stripe.com/00wfZh7vXcbhePd0ky3Je0a

### 入金後の流れ(ゴルフ)

```
入金当日   Stripe の通知(氏名・メール・金額)を問い合わせと照合 → 予約番号を採番(KJ-体験日-連番)、Stripe の支払いにメモ
          → 提携先に正式手配(G-2)。ガイド名・連絡先・車両・ロビー集合の案内を依頼
          → お客様に「入金確認」(G-B)。足りない情報(ホテル名・氏名・利き手・携帯)はここで集める
翌営業日まで 確定通知(G-C:集合場所・コース・持ち物)。ガイド名・電話・車両は提携先から前日に届くので G-D で送る
7日前      無料キャンセル期限(18:00)。提携先の手配が最終か確認
前日       前日案内(G-D):集合時刻・ガイドの名前と電話・車両・天気・持ち物(提携先の情報が届き次第、必ず送る)
翌日       お礼+口コミ依頼(E と同じ。URL の experience=mt-fuji-golf-day)。ハイライト映像は提携先から届き次第転送
```

### G-2. 提携先への正式手配(日本語)

> 件名: 【正式手配】富士山ゴルフ {月/日(曜)} {n}名 {予約番号}
> 入金を確認しましたので正式手配をお願いします。
> 日程・コース・ティータイム / 出発 {時刻} {ホテル名}(ロビー集合 {出発5分前}) / 参加者氏名(性別・HC・利き手) / レンタルクラブ / お客様の携帯 / 撮影オプションの有無
> 折り返しお願いしたいこと: ①当日のガイド名と電話(WhatsApp 可否) ②車両(車種・ナンバー・ドライバー名) ③ロビーでの目印 ④ハイライト映像の納品時期 ⑤貴社の取消条件の起算日

### G-B. 入金確認(入金当日)

**件名:** `Payment received — Private Mt. Fuji Golf Experience, {weekday, date} · {予約番号}`

```
Hello {name},

Thank you — we have received your payment of ¥{total}, and your golf day on {weekday, date} is confirmed. Your booking reference is {予約番号}.

We are now making the final arrangements with the course and your guide. Within one business day you will receive your confirmation with the meeting point in your hotel lobby. Your guide's name and phone number and the car details come the day before your round.

{If anything is still missing:}
To complete the arrangements, could you reply with:
- The name of your hotel in {area}
- Both golfers' full names, and whether either of you plays left-handed
- A mobile number or WhatsApp we can reach on the day

Warm regards,
{your name}
KAMEHAME JAPAN · Prosent Inc.
```

**日本語対訳**
> ¥{total} のお支払いを確認しました。{date} のゴルフは確定です。予約番号は {番号}。
> ゴルフ場とガイドと最終手配中で、1営業日以内に集合場所を記載した確定通知を送ります。ガイドの名前と電話・車両は前日にお知らせします。
> (未入手なら)ホテル名/お二人の氏名と利き手/当日の携帯番号を返信してください。

### G-C. 確定通知(詳細が揃ったら)

**件名:** `Confirmed — Private Mt. Fuji Golf Experience, {weekday, date} · {予約番号}`

```
Hello {name},

Everything is arranged for your golf day. Here are the details.

DATE AND MEETING
{Weekday, date} — please be in the lobby of {hotel name} by {time − 5 min}. The car leaves at {time}.
Your guide will be waiting in the lobby {landmark, e.g. near the reception desk}. Their name and phone number, and the car details, follow the day before.

YOUR COURSE
{Course name}, {area}
Tee off at {tee time}. About {x} hours by private car from your hotel; you arrive around {time} and check in with your guide.

WHAT WE HAVE ARRANGED
- Rental clubs: {one ladies' set, one men's set; both right-handed}
- Lunch at the clubhouse
- {Highlight film — yes (delivered about a week after) / no}
- {Ball markers with your names in kanji — yes, handed to you on the day / no}

WHAT TO BRING
- Golf wear and gloves (rental shoes in sizes … are reserved for you; clubs are at the course)
- A jacket to wear on arrival at the clubhouse, and a collared shirt for the course
- Glove, sunscreen or a layer for the morning — it is cooler near Mt. Fuji than in Tokyo

GOOD TO KNOW
- The car waits 15 minutes at the hotel; after that we may miss the tee time.
- If the course closes for weather, it decides on the day; you are refunded everything except costs already incurred.
- Cancellation from now: {6 to 2 days before: 50%; from the day before: 100% — with the actual dates}.

We hope you have a wonderful day. If anything comes up before then, we are at hello@kamehame-japan.com.

Warm regards,
{your name}
KAMEHAME JAPAN · Prosent Inc.
```

**日本語対訳**
> 手配がすべて整いました。
> 日時・集合:{date}、{ホテル名}のロビーに{出発5分前}まで。出発 {time}。ガイドが {目印} でお待ちします(名前・電話・車両は前日に)
> コース:{コース名}。ティーオフ {時刻}。ホテルから約{x}時間、{到着時刻}頃に到着しガイドがチェックイン
> 手配済み:レンタルクラブ({内容})/クラブハウス昼食/ハイライト映像の有無(約1週間後にお届け)/ボールマーカーの有無(当日お渡し)
> 持ち物:ゴルフシューズ(またはレンタル手配済み)/到着時のジャケットと襟付きシャツ/グローブ・日焼け止め・上着(富士山麓は東京より涼しい)
> 補足:車はホテルで15分待機/天候クローズは発生済み費用を除き返金/この時点からのキャンセル規定(実際の日付で)

### G-0. 初回返信(照会中)

**件名:** `Your request — Private Mt. Fuji Golf Experience, {date}`

```
Hello {name},

Thank you for your request. We are now checking courses in the Mt. Fuji region for {weekday, date}, with a {time} departure from your hotel in {area}, for {n} golfers{, with rental clubs for both of you}.

You will have the proposed course, tee time and final price {today or tomorrow / by {day}}. Nothing is charged until you have seen them and decided to go ahead.

-----
Best regards,
Yukihiro
KAMEHAME JAPAN | Prosent Inc.
hello@kamehame-japan.com

◆About our company
KAMEHAME JAPAN launched in September 2026 and is operated by Prosent Inc. We also operate Mimipo for Travel, an online medical consultation service for international visitors, in partnership with over 3,500 hotels across Japan.

Our experience supporting visitors throughout Japan is at the heart of the care we bring to every KAMEHAME JAPAN experience.

Mimipo for Travel: https://travel.mimipo.jp/
```

### G-1. 提携先への照会(日本語・担当者が送る)

> 件名: 【予約照会】富士山ゴルフ {月/日(曜)} {n}名 {出発エリア}発 {出発時刻}
> 日程 / 出発時刻・場所(ホテル名) / 人数(性別・HC) / レンタルクラブ(レディース・メンズ、利き手) / 希望コースがあれば
> 確認事項: ①コース候補とティータイム(出発時刻に合うもの) ②料金(卸条件どおりか) ③ティータイムの仮押さえと、いつまで押さえられるか ④シューズのレンタル可否 ⑤2〜3名はガイドがラウンド同行、4名はキャディ ⑥集合(ロビーは出発5分前)と車両
> お客様にはコース・ティータイム・料金を提示したうえでお支払いいただき、入金後に正式手配をお願いします。

### G-A. 条件案内(コース確定・支払いリンク付き)

短く、リンクを上に(支払い完了率を優先。詳しい条件はページにある)。

**件名:** `Your golf day is available — Private Mt. Fuji Golf Experience, {weekday, date} · {time} departure`

```
Hello {name},

Good news — your course is arranged:

- {Weekday, date} · departure from your hotel in {area} at {time}
- {Course name}, {area} · tee off at {tee time}
- ¥{total} for {n} golfers, all in (tax included, nothing added on the day)

TO CONFIRM
Pay by {deadline, e.g. Thursday 9 October, 18:00 Japan time} through this secure link:
{Stripe payment link}
Please use the same name and email as in your request. Your booking is confirmed as soon as the payment arrives. The tee time is held until then; after the deadline it may have to change.

WHAT'S INCLUDED
- Private car from your hotel to the course and back
- Green fee, golf cart, rental clubs {for both of you (ladies' and men's sets)} and rental shoes
- English-speaking assistant who rides with you and helps with check-in, rental clubs and shoes and the clubhouse (the assistant does not play)
- Lunch at the clubhouse
Included as well: golf cart, rental golf shoes, locker room and bath at the clubhouse. Not included: golf wear and gloves (bring your own). Optional: a highlight film of your day (¥96,000 per group of two or three, delivered about a week later) and ball markers with your names in kanji (¥6,000 per golfer, confirmed two weeks ahead).

CANCELLATION (from payment, Japan time)
Free until 18:00 on {date − 7}; 50% from {date − 6} to {date − 2}; 100% from {date − 1} and no-shows. Weather closure: full refund except costs already incurred.

AFTER PAYMENT
Within one business day you receive your confirmation with the meeting point in your hotel lobby. Your guide's name and phone / WhatsApp and the car details come the day before your round.

Could you also reply with your hotel's name, both golfers' full names (and whether either of you plays left-handed), and a mobile number for the day? Before or after paying — either is fine.

-----
Best regards,
Yukihiro
KAMEHAME JAPAN | Prosent Inc.
hello@kamehame-japan.com

◆About our company
KAMEHAME JAPAN launched in September 2026 and is operated by Prosent Inc. We also operate Mimipo for Travel, an online medical consultation service for international visitors, in partnership with over 3,500 hotels across Japan.

Our experience supporting visitors throughout Japan is at the heart of the care we bring to every KAMEHAME JAPAN experience.

Mimipo for Travel: https://travel.mimipo.jp/
```

**日本語対訳(担当者用)**
> コースの手配ができました:{date} {area}のホテルを{time}出発/{コース名}、ティーオフ{時刻}/{n}名で合計 ¥{total}(税込、当日の追加なし)
> 確定するには:{期限}までに決済リンクから。問い合わせと同じ氏名・メールで。入金で予約確定。ティータイムは期限まで押さえ、過ぎると変わる可能性がある
> 含まれるもの:ホテル往復の専用車/プレーフィ・レンタルクラブ/英語ガイド(同乗・チェックインと現地サポート、プレーはしない)/クラブハウス昼食。含まれないもの:シューズ。オプション:ハイライト映像 ¥96,000(2〜3名のグループ、約1週間後)/漢字ボールマーカー 1名 ¥6,000(2週間前までの確定が条件)
> キャンセル(入金後・日本時間):7日前18時まで無料、6〜2日前50%、前日以降・無連絡100%。天候クローズは発生済み費用を除き返金
> 入金後1営業日以内に、ロビー集合場所を記載した確定通知を送る。ガイドの名前と連絡先・車両は前日に送る
> 返信でほしいこと(支払いの前後どちらでも):ホテル名/2名の氏名と利き手/当日の携帯

**コース指定の追加料金:** 富士クラシックなどの名門コースを指定された場合、卸値が基本プランより高く(海外客の追加料金があるコースもある)、G-A の PRICE に「course supplement for {course}: +¥…」を1行足して、合計を案内する(2026-10-06 の例: 3名・富士クラシック、卸値 ¥219,000 → 案内 ¥290,000)。サイトにも「コース指定は追加料金、見積もりで提示」と明記済み。

### G-D. 前日案内(ガイド・車両が届いたら。必ず送る)

**件名:** `Tomorrow — {course}, {time} pick-up · {予約番号}`

```
Hello {name},

Everything is ready for tomorrow.

- {time − 5 min}: please be in the lobby of {hotel name}, {landmark}. The car leaves at {time}.
- Your guide: {guide name} — phone / WhatsApp {number} (for tomorrow, if you are running late or cannot find each other)
- Car: {make / colour}, driver {name}
- {Course name}, tee off {tee time}

The forecast for the course is {weather}; {e.g. bring a layer for the morning / an umbrella}.

See you tomorrow.
{your name}, KAMEHAME JAPAN
```

**日本語対訳**
> 明日の準備が整いました。{出発5分前}に{ホテル名}のロビー({目印})へ。出発 {time}。ガイド {名前}、電話/WhatsApp {番号}。車両 {車種・色}、ドライバー {名前}。{コース名}、ティーオフ {時刻}。天気 {予報}。

**運用:** 氏名・ホテル名・連絡先は支払いの条件にしない(まず入金)。足りないものは確定通知(G-C)を送る前に集める。提携先への正式手配は入金後すぐ(無料キャンセルは7日前まで、提携先の取消条件と重ならないよう確認)。

---

## 運用メモ

- **提携先の施設名・運営会社名・住所は、原則すべての体験でページに出さない**(オーナー方針 2026-10-23。条件確認シートで「公開可」でも同じ。住所は予約確定後にお客様へ案内)。
- **取消規定は KAMEHAME の基本規定(7日前まで無料、以降100%)をベースに、提携先の規定と比べて厳しい方を採用する**(オーナー方針 2026-10-23。例:Kendo Spirit は先方が「24時間前まで無料」なので当社基本の7日前を採用)。2026-10-23 一括適用:当社基本が全時点で厳しいか同等の 14 商品(かんじアート、四谷茶道、Trip in real Japan 3、Amazing Japan Lounge 3、Camellia 4、自休庵)を 7日前まで無料・6日前以降100% に統一(5言語)。先方の方が厳しい時点がある商品(剣道ツアー7都市 15日前/3日前50%、SOBAGIRI 15/8/4日前、忍者禅 30日前、芸妓 14日前/4日前50%、嵐山4体験 30/14日前、ラーメン道場 30/14日前、吉祥寺料理 10日前)は同日オーナー承認で「時点ごとに厳しい方」を適用:剣道ツアー 15日前無料/14〜7日前50%/6日前以降100%、SOBAGIRI 15日前無料/14〜8日前30%/7日前50%/6日前以降100%、忍者禅 30日前無料/29〜7日前30%/6日前以降100%、芸妓 14日前無料/13〜7日前50%/6日前以降100%（2026-10-23時点の運用。今後の新規見積は下記の個別条件に切り替え、既に案内・合意した条件を維持）。嵐山4体験・ラーメン道場・吉祥寺料理は先方規定が全時点で厳しいか同等のため変更なし。ゴルフは手配モードの独自規定(lib/golf-arrangement-policy.ts)のため対象外。
- **提供写真・OTA 掲載写真の利用許諾は依頼時に取得済みなので、台帳で再確認しない**(オーナー方針 2026-10-23。確認するのは「写真がまだ無い」場合の提供依頼だけ)。
- **保険の有無は提携先に確認しない**(オーナー方針 2026-10-23。サービス業のため。台帳の「保険」確認項目は確認不要として閉じる)。
- **返信は必ず hello@kamehame-japan.com から**(Google グループの「グループとして送信」または担当者の送信元に hello@ を追加)。お客様は自動返信の返信先が hello@ なので、スレッドが1本になります。
- 芸妓・舞妓の新規案件：**見積・決済案内の前に個室のみの仮押さえの有無、期限、費用、取消条件、出演者・通訳の正式手配期限、未確保時の条件を仕入先に確認する**。有償の仮押さえ・正式手配は、顧客が具体的な条件に同意し入金した後に限る。
- **芸妓・舞妓の取消条件は新規案件ごとに個別提示**。仕入先の取消料発生日時と金額、当社の既案内条件を照合し、必要なら正式手配の時期を調整する。顧客向けの取消料は適用法令の範囲内で具体的な日時・金額または割合を事前提示し、同意・入金確認後に合意した時期に手配。既に案内・合意した無料期間を一方的に短縮しない。仕入負担と顧客返金額に差が残る案件は、決済・手配前に責任者の判断を得る。正式確保まで出演者を確約しない。繁忙期は早めに条件照会する。
- サイトの締切は**7日前17時(日本時間)**。カレンダーもそこで止まる。10〜14日前を推奨と案内している。
- **料金(2026-10-06 改定)**: 人数別の総額 + プランの定額追加。受け入れ先の定価の10%引き(卸値)に、2名 ¥35,000 / 3名 ¥40,000 / 4名 ¥45,000 / 5名 ¥55,000 を上乗せし千円単位に切り上げ。追加出演者は受け入れ先 各¥60,500(両シーズン同額・10%引き対象)に ¥15,000(三味線)/ ¥25,000(2名+三味線)を上乗せ

| 人数 | 通常期 | ハイシーズン(3/15〜5/31、10/1〜11/30) |
| --- | --- | --- |
| 2名 | ¥161,000 | ¥179,000 |
| 3名 | ¥182,000 | ¥209,000 |
| 4名 | ¥195,000 | ¥231,000 |
| 5名 | ¥226,000 | ¥271,000 |

  - 生三味線つき: +¥70,000 / 出演者2名(2名+生三味線): +¥135,000(人数・季節にかかわらず定額)。6名以上は個別見積もり
- **Stripe の商品**(2026-10-06 に作り直し。料金改定のときはここの価格だけを差し替える)
  - `Private Geisha Evening in Kyoto`: 8価格(2 guests regular ¥161,000 / 3 guests regular ¥182,000 / 4 guests regular ¥195,000 / 5 guests regular ¥226,000 / 2 guests high season ¥179,000 / 3 guests high season ¥209,000 / 4 guests high season ¥231,000 / 5 guests high season ¥271,000)。各価格の説明欄に人数と季節を書く
  - `Live shamisen (jikata) — Private Geisha Evening`: ¥70,000
  - `Second performer and live shamisen — Private Geisha Evening`: ¥135,000
  - 旧商品(Select / Signature / Private Reserve / Additional guest)は**アーカイブ**して、新規リンクで選ばないようにする
  - 繁忙期(high season)は 3/15〜5/31 と 10/1〜11/30。**体験日**で判断する(問い合わせ日ではない)
- **支払いリンクは予約ごとに1本作る**(使い回さない)。空きが確定し、条件案内(A)を送るときに:
  1. Stripe →「支払いリンク」→「＋新規作成」
  2. 1品目: `Private Geisha Evening in Kyoto` の、人数と体験日の季節に合う価格、数量1
  3. 2品目: 生三味線つきなら `Live shamisen` ×1、出演者2名なら `Second performer and live shamisen` ×1(お座敷プランは2品目なし)。数量の変更は「お客様に許可しない」
  4. 「支払い後」→「顧客をウェブサイトにリダイレクト」→ `https://kamehame-japan.com/en/booked/?session_id={CHECKOUT_SESSION_ID}`(サイトの予約確定ページ。金額の表示と広告の成果計測をここで行う)
  5. 「支払い回数を制限」は付けない(2026-10-04 決定。入金は氏名・メール・金額で照合する)
  6. 作成したリンクを条件案内(A)の `{Stripe payment link}` に貼る
  - 例: 生三味線つき・通常期・4名 → 4 guests regular ×1(¥195,000)+ Live shamisen ×1(¥70,000)= ¥255,000。サイトの見積もりと同額になる
  - 6名以上は見積もり額で決める。見積もり額の価格を追加して同じ手順で発行
  - Stripe の「請求書」機能は使わない(支払い後にサイトへ戻らないため、予約確定の計測ができない)
- 入金は Stripe の通知メールの**氏名・メールアドレス**で問い合わせと突き合わせる(本文で「同じ氏名・メールで決済」を依頼済み)。リンクを予約ごとに分けているので、どのリンクで払われたかでも照合できる。

| 旧リンク(2026-09-17 改定前・使用しない・無効化済みであること) | 通常 | 繁忙期 |
| --- | --- | --- |
| 2名 | https://buy.stripe.com/6oU5kD4jL8Z55eD6IW3Je00 | https://buy.stripe.com/cNibJ1aI98Z5ayXc3g3Je08 |
| 3名 | https://buy.stripe.com/cNi28reYpejp0Yn7N03Je02 | https://buy.stripe.com/28E8wP03v5MT36vc3g3Je04 |
| 4名 | https://buy.stripe.com/5kQeVd17z6QX22rd7k3Je05 | https://buy.stripe.com/dRm5kDdUl4IPayX4AO3Je07 |
| 5名 | https://buy.stripe.com/28EeVd9E57V1cH5gjw3Je01 | https://buy.stripe.com/00w00jbMd6QX8qPffs3Je06 |

  (Stripe 側でこれらのリンクを「無効」にしておくこと)

- 入金確認通知は同日中に送付。芸妓・舞妓は合意した時期に正式手配し、個室・出演者の確保が完了したら確定通知(C)を送る。それまで未確定と伝える。
- 体験当日の翌日に、お礼+レビュー依頼のメールを送る(文面は `docs/CONTENT.md` の口コミ収集フロー参照。Bókun導入後は自動化)。

---

## H. ラーメン作り教室(東京・渋谷 / 大阪・道頓堀)— 2026-10-16 公開(status "live"、売値 ¥26,500)

提携先:クレッシェンド株式会社(Cresc. Inc.、Viyago Japan)。連絡先 trade@viyago.jp / 080-2565-9506。店名・住所はサイトに出さない(オーナー指示)。2ページ構成:東京(`/tokyo/shibuya-ramen-class/`、Ramen Dojo Tokyo、1F 2-16-29 Ohashi, Meguro-ku)と大阪(`/osaka/dotonbori-ramen-class/`、Ramen Dojo Osaka、大阪市中央区宗右衛門町7-9 地下1階)。条件確認シートは大阪店名義で記入されたもので、オーナー判断(2026-10-10)で東京にも同条件を適用。2026-10-14 に条件確認シートと突き合わせて再点検し、下記の取消規定(貸切・20名以上)と遅刻の待機時間をページに反映。掲載前の確認事項はオーナーの「掲載前確認チェックリスト」(スプレッドシート)に集約。確認用URL: `/en/tokyo/shibuya-ramen-class/`、`/en/osaka/dotonbori-ramen-class/`(各言語同様)。大阪店は車椅子・ベビーカー不可(東京店は可)。大阪店の写真はOTA掲載分のうち店名ロゴが写っていない3点(＋東京店の工程写真2点)を使用。

- 売値 ¥26,500/名(税込表示。2026-10-16 にオーナー決定、東京・大阪共通。旧 ¥25,000)。提携先の一般価格 ¥17,500/名、当社卸 ¥15,000/名(いずれも税別。卸は税込 ¥16,500 相当)。Stripe手数料 3.6% を引いた粗利の目安は 1名あたり約 ¥9,000。
- 開催:毎日 11:00 / 13:30 / 16:00 / 18:30、約90分、1回16名まで(貸切20名、目安 ¥600,000 前後)。予約締切は前日。仮押さえは催行30日以上前の予約に限り、見積提示から5日間(未決済で自動解除)。最終人数確定は催行14日前。
- 含むもの:指導・材料・器具・エプロン・実食・飲料。ベジタリアン・ヴィーガン対応可。ハラール対応スープは要事前連絡・追加料金(金額未定)。未就学児は体験不可(保護者同伴で見学可)。子ども料金なし(大人と同額)。
- 取消(標準・19名以下):催行30日前まで無料、29〜14日前 50%、13日前以降 100%、無断不参加 100%。日程変更は14日前まで1回無料。貸切・20名以上:45日前まで無料、44〜29日前 50%、28日前以降 100%、日程変更は29日前まで1回無料。請求基準は当社の支払額(卸)。ページの規定もこれに合わせてある。
- 予約の流れ:当面はメールで照会(営業日24時間以内に回答)。確定には日時・商品・人数・代表者名・言語・食事制限と全額決済。遅刻の待機は5〜10分。
- 未確認(2026-10-14 時点):東京店・大阪店の詳細住所と集合方法(住所はページに出さないが、確定メールに必要)、所要時間の確定(約90分で記載)、最少催行人数(通常枠)、ハラール追加料金、保険、取消の受付方法(メールで足りるか)、写真・素材の使用条件と使用期間、店名掲載の方針(シートは「掲載可」だがオーナー方針で非掲載)。

## I. 剣道体験・武士道体験(東京・日本橋)— 2026-10-14 非公開(確認中、status "preview")

提携先候補:株式会社Kendo Spirit(代表 海野大地、設立 2025年4月、所在地 東京都中央区日本橋浜町3-33-3 中島ビル 2-B、道場 2F SEC Nihonbashi Building, 2-9 Nihonbashikobunachō, Chuo-ku 103-0024、contact@kendospirit.jp / 080-8924-6085、公式 kendospirit.jp)。ページには社名・代表名・ビル名を出していない(検索されて直接予約されるのを避けるため)。写真はDriveの「PR写真」フォルダ(所有者 info@kendospirit.jp)から。条件確認シートは未取得。

- ページ:`/tokyo/nihonbashi-kendo-experience/`(約2時間、6歳〜、8名まで)と `/tokyo/nihonbashi-bushido-experience/`(約1時間、15歳〜、2〜8名、日本剣道形)。いずれも status "preview"(オーナー指示 2026-10-14「一旦非公開で確認用URLをまとめる」。2026-10-10 までは live)。確認用URL: `/en/tokyo/nihonbashi-kendo-experience/`、`/en/tokyo/nihonbashi-bushido-experience/`。
- 公式サイトの一般価格(仮置き):剣道 大人 ¥20,000/子ども6〜15歳 ¥15,000/シニア65歳〜 ¥18,000、武士道 ¥10,000。当社売値は未定のため、ページには一般価格をそのまま仮置きしている。
- 公式の条件:英語・日本語対応、用具一式貸出、写真・動画データ提供、見学可、貸切可(1〜50名以上の団体対応)、キャンセルは開始24時間前まで無料・以降100%。ページの規定もこれに合わせてある。
- 未確認(先方への質問事項):卸値または送客手数料、開催時刻と曜日(固定の回があるか、予約締切)、回答期限と仮押さえ、決済方法(当社が集金して送金か)、最少催行人数(武士道は通常2名以上)、子ども・シニア料金の卸条件、貸切料金、9名以上の団体料金、保険、写真の使用条件(ロゴ入りカットの扱い・使用期間・掲載前確認)、海外の方向けの連絡手段(当日)、英語の講師が常時いるか、祝日・年末年始の休み。
- 2026-10-23:先方(海野氏、10/22 メール)の修正3点は反映済みを本番で確認(「毎週指導」の文言削除、武士道の伝承表現を先方例文へ、武士道写真6点へ差し替え)。取消規定をオーナー方針(当社基本と先方規定の厳しい方)で 7日前まで無料・6日前以降100% に変更(5言語)。先方の公式は24時間前まで無料。卸値・手数料は未提示のまま(ページは一般価格 ¥20,000/¥10,000 を仮置き)。

- 2026-11-06: オーナー指示で日本橋の剣道体験の通常販売価格を税込25,000円/名へ変更（原価16,000円/名）。5言語の掲載・FAQと仮予約決済の単価、Stripe価格を更新。新規予約に適用。既存予約・見積もり、子ども・シニアの個別見積もり料金、武士道体験は変更しない。

## J. 茶道体験(東京・四谷)— 2026-10-14 非公開(確認中・先方未接触、status "preview")

提携先候補:四谷のギャラリー内茶室でAirbnb体験「茶道で心を満たす体験」を主催する茶道宗徧流教授(ホスト名 Kaori Watanabe、会場 Gallery&Studio r_cafe 有庵、新宿区160-0005)。Airbnbの公開情報のみで作成し、先方とは未接触。ページにはホスト名・会場名を出していない。

- ページ:`/tokyo/yotsuya-tea-ceremony/`(約90分、5歳〜、10名まで、英語)。status "preview"(オーナー指示 2026-10-14「一旦非公開」。2026-10-10 までは live)。確認用URL: `/en/tokyo/yotsuya-tea-ceremony/`。
- 2026-10-22:先方提供の写真15点(Drive「茶の湯ヒーリング協会/写真・動画」)のうち9点を仮写真と差し替え。同日の「掲載料金表の訂正依頼」(スクリーンショット)に従い、料金表を 1名 ¥8,800/2名 ¥15,400/4名 ¥30,800/10名 ¥66,000(1名あたり 8,800/7,700/7,700/6,600)に修正。3名は 2〜4名の単価 ¥7,700 で ¥23,100 とし、5〜9名は単価が未確認のため「リクエスト時に見積もり」。価格は引き続き一般価格で、卸条件は未確認。動画3本(MOV)は未使用。
- 2026-10-23:最終照合。要望まとめ(10/22 Word)の「抹茶2杯・上生菓子・90分・英語・税込」は5言語で反映済み。先方から「2名以上 7,700円/名、5名以上 6,600円/名」の人数割引の提案(質問段階)。卸値の提示はなく条件確認シートは全タブ未記入。オーナー決定(2026-10-23):先方の一般価格を卸値とみなしてルール適用(卸値+広告費4,500円を原価に利益率20%、税込500円単位切上げ)し、1名 ¥17,000/2〜4名 ¥15,500/名/5〜10名 ¥14,000/名(1名 ¥17,000、2名 ¥31,000、3名 ¥46,500、4名 ¥62,000、5名 ¥70,000 … 10名 ¥140,000)を暫定の売値として5言語に反映。先方との卸・売値の合意は未了。
- Airbnbの公開条件:¥8,800/名(早割 ¥7,040)、開始前日までキャンセル無料、持ち物は靴下、運動強度「軽め」、午後の回(15:00〜16:30 / 16:00〜17:30 など)。ページの価格はAirbnbの通常価格を仮置き。
- 未確認(先方への質問事項):提携可否と窓口、卸値・手数料、当社売値、開催曜日・時刻、予約締切と回答期限、最少催行人数、お菓子の有無、食事制限対応、会場の写真と使用許諾、子ども料金、貸切可否、保険、決済方法。

## J-2. 京都の茶道体験 4ページ(Camellia Tea Ceremony)— 2026-10-22 新規(確認中・先方未接触、status "preview")

提携先候補:Camellia Tea Ceremony(京都、tea-kyoto.com、contact@camelliakyoto.com、Garden Teahouse 右京区龍安寺池ノ下町18 / Flower Teahouse・Annex 東山区桝屋町349-12)。リチャードから引き継いだ料金表(2026/27 Official Pricing & Booking Guide)と会場別ガイド6点(Drive「Camellia Tea Ceremony」)から作成。先方とは未接触(ガイドに「Travel Agents: partner agent希望はメールで相談」とある)。ページには運営者名・住所を出していない。

- ページ:`/kyoto/kyoto-garden-teahouse-tea-ceremony/`(Garden Teahouse 貸切50分、1〜10名、4歳〜、通常 ¥15,000/名・1名のみ ¥25,000、繁忙期 ¥18,000/¥30,000)、`/kyoto/kyoto-higashiyama-shared-tea-ceremony/`(Flower Teahouse 相席45分、1〜8名、6歳〜、大人 ¥4,000・子ども6〜12歳 ¥2,500、繁忙期 ¥5,000/¥3,000)、`/kyoto/kyoto-higashiyama-private-tea-ceremony/`(Flower Teahouse 貸切45分、1〜5名、4歳〜、¥8,000/名・1名のみ ¥15,000、繁忙期 ¥10,000/¥17,000)、`/kyoto/kyoto-higashiyama-annex-tea-ceremony/`(Annex 貸切45分、2〜5名(6名は要相談)、¥10,000/名、繁忙期 ¥12,000。9〜20名の立礼席は ¥4,000/名(繁忙期 ¥5,000)で個別見積)。繁忙期は3・4・10・11月と12/28〜1/3。着物レンタル(東山の2会場のみ)は ¥6,000/名・年中同額をオプションに設定。2026-10-23 オーナー決定:先方の一般価格を卸値とみなし、1名あたり +広告費 ¥5,000 を原価に利益率20%、税込500円単位切上げで売値を設定(Garden ¥25,000/名・1名 ¥37,500、繁忙期 ¥29,000/¥44,000。Flower 相席 大人 ¥11,500・子ども ¥9,500、繁忙期 ¥12,500/¥10,000。Flower 貸切 ¥16,500/名・1名 ¥25,000、繁忙期 ¥19,000/¥27,500。Annex ¥19,000/名、繁忙期 ¥21,500。立礼席 ¥11,500/名、繁忙期 ¥12,500)。着物レンタル ¥6,000/名は先方価格のまま(上乗せなし、オーナー判断待ち)。卸値・手数料は引き続き未確認。
- 公式の条件:英語進行、菓子はヴィーガン・ナッツ不使用・グルテンフリー、取消は3日前まで全額返金(Annexの団体は1週間前)、当日の日程変更は50%の手数料の可能性。Garden Teahouseは11/13/15/17時(3〜11月は10/12/14/16時も)、冬季は日曜休。東山は10〜17時毎正時。Garden Teahouseは車椅子可、Flower Teahouseは不可、Annex団体室は可。
- 写真:先方ガイドにリンクされた公開ギャラリー(Google Photos)から使用。看板が写る写真は使っていない。使用許諾は未確認。
- 未確認(先方への質問事項):提携可否と窓口、卸値または手数料、税込表記の確認、予約締切(ページは2日前18時を仮置き)、予約方法(公式サイトの予約フォームか・メールか)、仮押さえ、子ども料金の卸条件、着物の男女別サイズ申告、6〜8名の対応と料金、写真の使用許諾、決済方法、保険。

## J-3. 表千家茶道体験(自休庵・世田谷区経堂)— 2026-10-22 新規(確認中、status "preview")

提携先:表千家茶道教室 自休庵(外山太郎/宗外・代表、jikyuan.chanoyu@gmail.com、緊急 080-4175-1362、世田谷区経堂4-24-7 ※番地非公開、jikyuan.com)。条件確認シート(Drive「自休庵」)から作成。

- ページ:`/tokyo/setagaya-omotesenke-tea-ceremony/`(約90分、貸切2〜6名、6歳〜、土日 11:00/15:00、受入は2027年1月中旬〜、予約締切5日前17時)。シートの大人 ¥15,000(税込)・子ども6〜17歳 ¥7,500 は「上記金額に手数料をのせてください」とあるため卸値として扱い、オーナールール(卸値+広告費4,500円を原価に利益率20%、税込500円単位切上げ)で大人 ¥24,500・子ども ¥15,000 を暫定の売値にした。取消:4日前17時まで無料、3〜2日前50%、前日・当日100%(シートの「3日前50%、前日・当日100%」の2日前は50%と解釈)。施設名・講師名はシートで掲載可だが、オーナー判断までページには出していない。写真は仮(Wikimedia)。
- 未確認(先方への質問事項):売値の確定(ルール適用の可否)、2日前の取消料、開始時刻の固定、受入開始日の確定、写真の提供、施設名・講師名の掲載可否(当社方針)、ガイド同行時の定員算入、保険、請求書払いの条件(インボイス不可)。

## J-4. そば打ち・らーめん作り体験(SOBAGIRI楽常・台東区松が谷)— 2026-10-22 新規(確認中、status "preview")

提携先:SOBAGIRI楽常=そば打ち体験ショップ=(株式会社RAKUJYO、友之介/講師、sobauchi.rakujyo@gmail.com、050-3586-0218、台東区松が谷3-1-12 松が谷センタービル1F、en.sobagiri.com)。条件確認シート(Drive「SOBAGIRI」)と公式サイトから作成。

- ページ:`/tokyo/asakusa-soba-making-class/`、`/tokyo/asakusa-ramen-making-class/`(各60分=体験30分+実食30分、2〜6名、10歳〜、11:45/13:15/14:45、6名で自動貸切(月〜木のみ)、予約締切2日前0時→ページは3日前18時を仮置き、仮押さえ不可)。シートの卸額(「基準となる商品」欄)は平日 ¥6,500・金土日祝 ¥7,500(税込)。オーナールールで平日 ¥14,000・金土日祝 ¥15,000 を暫定の売値にし、ページは ¥15,000 を表示して月〜木は ¥14,000 と説明(曜日別の見積はフォーム非対応のため返信で確定)。取消はシートが「当社キャンセルポリシーに準拠」。公式ガイドラインでは旅行会社経由は団体プランの規定が適用されるため、15日前まで無料、14〜8日前30%、7〜4日前50%、3日前以降100%、人数減も同率、15分超の遅刻は取消扱い、日程変更は取消+新規として記載。店名・住所はシートで公開可だが、オーナー判断までページには出していない(写真のエプロンにロゴあり)。写真は公式サイトのもの(シート:全媒体可・掲載前確認希望)。
- 未確認(先方への質問事項):売値の確定、旅行会社扱いの取消規定の適用可否、英語対応の実態(翻訳データ)、ヴィーガン麺 +¥500 の扱い、らーめんのスープ内容、写真の掲載前確認、予約方法(JTB_BOKUN)、国籍・年齢等の必須情報の取り扱い、保険。

## J-5. 薬草入浴剤作り・貸切温泉養生体験(貸切温泉ホームスパ 石神癒・練馬区)— 2026-10-23 更新(確認中、status "preview")

提携先:貸切温泉ホームスパ 石神癒(ガムナミエス合同会社、城 満千昭・美鈴、info@hidukiminato.com、080-4801-3570 / 070-3120-6308、練馬区上石神井1-12-7 リフュージュハピネスタワー208、hidukiminato.com)。営業管理シート 4。条件確認シート(Drive「石神癒」、2026/10/11 城氏確認)と「石神癒 掲載と修正の要望まとめ 20261022」、先方の規約ページ(terms-and-consent)から 2026/10/23 に英語・日本語ページを再構成。

- ページ:`/tokyo/nerima-herbal-bath-private-spa/`(約3.5時間、貸切1〜3名、1日1組、11:00/16:30、火曜定休、予約締切2日前18時=当社仮置き、3か月先まで)。卸値はシートの ¥14,400(1名・税込)。オーナールール(卸値+広告費4,500円を原価に利益率20%、税込500円単位切上げ)で (14,400+4,500)/0.8=23,625 → 売値 ¥24,000(税込、粗利 ¥5,100=21%)。含むもの:サシェ+入浴剤3包(1包はその場で使用、2包は持ち帰り)、貸切温泉、低温薬草サウナ、浴衣・タオル・シーツ・アメニティ、お茶・湧水、包装、税。含まないもの:交通費、通訳ガイド(別見積)、食事(持込可)、延長 ¥2,000/h、施術 ¥8,000/h〜、設備損傷・汚損の手数料 ¥10,000〜。取消(2026-10-23 オーナー決定):KAMEHAME の基本規定に合わせ 7日前まで無料、6日前以降・無連絡100%。日程変更は不可。遅刻(15分超は取消扱いの場合あり)・延長 ¥2,000/h・施術 ¥8,000/h〜・損傷費 ¥10,000〜 は先方規約どおり(先方規約:オプション料金は当日現金払い)。先方自身の規約は 前日50%・当日100%・48時間前まで1回無料の日時変更。子どもは保護者同伴・事前相談で料金は見積(シートに子ども料金なし)。浴室の見守りカメラは先方規約の記載(「東京都条例に従い、番頭の常駐や見守りカメラによる監視があります」)に合わせて本文とFAQに明記し、予約前に設置場所・閲覧者・映像の扱いを確認して利用者が判断する旨を記載(条件シートにカメラの記載はなく、要望まとめ 10/22 で設置範囲・録画・閲覧者・同意方法を要確認)。日本語進行+翻訳資料・翻訳ツール(専任通訳は含まず)。施設名・運営会社名・住所はシートで施設名掲載可だが、オーナー判断までページには出していない(エリア「練馬」のみ)。写真は先方提供の浴室・茶の1点のみ(ワークショップ写真は依頼中)。
- オーナー決定(2026-10-23):売値 ¥24,000 採用。日程変更は不可。取消は KAMEHAME 基本規定。開催時刻・火曜定休・1日1組・締切2日前は確定。施設名・住所は非掲載(全体験共通の方針)。保険は確認しない(サービス業のため、全提携先共通)。画像ファイル名を地名の出ないものへ変更。
- 未確認(先方への質問事項):当社の取消規定(7日前無料)での先方への取消料精算(先方規約は前日50%/当日100%)の書面合意、子ども料金と年齢条件、カメラの設置範囲・閲覧者・録画の有無、通訳ガイド同行の範囲と費用(シート:同行可・事前承認制・費用は別途協議)、写真素材の追加提供(現行1点のみ)、インボイス登録なしの扱い、支払日(翌月25日→翌月末への変更可否)、契約3か月。

## K. 剣道体験ツアー(SAMURAI TRIP / 株式会社パークフォーアス)— 2026-10-14 非公開(確認中、status "preview")

ページ:`/tokyo/tokyo-kendo-experience-tour/`、`/osaka/osaka-kendo-experience-tour/`、`/kyoto/kyoto-kendo-experience-tour/`、`/nagoya/nagoya-kendo-experience-tour/`、`/okinawa/okinawa-kendo-experience-tour/`、`/kanazawa/kanazawa-kendo-experience-tour/`、`/himeji/himeji-kendo-experience-tour/`(5言語、status "preview"。オーナー指示 2026-10-14「一旦非公開で確認用URLをまとめる」。2026-10-10 の指示「全部公開、集客はまだ」「名古屋、沖縄、金沢、姫路も追加」で一度 live にした)。確認用URLは上記7本(各言語同様)。名古屋・沖縄・金沢・姫路は 2026-10-10 に都市ページごと新設(都市写真は Wikimedia Commons、IMAGE_CREDITS.md 参照)。名古屋は平日13:30〜、沖縄は平日13:00〜、他都市は平日10:00〜で記載。平日のみ(土日・祝日は開催しない)。事業者名・代表名・道場名はページに出していない。写真は公式サイトのもの(メールで使用許諾あり)。価格は大人卸値 ¥18,000 税抜の税込 ¥19,800 を仮置き(子ども9〜13歳は ¥16,500 相当)。当社売値は未定。キャンセル規定はメールどおり(15日前まで無料、14〜3日前50%、2日前以降100%)。質問事項は本文末尾。

### メールの内容(2026-10-06、永松氏より)

2026-10-07 にボーグ(KAMEHAME)宛てに届いた条件メール(Drive PDF)は、Kendo Spiritではなく「SAMURAI TRIP」(株式会社パークフォーアス 代表 永松謙使、samuraitrip07@gmail.com / 080-5642-3141、samuraitrip07.com)のもの。東京のほか大阪・京都・名古屋・沖縄・金沢・姫路で開催、会場は先方が都市中心部から車30〜50分圏で手配(指定不可)、平日10時〜が基本(名古屋13:30、沖縄13:00)、2〜200名。少人数(2〜13名)大人(14歳〜)¥18,000・子ども(9〜13歳)¥15,000(いずれも税抜、送客手数料15%)、団体(14〜200名)フル装備 ¥16,000/道衣・袴・竹刀 ¥13,000/竹刀のみ ¥9,000(税抜、手数料なし)。入金後に手配開始(銀行振込・PayPal)、全員の性別と身長区分を催行2週間前までに提出、キャンセルは2週間〜3日前50%・2日前〜100%、含むもの:用具一式・講師ガイド・会場・手ぬぐい。公式サイトとTripAdvisorの写真・文章は使用可。

### 追加回答(2026-10-14、オーナー経由)とページへの反映

- 東京会場:荒川区東日暮里4-7-2 の道場「誠道館」。集合はJR鶯谷駅北口から徒歩10〜12分。ページには「荒川区・東日暮里、JR鶯谷駅から徒歩10〜12分」までを記載し、道場名と番地は出していない(確定メールで案内)。
- 開催日:平日のみ。土日と祝日は開催しない。→ 全都市の「開催」欄とFAQに反映。
- 開始時刻:東京・大阪・京都・金沢・姫路は10:00、名古屋13:30、沖縄13:00。→ 各ページに反映。
- 軽装プラン(道衣・袴・竹刀のみ、竹刀のみ):フル装備の15%引き。混在可。→ 社内条件。ページには出していない(団体見積の際に使う)。
- 70名以上:1ヶ月前までの予約、無料キャンセルは1ヶ月前まで。→ 取消規定とFAQに反映。
- 注意事項(先方のリスト):講師・スタッフの指示に従う、道場内では静かに・物に触れない、着替え時にアクセサリーを外す、眼鏡は面で傷む恐れがあるため外すかコンタクト、貴重品は自己管理、竹刀を振り回さない・体格の小さい相手に配慮、用具サイズが合わない場合は代替プログラム、無理をしない(水分・休憩)、英語と日本語で実施・他言語は通訳同伴。→ FAQ「来る前に知っておくことは?」として反映。
- 監修:全日本剣道連盟の監修のもと2016年から開催。→ 概要に反映。

### 未確認(先方への質問事項、2026-10-14 時点)

卸値の扱い(¥18,000税抜に対し手数料15%は当社の取り分か値引きか、税込表記)、当社売値、通常期の回答期限と仮押さえの可否、入金から催行までの最短日数、雨天・会場都合・講師都合で中止になった場合の返金、参加者リスト(性別・身長区分)の提出フォーマットと提出先、保険、写真の使用期間、名前入り写真の扱い、当日の緊急連絡先、他都市の会場エリア(都市中心部から車30〜50分圏としか聞いていない)。

## L. Trip in real Japan(TRJK、東京)— 2026-10-14 非公開(確認中、status "preview")

営業管理シート 7〜10。東京の体験事業者「Trip in real Japan」(trjk.jp、予約は STORES)。条件確認シートは未取得で、公式ページの公開情報のみでページを作成(2026-10-14)。事業者名・会場名・講師名・演者名はページに出していない。写真は Wikimedia Commons の仮置き(IMAGE_CREDITS.md)。価格は公式の一般価格を仮置きし、当社売値・卸値は未定。

- `/tokyo/samurai-street-walk-kitasenju/`(7):侍装束で北千住を街歩き+剣のワークショップ、約2.5時間(16:00〜18:30)、1〜5名、6歳以上(1名参加は18歳以上)。一般価格 2〜5名 ¥40,000/名、1名 ¥55,000。会場は北千住の「Rojicoya」(非掲載)。指導者は柳生新陰流(氏名非掲載)。2026年8〜12月の指定日。取消:7日前まで無料、6〜2日前30%、前日50%、当日100%。
- `/tokyo/tokyo-tate-samurai-sword-experience/`(8):紫電流の演者による貸切の殺陣ワークショップ+剣舞+書道+抹茶、約2時間、2〜6名、6歳以上。一般価格「Tour Fee ¥33,000」(1名あたりか1組あたりかは要確認。別掲載では ¥55,000 の表記もあり)。会場は足立区の3か所(El Sophia/氷川神社/Okimoto Center、集合は梅島駅または大師前駅。会場名はページ非掲載)。2026年9/1〜11/30 毎日、10:00・13:00・15:00。予約締切は未確認(ページは3日前で仮置き)。プロ通訳は有料オプション。取消は上と同じ。
- `/tokyo/kichijoji-japanese-cuisine-class/`(9):プロの料理人による2時間の日本料理セミナー、¥18,500 税込、8名催行(14日前に未達なら中止・全額返金)、10歳以上。会場は吉祥寺のキッコーマン「ココロダイニング」(駅徒歩5分。会場名・社名はページ非掲載)、講師は神保進氏(氏名非掲載)。指定日:2026/11/21、12/10、2027/1/14、2/14。12:30集合、13:00〜15:00。取消:10日前まで無料、9日前以降100%。ハラール対応なし。
- `/tokyo/asakusa-english-rakugo-walk/`(10):英語落語協会との共催。英語落語公演(14:00〜16:00)+浅草散歩(16:30〜17:30)、¥12,000、2〜10名、6歳以上。集合は浅草文化観光センター1階ロビー 13:30(公共施設のため掲載)。演者(鹿鳴家英楽ほか)は非掲載。2026年10〜12月の第2・第4日曜(ページには 10/25、11/8、11/22、12/13、12/27 を記載。10/11 は過ぎているため除外)。取消は侍と同じ。小雨決行。

### 未確認(先方への質問事項)

提携可否と窓口、卸値または送客手数料、当社売値、殺陣の料金単位(1名/1組)と予約締切、各体験の言語対応(英語ガイドの常駐か)、仮押さえと回答期限、決済方法、写真の提供と使用条件、会場名の掲載可否、開催日程の更新方法(指定日商品)、保険、当日の緊急連絡先。

## M. 忍者禅メディテーション(株式会社シーズ、東京)— 2026-10-14 非公開(確認中、status "preview")

営業管理シート 19。株式会社シーズ(代表 田村基太郎、港区麻布台1-11-3-5F、contact@ninja-idea.jp / 03-5545-9214、当日緊急 080-4003-2418、公式 zenmeditation.ninja-idea.jp)。条件確認シートは「1_基本情報」のみ記入(商品別の条件・その他は未記入)。ページ `/tokyo/tokyo-ninja-zen-meditation/` は公式サイトの公開情報で作成。社名・代表名・講師名(相模氏)・ブランド名はページに出していない。写真は Wikimedia Commons の仮置き。

- 公式の一般価格 ¥30,000/名を仮置き。13:30〜16:30(約3時間)、最大15名(最少催行人数は未記載)、16歳以上、日本語に英語同時通訳。集合は東京タワー周辺(詳細は確定後)。受入開始 2026年11月〜。予約時の必要情報:日時・人数・代表者名・言語(日英のみ)。当社ガイド同行可・料金不要。
- 公式の取消規定:1か月以上前 無料、2日前〜1か月前 30%、前日 50%、当日 100%。ページもこれに合わせてある。
- 未確認:卸値または手数料、当社売値、最少催行人数と開催日(定期開催か都度設定か)、集合場所の詳細、空き枠の管理方法(OTA)、仮押さえ、精算方法、写真素材と使用条件、保険、会社名・講師名の掲載可否。

## N. 嵐山の忍者・抹茶・包丁・手裏剣(Viyago Japan、京都)— 2026-10-14 非公開(確認中、status "preview")

営業管理シート 20〜23。ラーメン道場と同じ提携先(クレッシェンド株式会社 / Viyago Japan、渡邉裕也、trade@viyago.jp)。会場は嵐山の「Ninja Sanctuary」(嵐山スクエア2F、京都市右京区嵯峨天龍寺芒ノ馬場町3-25-2)と同ビルの「Bamboo Sky Terrace」。店名・住所はページに出さない(ラーメン道場と同じオーナー方針)。営業管理シートにある条件資料(Excel)は共有権限がなく閲覧できず、ページは公式サイトの公開情報で作成。写真は公式ページのもの(使用許諾は要確認)。

- `/kyoto/arashiyama-ninja-experience/`(20):吹き矢・手裏剣・印、45〜60分(2026/10/16 条件資料)、全年齢、通常12名/貸切16名、英語/日本語、衣装プランあり(資料の「衣装込み」との対応は未確認)。公式ページに料金表示なし(予約カレンダーで確定)。売値 ¥17,500(税込、2026/10/17 オーナー決定:卸 ¥8,000 税抜+広告費 ¥4,500 税抜、利益率20%、税込500円単位切上げ)。
- `/kyoto/arashiyama-stone-mill-matcha/`(21):石臼で碾茶を挽いて点てる、45〜60分、1〜40名、売値 ¥13,500(税込、2026/10/17 決定:卸 ¥5,000 税抜+広告費 ¥4,500、利益率20%。先方一般価格 税込 ¥11,000 を上回る)。半屋外テラス。条件資料(2026/10/16)では販売中・受入中。
- `/kyoto/arashiyama-japanese-knife-workshop/`(22):和包丁作り(カスタム:刃を選ぶ→研ぐ→柄付け)と初心者向け研ぎの2プラン、約60分、1〜40名、6歳以上、完成品は当日持ち帰り(機内持込不可)。売値 ¥27,000(税込、2026/10/17 決定:卸 ¥15,000 税抜+広告費 ¥4,500、利益率20%)。名入れは有料オプション(カスタムのみ)。
- `/kyoto/arashiyama-shuriken-casting/`(23):金属手裏剣の鋳造(標準/ミニ)、約60分、1〜12名、6歳以上(高温作業)。売値 ¥20,000(税込、2026/10/17 決定:卸 ¥10,000 税抜+広告費 ¥4,500、利益率20%)。嵐山4体験の取消規定は資料の個別規定(通常30/14日・貸切20名以上45/29日)をページに反映済み(2026/10/16、非公開)。
- 共通:開始15分前集合、5分以上の遅刻は参加不可(有料で別枠へ)、車椅子・ベビーカー不可。取消規定は公式ページに記載がなく、ページはサイト共通規定(7日前まで無料)。
- 未確認:各商品の一般価格と卸値、当社売値、開催時刻と定員(ページは仮の時刻)、最少催行人数、年齢条件(忍者・手裏剣)、取消規定、写真の使用許諾、抹茶体験の販売再開時期、条件資料の共有。
