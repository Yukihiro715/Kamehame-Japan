ALTER TABLE partner_cases ADD COLUMN guide_fee_jpy INTEGER;
-- Merge confirmed venue facts into the operator's existing product settings.
WITH updates(slug, added_languages, patch) AS (
  VALUES
    ('tokyo-matcha-cultural-experience', '["en"]', '{}'),
    ('shibuya-ramen-class', '["en"]', '{}'),
    ('dotonbori-ramen-class', '["en"]', '{}'),
    ('arashiyama-ninja-experience', '["en"]', '{}'),
    ('arashiyama-stone-mill-matcha', '["en"]', '{}'),
    ('arashiyama-japanese-knife-workshop', '["en"]', '{}'),
    ('arashiyama-shuriken-casting', '["en"]', '{}'),
    ('nihonbashi-kendo-experience', '["en"]', '{}'),
    ('nihonbashi-bushido-experience', '["en"]', '{}'),
    ('yotsuya-tea-ceremony', '["en"]', '{}'),
    ('tokyo-kendo-experience-tour', '["en"]', '{}'),
    ('osaka-kendo-experience-tour', '["en"]', '{}'),
    ('kyoto-kendo-experience-tour', '["en"]', '{}'),
    ('nagoya-kendo-experience-tour', '["en"]', '{}'),
    ('okinawa-kendo-experience-tour', '["en"]', '{}'),
    ('kanazawa-kendo-experience-tour', '["en"]', '{}'),
    ('himeji-kendo-experience-tour', '["en"]', '{}'),
    ('evening-with-geiko', '["en", "es"]', '{}'),
    ('kyoto-garden-teahouse-tea-ceremony', '["ja", "en"]', '{}'),
    ('kyoto-higashiyama-shared-tea-ceremony', '["ja", "en"]', '{}'),
    ('kyoto-higashiyama-private-tea-ceremony', '["ja", "en"]', '{}'),
    ('kyoto-higashiyama-annex-tea-ceremony', '["ja", "en"]', '{}'),
    ('asakusa-english-rakugo-walk', '["en"]', '{"languageNote":"英語での落語公演です。"}'),
    ('tokyo-traditional-kintsugi-workshop', '["en"]', '{"languageNote":"英語で対応できます。担当者により流暢さは異なります。"}'),
    ('tokyo-kintsugi-style-accessory-workshop', '["en"]', '{"languageNote":"英語で対応できます。担当者により流暢さは異なります。"}'),
    ('kyoto-traditional-kintsugi-workshop', '["en"]', '{"languageNote":"英語で対応できます。担当者により流暢さは異なります。"}'),
    ('yakushima-sea-turtle-snorkeling', '["en"]', '{"languageNote":"簡単な英語で対応します。安全説明にはジェスチャーと翻訳アプリを併用します。"}'),
    ('yakushima-discover-scuba-one-dive', '["en"]', '{"languageNote":"簡単な英語で対応します。安全説明にはジェスチャーと翻訳アプリを併用します。"}'),
    ('yakushima-discover-scuba-extended-dive', '["en"]', '{"languageNote":"簡単な英語で対応します。安全説明にはジェスチャーと翻訳アプリを併用します。"}'),
    ('yakushima-discover-scuba-two-dives', '["en"]', '{"languageNote":"簡単な英語で対応します。安全説明にはジェスチャーと翻訳アプリを併用します。"}'),
    ('hiroshima-yuki-konnyaku-making', '[]', '{"required":true,"fee":"fixed","feeJpy":20000,"languageNote":"体験先は英語対応不可のため、通訳の同行が必須です。"}'),
    ('hiroshima-yuki-salamander-konnyaku-making', '[]', '{"required":true,"fee":"fixed","feeJpy":20000,"languageNote":"体験先は英語対応不可のため、通訳の同行が必須です。"}'),
    ('matsuyama-tobe-pottery-full-course', '["ja"]', '{"languages":[]}'),
    ('tokyo-idol-live-night', '[]', '{"required":false}')
), merged AS (
  SELECT u.*, json_patch(COALESCE(r.rules_json,
    '{"languages":[],"required":false,"sources":["kamehame","partner"],"fee":"quote"}'), u.patch) AS rules
  FROM updates u LEFT JOIN experience_guide_rules r ON r.slug=u.slug
)
INSERT INTO experience_guide_rules(slug,rules_json)
SELECT slug, json_set(rules, '$.languages', json((
  SELECT json_group_array(value) FROM (
    SELECT value FROM json_each(merged.rules,'$.languages')
    WHERE NOT (merged.slug LIKE 'hiroshima-yuki-%' AND value='en')
    UNION SELECT value FROM json_each(merged.added_languages)
  )
))) FROM merged WHERE true
ON CONFLICT(slug) DO UPDATE SET rules_json=excluded.rules_json;
