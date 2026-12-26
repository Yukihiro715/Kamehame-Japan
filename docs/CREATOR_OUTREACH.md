# Private creator sourcing and duplicate screening

The existing five-minute production cron compares the private outreach workbook with the creator office list and linked profiles. It never sends mail or approves outreach. Install only on the production Worker. No public endpoints. No credentials, live examples or workbook IDs in source control.

Set CREATOR_SHEET_ID to the restricted creator workbook only. CREATOR_SHEETS_REFRESH_TOKEN must be a separate Google offline grant under the Worker's existing Google client with spreadsheets write access, preferably from an identity restricted to this workbook. Never replace the reporting refresh token. Keep credentials in Worker secrets. Without configuration this job does nothing. Confirm the existing private office bridge accepts list and detail reads by the scheduler. Do not weaken office access controls if it refuses.

The original tabs 残り590 (A:P), 追加開拓1225 (A:P), 照合410 (A:G) and 送信履歴 (GmailメッセージID, 送信状態, 送信日時（JST）, 宛先, プロフィール, 元タブ, Gmail送信記録) are read only to this Worker. The authorized Gmail process owns the last table and appends one row per confirmed message ID. Keep the workbook private.

Output tabs, header row 1, machine-owned:
- 登録照合 A:I — 照合日時（UTC）, 登録状況, 送信状況, 元タブ, プロフィール, メール, 別SNS, 候補名, 照合根拠
- 開拓候補 A:I — 取得日時（UTC）, 媒体, プロフィール, 名称, 参考人数, 投稿URL, 投稿日（UTC）, 検索条件, 投稿抜粋

Reconciliation never exports the roster. Match the source identity fields and the full result count/timestamps before use. Anything stale (over 5 minutes), ambiguous, incomplete or already contacted must block sending. A clean result still requires a current final registration, alias, sent, reply, refusal and bounce review. Never treat an empty result as clearance. Inspect Worker errors and sheet timestamps after the first run. Stop by unsetting CREATOR_SHEET_ID. As the roster grows, monitor bridge subrequests and job duration. An incomplete roster aborts the snapshot.

For hourly discovery configure CREATOR_YOUTUBE_KEY restricted to YouTube Data API v3 and/or CREATOR_IG_USER_ID plus CREATOR_IG_TOKEN for the Facebook Login professional account with permitted Business Discovery and hashtag access. No paid services. Queries use a fixed rotating set of public topics and up to eight public professional usernames from unsent candidates only. No emails go to either API. Public hashtags can omit identity or timestamps. Treat these as leads only. Confirm two distinct recent visits, suitability, contact purpose and all remaining outreach rules independently. A rounded 400K is not proof of being within the inclusive upper bound.

Run node --test tests/creator-outreach.test.mjs with Node 22.13+ before deployment. Validate both sources, a known sent record and a known registration in the private workbook before relying on this integration.
