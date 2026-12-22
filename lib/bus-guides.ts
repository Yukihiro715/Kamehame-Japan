import type { Article } from "./articles";

export const BUS_GUIDES: Article[] = [
  {
    slug: "osaka-metro-one-day-pass-with-kids",
    date: "2026-12-22",
    minutes: 5,
    experiences: [],
    img: "/images/journal/osaka-midosuji-shin-osaka.webp",
    alt: "新大阪駅の大阪メトロ御堂筋線30000系車両",
    relatedArticles: [
      "kansai-airport-to-namba-icoca",
      "kyoto-station-to-kiyomizudera-bus",
      "japan-atm-foreign-card-withdrawal-limits"
    ],
    copy: {
      ja: {
        title: "大阪メトロの1日乗車券は何回でお得？梅田・なんば・動物園前を回る親子の運賃比較",
        standfirst: "梅田からなんば、動物園前を回って梅田に戻るなら、大人は平日が都度払い、土日祝は1日券がお得です。小児は同じ3回の移動なら、平日も土日祝も1日券のほうが30円安くなります。",
        description: "梅田からなんば、動物園前を回って梅田に戻るなら、大人は平日が都度払い、土日祝は1日券がお得です。小児は同じ3回の移動なら、平日も土日祝も1日券のほうが30円安くなります。",
        keywords: "大阪メトロ 地下鉄 一日券 1日乗車券 子連れ Enjoy Eco Card",
        body: [
          "## 券売機の前で、まず今日の行き先を確認",
          "大阪で地下鉄に3回乗る予定なら、最初に[Osaka Metroの運賃検索](https://kensaku.osakametro.co.jp/route/sp/dia)で、改札を出る駅ごとに運賃を調べましょう。途中で電車を乗り換えても、改札内でそのまま乗り継ぐなら、乗った電車の本数で数えると運賃を高く見積もってしまいます。",
          "次に合計額を、駅の券売機で買える[エンジョイエコカード](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php)と比べます。大人は平日820円、土日祝620円。小児はどちらも310円です。",
          {"type": "photos", "photos": [{"src": "/images/journal/osaka-pass-0-ja.svg", "href": "/images/journal/osaka-pass-0-ja.svg", "label": "1日券の大人料金と小児料金 — 平日 ¥820, 土日祝 ¥620, 小児 ¥310 · KAMEHAME JAPAN", "alt": "1日券の大人料金と小児料金 — 平日 ¥820, 土日祝 ¥620, 小児 ¥310"}]},
          "たとえば、大人が190円の区間を3回乗ると570円。土日祝でも都度払いが50円安くなります。では、梅田からミナミへ足を延ばすとどうでしょう。",
          "## 梅田から道頓堀と新世界へ行くと、3回でいくら？",
          "梅田に泊まり、なんばで降りて道頓堀を散策。午後は動物園前で降りて新世界を歩き、夜は梅田へ戻るコースです。3区間とも御堂筋線を利用し、各駅でいったん改札を出ます。",
          {
            type: "photos",
            photos: [
              {
                src: "/images/journal/osaka-pass-1-ja.svg",
                href: "/images/journal/osaka-pass-1-ja.svg",
                label: "御堂筋線を3回利用する経路と大人運賃。駅の位置や距離は模式図。 図／KAMEHAME JAPAN 編集部",
                alt: "御堂筋線の大人運賃 — 梅田 → なんば ¥240, なんば → 動物園前 ¥190, 動物園前 → 梅田 ¥240"
              }
            ]
          },
          {
            type: "table",
            caption: "",
            headings: [
              "区間",
              "距離",
              "大人",
              "小児"
            ],
            rows: [
              [
                "梅田 → なんば",
                "4.1km",
                "240円",
                "120円"
              ],
              [
                "なんば → 動物園前",
                "2.4km",
                "190円",
                "100円"
              ],
              [
                "動物園前 → 梅田",
                "6.5km",
                "240円",
                "120円"
              ],
              [
                "都度払いの合計（3乗車）",
                "13.0km",
                "670円",
                "340円"
              ]
            ]
          },
          "※2026年12月22日確認。[Osaka Metroの普通運賃表](https://subway.osakametro.co.jp/guide/fare/fare/price.php)と[経路・運賃検索](https://kensaku.osakametro.co.jp/route/sp/dia)を参照。3km以下は1区、3kmを超え7km以下は2区として、区間ごとの運賃を合計しました。小児は[小児運賃](https://subway.osakametro.co.jp/guide/fare/various_fares/child_fare/josya-ryokin_child.php)が適用される小学生を想定しています。",
          "## 大人2人と小学生1人なら、平日は券を分ける",
          "平日は大人の都度払いが1日券より1人150円安く、小児は1日券が30円安くなります。親子で別々の買い方を選べば、全員分の1日券を買うより300円節約できます。",
          {
            type: "table",
            caption: "",
            headings: [
              "大人2人＋小学生1人",
              "平日",
              "土日祝"
            ],
            rows: [
              [
                "全員が都度払い",
                "1,680円",
                "1,680円"
              ],
              [
                "大人は都度払い、小児は1日券",
                "1,650円",
                "1,650円"
              ],
              [
                "全員が1日券",
                "1,950円",
                "1,550円"
              ]
            ]
          },
          "※大人の運賃2人分に小児1人分を加えた編集部の試算です。対象は上の3区間のみ。バス、観光施設の提示割引、特別な無料乗車証は含めていません。",
          {
            type: "photos",
            photos: [
              {
                src: "/images/journal/osaka-pass-2-ja.svg",
                href: "/images/journal/osaka-pass-2-ja.svg",
                label: "大人2人と小学生1人で3区間を回る場合の最安の組み合わせ。 図／KAMEHAME JAPAN 編集部",
                alt: "大人2名・小学生1名の最安額 — 平日 ¥1,650, 土日祝 ¥1,550"
              }
            ]
          },
          "### 本町にも立ち寄って4回乗る場合",
          "梅田からなんばへ行く途中、本町で改札を出て買い物をすると、最初の240円が梅田〜本町190円と本町〜なんば190円に分かれます。大人の合計は190＋190＋190＋240＝810円。4回乗っても平日券より10円安い計算です。",
          "一方、なんばから動物園前へ行くのをやめ、なんばから梅田へ直接戻るなら、往復で大人480円、小児240円です。この場合は土日祝でも親子ともに都度払いが安くなります。",
          "## 1日券の買い方と、使えない区間",
          "Osaka Metroの駅の券売機で、利用する日に合うエンジョイエコカードを人数分購入します。乗るときはカードを改札機の投入口に入れ、戻ってきたカードを受け取ってください。初回利用時に印字された日だけ使えます。夕方に使い始めても、翌日の夕方まで有効な24時間券ではありません。",
          "対象は夢洲駅を除くOsaka Metroと、一部路線を除く大阪シティバスです。オンデマンドバス、JR、南海、阪急、北大阪急行、近鉄などの区間は対象外です。",
          "関西空港から南海でなんばに着く人は、空港からの電車代を地下鉄の合計に入れないでください。直通列車で対象区間を越えたら、降りた駅で区間外の運賃を精算します。",
          "## 年末年始は「休日ダイヤ」と「土日祝用」を区別する",
          "[2026〜2027年の運行案内](https://subway.osakametro.co.jp/guide/relief_service/2026_2027_nenmatsunenshi_dia.php)によると、地下鉄・ニュートラムは12月30日（水）から1月3日（日）まで土曜・休日ダイヤです。大みそかから元日にかけての終夜運転はありません。",
          "[1日券の適用日](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php)は原則としてカレンダーどおりです。12月30日と31日は水曜・木曜なので、休日ダイヤというだけで620円の券を選ばないようにしましょう。年末年始は適用日が変わる場合があるため、当日の案内も確認してください。",
          "冬休みの[おでかけKID'S PASS](https://subway.osakametro.co.jp/news/news/other/20261210_odekake_kids_pass.php)は、2026年12月24日から2027年1月31日まで、大阪市内に住むか市内の学校に通う小学生が保護者と利用する無料乗車証です。海外から旅行で来たというだけでは対象になりません。",
          "## 改札で困ったときに使える日本語",
          {
            type: "list",
            items: [
              "今日は平日用と土日祝用、どちらを買えばいいですか？",
              "この1日券で、どの駅まで行けますか？",
              "ここまでの乗り越し分を精算したいです。"
            ]
          },
          "駅員に券と目的地を見せて尋ねましょう。[Osaka Metro・シティバスお客さまセンター](https://subway.osakametro.co.jp/othercontact_tel.php)でも経路や乗り継ぎを相談できます。電話は050-3355-8208、年中無休の8時〜20時（日本時間）。日本語のほか、英語・中国語・韓国語は三者通話で案内しています。",
          "1日券を買うか迷ったら、最後にホテルまでの帰り道を足してみてください。今回のコースでは、最後の動物園前から梅田までの240円を含めるかどうかで、土日祝の大人の答えが変わります。",
          "## 出典・参考",
          {
            type: "list",
            items: [
              "[Osaka Metro｜エンジョイエコカード](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php)",
              "[普通運賃表](https://subway.osakametro.co.jp/guide/fare/fare/price.php)・[小児運賃](https://subway.osakametro.co.jp/guide/fare/various_fares/child_fare/josya-ryokin_child.php)・[経路検索](https://kensaku.osakametro.co.jp/route/sp/dia)",
              "[年末年始の運行案内](https://subway.osakametro.co.jp/guide/relief_service/2026_2027_nenmatsunenshi_dia.php)・[おでかけKID'S PASS](https://subway.osakametro.co.jp/news/news/other/20261210_odekake_kids_pass.php)",
              "[電話での問い合わせ](https://subway.osakametro.co.jp/othercontact_tel.php)",
              "扉写真 · [S5A-0043 / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%28JPN-Osaka%29_Midosuji_Line_30000_series_31617F_%40_Shin-Osaka_2024-11-17.jpg) · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) · WebP"
            ]
          }
        ],
        img: "/images/journal/osaka-midosuji-shin-osaka.webp",
        alt: "新大阪駅の大阪メトロ御堂筋線30000系車両"
      },
      en: {
        title: "Is the Osaka Metro One-Day Pass Worth It? Umeda, Namba and Dobutsuen-mae with Kids",
        standfirst: "From Umeda to Namba and Dobutsuen-mae and back to Umeda, adults save by paying per ride on weekdays and buying a pass on weekends and public holidays. Children save ¥30 with the pass on all three rides combined, any day.",
        description: "From Umeda to Namba and Dobutsuen-mae and back to Umeda, adults save by paying per ride on weekdays and buying a pass on weekends and public holidays. Children save ¥30 with the pass on all three rides combined, any day.",
        keywords: "Osaka Metro subway one day pass with kids Enjoy Eco Card",
        body: [
          "## At the ticket machine, check today’s stops first",
          "Planning three subway trips? Use [Osaka Metro’s fare search](https://kensaku.osakametro.co.jp/route/sp/dia) for each leg ending at a station where you exit the gates. Counting trains can overstate the price when you transfer inside the gates.",
          "Compare the total with the [Enjoy Eco Card](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php) sold at station ticket machines. Adults pay ¥820 on weekdays or ¥620 on weekends and public holidays. Children pay ¥310 either way.",
          {"type": "photos", "photos": [{"src": "/images/journal/osaka-pass-0-en.svg", "href": "/images/journal/osaka-pass-0-en.svg", "label": "Day pass for adults and children — Weekday ¥820, Weekend / holiday ¥620, Child ¥310 · KAMEHAME JAPAN", "alt": "Day pass for adults and children — Weekday ¥820, Weekend / holiday ¥620, Child ¥310"}]},
          "Three ¥190 rides cost an adult ¥570, saving ¥50 even on weekends and holidays. What if you travel from Umeda down to Minami?",
          "## Three rides from Umeda to Dotonbori and Shinsekai and back",
          "Stay in Umeda, get off at Namba for Dotonbori, explore Shinsekai from Dobutsuen-mae in the afternoon and return to Umeda at night. Take the Midosuji Line throughout, exiting the gates at each stop.",
          {
            type: "photos",
            photos: [
              {
                src: "/images/journal/osaka-pass-1-en.svg",
                href: "/images/journal/osaka-pass-1-en.svg",
                label: "Midosuji Line adult fares · KAMEHAME JAPAN",
                alt: "Midosuji Line adult fares — Umeda → Namba ¥240, Namba → Dobutsuen-mae ¥190, Dobutsuen-mae → Umeda ¥240"
              }
            ]
          },
          {
            type: "table",
            caption: "",
            headings: [
              "Leg",
              "Distance",
              "Adult",
              "Child"
            ],
            rows: [
              [
                "Umeda → Namba",
                "4.1km",
                "¥240",
                "¥120"
              ],
              [
                "Namba → Dobutsuen-mae",
                "2.4km",
                "¥190",
                "¥100"
              ],
              [
                "Dobutsuen-mae → Umeda",
                "6.5km",
                "¥240",
                "¥120"
              ],
              [
                "Pay per ride, three trips",
                "13.0km",
                "¥670",
                "¥340"
              ]
            ]
          },
          "Checked December 22, 2026 against [Osaka Metro’s fares](https://subway.osakametro.co.jp/guide/fare/fare/price.php) and [route search](https://kensaku.osakametro.co.jp/route/sp/dia). We added each fare separately, using zone 1 up to 3 km and zone 2 over 3 km through 7 km. We assume an elementary school pupil eligible for the [child fare](https://subway.osakametro.co.jp/guide/fare/various_fares/child_fare/josya-ryokin_child.php).",
          "## Two adults and one schoolchild? Mix ticket types on weekdays",
          "On weekdays each adult saves ¥150 paying per ride, while the child saves ¥30 with a pass. Mixing tickets saves ¥300 compared with buying three passes.",
          {
            type: "table",
            caption: "",
            headings: [
              "Two adults + one schoolchild",
              "Weekday",
              "Weekend or holiday"
            ],
            rows: [
              [
                "Everyone pays per ride",
                "¥1,680",
                "¥1,680"
              ],
              [
                "Adults pay per ride, child uses a pass",
                "¥1,650",
                "¥1,650"
              ],
              [
                "Everyone uses a pass",
                "¥1,950",
                "¥1,550"
              ]
            ]
          },
          "Our calculation adds two adult fares and one child fare for the three legs above only. It excludes buses, attraction discounts and special free passes.",
          {
            type: "photos",
            photos: [
              {
                src: "/images/journal/osaka-pass-2-en.svg",
                href: "/images/journal/osaka-pass-2-en.svg",
                label: "Lowest total for two adults and one schoolchild · KAMEHAME JAPAN",
                alt: "Lowest total for two adults and one schoolchild — Weekday ¥1,650, Weekend / holiday ¥1,550"
              }
            ]
          },
          "### Four rides with a stop at Hommachi",
          "Exit at Hommachi to shop on the way to Namba. The first ¥240 becomes ¥190 from Umeda to Hommachi and ¥190 from there to Namba. Adults pay 190 + 190 + 190 + 240 = ¥810, still ¥10 below the weekday pass after four rides.",
          "Skip Dobutsuen-mae and return directly from Namba to Umeda and the round trip costs ¥480 per adult and ¥240 per child. Paying per ride wins for both even on weekends and holidays.",
          "## Buying the pass and where it won’t work",
          "Buy one Enjoy Eco Card per pass user at an Osaka Metro ticket machine for the right day type. Insert it into the gate and collect it again. It works only on the date printed on first use. Starting in the evening won’t give you 24 hours through the next evening.",
          "It covers Osaka Metro except Yumeshima Station and most Osaka City Bus routes. On-demand buses and sections run by JR, Nankai, Hankyu, Kita-Osaka Kyuko, Kintetsu and other operators are excluded.",
          "Arriving at Namba on Nankai from Kansai Airport? Leave that fare out of the subway calculation. On a through train beyond the covered area, pay the difference at your destination.",
          "## New Year holiday timetables and holiday tickets have different rules",
          "Under the [2026–27 schedule](https://subway.osakametro.co.jp/guide/relief_service/2026_2027_nenmatsunenshi_dia.php), the subway and New Tram run Saturday/holiday timetables December 30 (Wednesday) through January 3 (Sunday). There is no all-night service on New Year’s Eve.",
          "[Pass dates](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php) normally follow the calendar. December 30 and 31 fall on Wednesday and Thursday. Don’t choose the ¥620 ticket solely because trains run on a holiday timetable. Check daily notices for seasonal exceptions.",
          "The winter [Odekake KID'S PASS](https://subway.osakametro.co.jp/news/news/other/20261210_odekake_kids_pass.php) offers free rides December 24, 2026 through January 31, 2027 to elementary schoolchildren living in or attending school in Osaka City who travel with a guardian. Visiting from overseas alone does not qualify.",
          "## Japanese phrases for help at the gate",
          {
            type: "list",
            items: [
              "今日は平日用と土日祝用、どちらを買えばいいですか？ — Should I buy the weekday or holiday ticket today?",
              "この1日券で、どの駅まで行けますか？ — How far can I go with this pass?",
              "ここまでの乗り越し分を精算したいです。 — I’d like to pay the extra fare to this station."
            ]
          },
          "Show station staff your ticket and destination. The [Osaka Metro and City Bus customer center](https://subway.osakametro.co.jp/othercontact_tel.php) helps with routes and transfers at 050-3355-8208 daily, 8 am–8 pm Japan time. Assistance is in Japanese, with English, Chinese and Korean via three-way calls.",
          "Still unsure? Add the trip back to your hotel. On this itinerary, the final ¥240 from Dobutsuen-mae to Umeda changes which option is cheaper for adults on weekends and holidays.",
          "## Sources",
          {
            type: "list",
            items: [
              "[Osaka Metro | Enjoy Eco Card](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php)",
              "[Fares](https://subway.osakametro.co.jp/guide/fare/fare/price.php) · [Child fares](https://subway.osakametro.co.jp/guide/fare/various_fares/child_fare/josya-ryokin_child.php) · [Route search](https://kensaku.osakametro.co.jp/route/sp/dia)",
              "[New Year timetable](https://subway.osakametro.co.jp/guide/relief_service/2026_2027_nenmatsunenshi_dia.php) · [Odekake KID'S PASS](https://subway.osakametro.co.jp/news/news/other/20261210_odekake_kids_pass.php)",
              "[Telephone assistance](https://subway.osakametro.co.jp/othercontact_tel.php)",
              "Cover photo · [S5A-0043 / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%28JPN-Osaka%29_Midosuji_Line_30000_series_31617F_%40_Shin-Osaka_2024-11-17.jpg) · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) · WebP"
            ]
          }
        ],
        img: "/images/journal/osaka-midosuji-shin-osaka.webp",
        alt: "Osaka Metro Midosuji Line 30000 series train at Shin-Osaka Station"
      },
      es: {
        title: "¿Compensa el pase de un día del metro de Osaka? De Umeda a Namba y Dobutsuen-mae con niños",
        standfirst: "De Umeda a Namba y Dobutsuen-mae con vuelta a Umeda, los adultos ahorran pagando por viaje entre semana y con el pase los fines de semana y festivos. Los niños ahorran 30 yenes con el pase en los tres trayectos cualquier día.",
        description: "De Umeda a Namba y Dobutsuen-mae con vuelta a Umeda, los adultos ahorran pagando por viaje entre semana y con el pase los fines de semana y festivos. Los niños ahorran 30 yenes con el pase en los tres trayectos cualquier día.",
        keywords: "pase diario metro Osaka niños Enjoy Eco Card",
        body: [
          "## Antes de comprar, revisa las paradas de hoy",
          "¿Vas a hacer tres viajes? Consulta el [buscador de Osaka Metro](https://kensaku.osakametro.co.jp/route/sp/dia) por tramos hasta cada estación donde salgas del recinto tarifario. Contar trenes puede inflar el precio si cambias de línea sin salir.",
          "Compara el total con la [Enjoy Eco Card](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php) de las máquinas de las estaciones. Cuesta 820 yenes por adulto en días laborables y 620 los fines de semana y festivos. Los niños pagan 310 cualquier día.",
          {"type": "photos", "photos": [{"src": "/images/journal/osaka-pass-0-es.svg", "href": "/images/journal/osaka-pass-0-es.svg", "label": "Pase diario para adultos y niños — Laborable ¥820, Fin de semana / festivo ¥620, Niño ¥310 · KAMEHAME JAPAN", "alt": "Pase diario para adultos y niños — Laborable ¥820, Fin de semana / festivo ¥620, Niño ¥310"}]},
          "Tres viajes de 190 yenes suman 570 por adulto, 50 menos incluso en fin de semana o festivo. ¿Qué pasa si bajas de Umeda a Minami?",
          "## Tres viajes desde Umeda a Dotonbori y Shinsekai y regreso",
          "Si duermes en Umeda, baja en Namba para recorrer Dotonbori. Por la tarde visita Shinsekai desde Dobutsuen-mae y vuelve de noche a Umeda. Usa la línea Midosuji en los tres tramos y sal por los tornos en cada destino.",
          {
            type: "photos",
            photos: [
              {
                src: "/images/journal/osaka-pass-1-es.svg",
                href: "/images/journal/osaka-pass-1-es.svg",
                label: "Tarifas de adulto de la línea Midosuji · KAMEHAME JAPAN",
                alt: "Tarifas de adulto de la línea Midosuji — Umeda → Namba ¥240, Namba → Dobutsuen-mae ¥190, Dobutsuen-mae → Umeda ¥240"
              }
            ]
          },
          {
            type: "table",
            caption: "",
            headings: [
              "Trayecto",
              "Distancia",
              "Adulto",
              "Niño"
            ],
            rows: [
              [
                "Umeda → Namba",
                "4.1km",
                "¥240",
                "¥120"
              ],
              [
                "Namba → Dobutsuen-mae",
                "2.4km",
                "¥190",
                "¥100"
              ],
              [
                "Dobutsuen-mae → Umeda",
                "6.5km",
                "¥240",
                "¥120"
              ],
              [
                "Total de tres viajes sueltos",
                "13.0km",
                "¥670",
                "¥340"
              ]
            ]
          },
          "Comprobado el 22 de diciembre de 2026 con las [tarifas de Osaka Metro](https://subway.osakametro.co.jp/guide/fare/fare/price.php) y el [buscador de rutas](https://kensaku.osakametro.co.jp/route/sp/dia). Sumamos cada tramo usando la zona 1 hasta 3 km y la zona 2 para más de 3 y hasta 7 km. Suponemos un escolar de primaria con [tarifa infantil](https://subway.osakametro.co.jp/guide/fare/various_fares/child_fare/josya-ryokin_child.php).",
          "## Dos adultos y un niño de primaria en día laborable",
          "Cada adulto ahorra 150 yenes pagando por viaje y el niño ahorra 30 con el pase. Combinarlos ahorra 300 yenes frente a comprar tres pases.",
          {
            type: "table",
            caption: "",
            headings: [
              "Dos adultos y un escolar",
              "Laborable",
              "Fin de semana o festivo"
            ],
            rows: [
              [
                "Todos por viaje",
                "¥1,680",
                "¥1,680"
              ],
              [
                "Adultos por viaje y niño con pase",
                "¥1,650",
                "¥1,650"
              ],
              [
                "Todos con pase",
                "¥1,950",
                "¥1,550"
              ]
            ]
          },
          "Cálculo editorial para dos adultos y un niño solo en esos tres tramos. No incluye autobuses, descuentos en atracciones ni pases gratuitos especiales.",
          {
            type: "photos",
            photos: [
              {
                src: "/images/journal/osaka-pass-2-es.svg",
                href: "/images/journal/osaka-pass-2-es.svg",
                label: "Mínimo para dos adultos y un escolar · KAMEHAME JAPAN",
                alt: "Mínimo para dos adultos y un escolar — Laborable ¥1,650, Fin de semana / festivo ¥1,550"
              }
            ]
          },
          "### Cuatro viajes con parada en Hommachi",
          "Si sales en Hommachi para comprar camino de Namba, los primeros 240 yenes pasan a ser 190 de Umeda a Hommachi y 190 de allí a Namba. El adulto paga 190 + 190 + 190 + 240 = 810 yenes. Incluso con cuatro viajes son 10 menos que el pase laborable.",
          "Si omites Dobutsuen-mae y regresas directamente de Namba a Umeda, la ida y vuelta cuesta 480 yenes por adulto y 240 por niño. Sale más barato pagar por viaje incluso en fin de semana o festivo.",
          "## Cómo comprar el pase y dónde no sirve",
          "Compra una Enjoy Eco Card por usuario en la máquina de Osaka Metro para el tipo de día correcto. Introduce la tarjeta en el torno y recógela. Solo vale el día impreso al usarla por primera vez. Si empiezas por la tarde no tendrás 24 horas hasta la tarde siguiente.",
          "Cubre Osaka Metro salvo la estación de Yumeshima y la mayoría de líneas de Osaka City Bus. Se excluyen los autobuses a demanda y los tramos de JR, Nankai, Hankyu, Kita-Osaka Kyuko, Kintetsu y otras compañías.",
          "Si llegas a Namba con Nankai desde el aeropuerto de Kansai, excluye ese billete del cálculo. En trenes directos que superen la zona cubierta, paga la diferencia al bajar.",
          "## Año Nuevo y la diferencia entre horarios y billetes festivos",
          "Según el [horario 2026–2027](https://subway.osakametro.co.jp/guide/relief_service/2026_2027_nenmatsunenshi_dia.php), el metro y New Tram seguirán el horario de sábados y festivos del miércoles 30 de diciembre al domingo 3 de enero. No habrá servicio toda la noche de Nochevieja.",
          "Los [días de validez](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php) suelen seguir el calendario. El 30 y 31 de diciembre caen en miércoles y jueves. El horario festivo no basta para elegir el pase de 620 yenes. Consulta los avisos del día por posibles excepciones.",
          "El [Odekake KID'S PASS](https://subway.osakametro.co.jp/news/news/other/20261210_odekake_kids_pass.php) de invierno permite viajar gratis del 24 de diciembre de 2026 al 31 de enero de 2027 a escolares de primaria que viven o estudian en la ciudad de Osaka acompañados de un adulto responsable. Una visita turística desde el extranjero no da derecho al pase.",
          "## Frases en japonés para pedir ayuda en los tornos",
          {
            type: "list",
            items: [
              "今日は平日用と土日祝用、どちらを買えばいいですか？ — ¿Compro hoy el pase laborable o el de fines de semana y festivos?",
              "この1日券で、どの駅まで行けますか？ — ¿Hasta qué estación puedo ir con este pase?",
              "ここまでの乗り越し分を精算したいです。 — Quiero pagar la diferencia hasta aquí."
            ]
          },
          "Enseña tu billete y destino al personal. El [centro de atención de Osaka Metro y City Bus](https://subway.osakametro.co.jp/othercontact_tel.php) informa sobre rutas y transbordos en el 050-3355-8208 todos los días de 8:00 a 20:00, hora japonesa. Atiende en japonés y por llamada a tres en inglés, chino y coreano.",
          "Si dudas, suma la vuelta al hotel. En este recorrido, los últimos 240 yenes de Dobutsuen-mae a Umeda cambian la opción más económica para adultos en fines de semana y festivos.",
          "## Fuentes",
          {
            type: "list",
            items: [
              "[Osaka Metro | Enjoy Eco Card](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php)",
              "[Tarifas](https://subway.osakametro.co.jp/guide/fare/fare/price.php) · [Tarifas infantiles](https://subway.osakametro.co.jp/guide/fare/various_fares/child_fare/josya-ryokin_child.php) · [Rutas](https://kensaku.osakametro.co.jp/route/sp/dia)",
              "[Horarios de Año Nuevo](https://subway.osakametro.co.jp/guide/relief_service/2026_2027_nenmatsunenshi_dia.php) · [Odekake KID'S PASS](https://subway.osakametro.co.jp/news/news/other/20261210_odekake_kids_pass.php)",
              "[Atención telefónica](https://subway.osakametro.co.jp/othercontact_tel.php)",
              "Foto de portada · [S5A-0043 / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%28JPN-Osaka%29_Midosuji_Line_30000_series_31617F_%40_Shin-Osaka_2024-11-17.jpg) · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) · WebP"
            ]
          }
        ],
        img: "/images/journal/osaka-midosuji-shin-osaka.webp",
        alt: "Tren de la serie 30000 de la línea Midosuji del metro de Osaka en Shin-Osaka"
      },
      fr: {
        title: "Le pass journée du métro d’Osaka est-il rentable ? Umeda, Namba et Dobutsuen-mae en famille",
        standfirst: "Pour aller d’Umeda à Namba puis à Dobutsuen-mae et revenir à Umeda, les adultes économisent en payant au trajet en semaine et avec le pass le week-end et les jours fériés. Les enfants économisent 30 yens avec le pass pour ces trois trajets, quel que soit le jour.",
        description: "Pour aller d’Umeda à Namba puis à Dobutsuen-mae et revenir à Umeda, les adultes économisent en payant au trajet en semaine et avec le pass le week-end et les jours fériés. Les enfants économisent 30 yens avec le pass pour ces trois trajets, quel que soit le jour.",
        keywords: "pass journée métro Osaka famille Enjoy Eco Card",
        body: [
          "## Au distributeur, vérifiez vos arrêts du jour",
          "Trois trajets prévus ? Consultez le [calculateur d’Osaka Metro](https://kensaku.osakametro.co.jp/route/sp/dia) pour chaque parcours jusqu’à la sortie des portillons. Compter les trains surestime le prix si vous changez de ligne sans sortir.",
          "Comparez avec l’[Enjoy Eco Card](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php) vendue aux distributeurs en station. Adultes, 820 yens en semaine ou 620 le week-end et les jours fériés. Enfants, 310 yens tous les jours.",
          {"type": "photos", "photos": [{"src": "/images/journal/osaka-pass-0-fr.svg", "href": "/images/journal/osaka-pass-0-fr.svg", "label": "Pass adulte et enfant — Semaine ¥820, Week-end / jour férié ¥620, Enfant ¥310 · KAMEHAME JAPAN", "alt": "Pass adulte et enfant — Semaine ¥820, Week-end / jour férié ¥620, Enfant ¥310"}]},
          "Trois trajets à 190 yens coûtent 570 yens par adulte, soit 50 de moins même le week-end ou un jour férié. Et si vous descendez d’Umeda vers Minami ?",
          "## Trois trajets pour voir Dotonbori et Shinsekai depuis Umeda",
          "Si vous logez à Umeda, descendez à Namba pour découvrir Dotonbori. L’après-midi, explorez Shinsekai depuis Dobutsuen-mae et rentrez le soir à Umeda. Prenez la ligne Midosuji pour les trois trajets et sortez des portillons à chaque destination.",
          {
            type: "photos",
            photos: [
              {
                src: "/images/journal/osaka-pass-1-fr.svg",
                href: "/images/journal/osaka-pass-1-fr.svg",
                label: "Tarifs adultes sur la ligne Midosuji · KAMEHAME JAPAN",
                alt: "Tarifs adultes sur la ligne Midosuji — Umeda → Namba ¥240, Namba → Dobutsuen-mae ¥190, Dobutsuen-mae → Umeda ¥240"
              }
            ]
          },
          {
            type: "table",
            caption: "",
            headings: [
              "Trajet",
              "Distance",
              "Adulte",
              "Enfant"
            ],
            rows: [
              [
                "Umeda → Namba",
                "4.1km",
                "¥240",
                "¥120"
              ],
              [
                "Namba → Dobutsuen-mae",
                "2.4km",
                "¥190",
                "¥100"
              ],
              [
                "Dobutsuen-mae → Umeda",
                "6.5km",
                "¥240",
                "¥120"
              ],
              [
                "Total des trois trajets à l’unité",
                "13.0km",
                "¥670",
                "¥340"
              ]
            ]
          },
          "Vérifié le 22 décembre 2026 avec les [tarifs d’Osaka Metro](https://subway.osakametro.co.jp/guide/fare/fare/price.php) et le [calculateur d’itinéraires](https://kensaku.osakametro.co.jp/route/sp/dia). Nous avons additionné les trajets, zone 1 jusqu’à 3 km et zone 2 au-delà et jusqu’à 7 km. Nous supposons un élève du primaire bénéficiant du [tarif enfant](https://subway.osakametro.co.jp/guide/fare/various_fares/child_fare/josya-ryokin_child.php).",
          "## Deux adultes et un écolier en semaine",
          "Chaque adulte économise 150 yens à l’unité et l’enfant 30 avec le pass. En combinant les deux, vous économisez 300 yens par rapport à trois pass.",
          {
            type: "table",
            caption: "",
            headings: [
              "Deux adultes et un écolier",
              "Semaine",
              "Week-end ou jour férié"
            ],
            rows: [
              [
                "Tous à l’unité",
                "¥1,680",
                "¥1,680"
              ],
              [
                "Adultes à l’unité et enfant avec pass",
                "¥1,650",
                "¥1,650"
              ],
              [
                "Tous avec pass",
                "¥1,950",
                "¥1,550"
              ]
            ]
          },
          "Calcul de la rédaction pour deux adultes et un enfant sur ces trois trajets uniquement, hors bus, réductions sur les visites et titres gratuits spéciaux.",
          {
            type: "photos",
            photos: [
              {
                src: "/images/journal/osaka-pass-2-fr.svg",
                href: "/images/journal/osaka-pass-2-fr.svg",
                label: "Minimum pour deux adultes et un écolier · KAMEHAME JAPAN",
                alt: "Minimum pour deux adultes et un écolier — Semaine ¥1,650, Week-end / jour férié ¥1,550"
              }
            ]
          },
          "### Quatre trajets avec arrêt à Hommachi",
          "Sortez à Hommachi pour faire des achats en allant à Namba. Les premiers 240 yens deviennent 190 d’Umeda à Hommachi puis 190 jusqu’à Namba. Par adulte, 190 + 190 + 190 + 240 = 810 yens. Même avec quatre trajets, vous payez 10 yens de moins que le pass de semaine.",
          "Si vous sautez Dobutsuen-mae et rentrez directement de Namba à Umeda, l’aller-retour coûte 480 yens par adulte et 240 par enfant. Les trajets à l’unité sont moins chers pour tous même le week-end ou un jour férié.",
          "## Acheter le pass et connaître ses limites",
          "Au distributeur d’Osaka Metro, achetez une Enjoy Eco Card par utilisateur selon le type de journée. Insérez la carte dans le portillon puis récupérez-la. Elle vaut uniquement à la date imprimée lors du premier passage. Une première utilisation le soir ne donne pas 24 heures jusqu’au lendemain soir.",
          "Le pass couvre Osaka Metro sauf la station Yumeshima et la plupart des lignes Osaka City Bus. Les bus à la demande et les tronçons JR, Nankai, Hankyu, Kita-Osaka Kyuko, Kintetsu et autres compagnies sont exclus.",
          "Si vous prenez Nankai de l’aéroport du Kansai à Namba, excluez ce prix du calcul. En train direct au-delà de la zone couverte, réglez le supplément à l’arrivée.",
          "## Au Nouvel An, distinguez horaires et tarifs des jours fériés",
          "Selon les [horaires 2026–2027](https://subway.osakametro.co.jp/guide/relief_service/2026_2027_nenmatsunenshi_dia.php), le métro et le New Tram suivent les horaires du samedi et des jours fériés du mercredi 30 décembre au dimanche 3 janvier. Aucun service toute la nuit de la Saint-Sylvestre.",
          "Les [dates de validité](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php) suivent normalement le calendrier. Les 30 et 31 décembre tombent un mercredi et un jeudi. Les horaires de jour férié ne suffisent pas pour choisir le pass à 620 yens. Vérifiez les annonces du jour pour les exceptions saisonnières.",
          "L’[Odekake KID'S PASS](https://subway.osakametro.co.jp/news/news/other/20261210_odekake_kids_pass.php) d’hiver permet aux écoliers du primaire résidant ou scolarisés dans la ville d’Osaka accompagnés d’un adulte responsable de voyager gratuitement du 24 décembre 2026 au 31 janvier 2027. Un séjour touristique depuis l’étranger ne suffit pas.",
          "## Phrases japonaises utiles aux portillons",
          {
            type: "list",
            items: [
              "今日は平日用と土日祝用、どちらを買えばいいですか？ — Dois-je acheter le pass de semaine ou celui des week-ends et jours fériés aujourd’hui ?",
              "この1日券で、どの駅まで行けますか？ — Jusqu’à quelle station puis-je aller avec ce pass ?",
              "ここまでの乗り越し分を精算したいです。 — Je voudrais régler le supplément jusqu’ici."
            ]
          },
          "Montrez votre billet et votre destination au personnel. Le [service clientèle Osaka Metro et City Bus](https://subway.osakametro.co.jp/othercontact_tel.php) renseigne sur les itinéraires et correspondances au 050-3355-8208 tous les jours de 8 h à 20 h, heure japonaise. Accueil en japonais, ou en anglais, chinois et coréen par appel à trois.",
          "Vous hésitez ? Ajoutez le retour à l’hôtel. Sur ce circuit, les derniers 240 yens de Dobutsuen-mae à Umeda changent le choix le plus économique pour les adultes le week-end et les jours fériés.",
          "## Sources",
          {
            type: "list",
            items: [
              "[Osaka Metro | Enjoy Eco Card](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php)",
              "[Tarifs](https://subway.osakametro.co.jp/guide/fare/fare/price.php) · [Tarifs enfants](https://subway.osakametro.co.jp/guide/fare/various_fares/child_fare/josya-ryokin_child.php) · [Itinéraires](https://kensaku.osakametro.co.jp/route/sp/dia)",
              "[Horaires du Nouvel An](https://subway.osakametro.co.jp/guide/relief_service/2026_2027_nenmatsunenshi_dia.php) · [Odekake KID'S PASS](https://subway.osakametro.co.jp/news/news/other/20261210_odekake_kids_pass.php)",
              "[Assistance téléphonique](https://subway.osakametro.co.jp/othercontact_tel.php)",
              "Photo de couverture · [S5A-0043 / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%28JPN-Osaka%29_Midosuji_Line_30000_series_31617F_%40_Shin-Osaka_2024-11-17.jpg) · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) · WebP"
            ]
          }
        ],
        img: "/images/journal/osaka-midosuji-shin-osaka.webp",
        alt: "Rame série 30000 de la ligne Midosuji du métro d’Osaka à Shin-Osaka"
      },
      "zh-tw": {
        title: "大阪地鐵一日券搭幾次才划算？親子遊梅田、難波、動物園前票價比較",
        standfirst: "從梅田經難波、動物園前再回梅田，大人平日單次付費較省，週末及日本國定假日則買一日券較省。兒童搭同樣3趟，不論哪天買一日券都省30日圓。",
        description: "從梅田經難波、動物園前再回梅田，大人平日單次付費較省，週末及日本國定假日則買一日券較省。兒童搭同樣3趟，不論哪天買一日券都省30日圓。",
        keywords: "大阪地鐵一日券 親子 Enjoy Eco Card",
        body: [
          "## 站在售票機前，先確認今天的目的地",
          "預計搭3趟地鐵，先用[大阪地鐵票價查詢](https://kensaku.osakametro.co.jp/route/sp/dia)，以每次出閘的車站為終點分段查價。在閘內轉車若按搭乘列車的班數計算，容易高估車資。",
          "將合計與車站售票機販售的[Enjoy Eco Card](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php)比較。成人平日820日圓，週末及國定假日620日圓，兒童一律310日圓。",
          {"type": "photos", "photos": [{"src": "/images/journal/osaka-pass-0-zh-tw.svg", "href": "/images/journal/osaka-pass-0-zh-tw.svg", "label": "一日券成人及兒童票價 — 平日 ¥820, 週末及國定假日 ¥620, 兒童 ¥310 · KAMEHAME JAPAN", "alt": "一日券成人及兒童票價 — 平日 ¥820, 週末及國定假日 ¥620, 兒童 ¥310"}]},
          "成人搭3趟190日圓的區間共570日圓，即使假日也比一日券便宜50日圓。若從梅田往南區又如何？",
          "## 從梅田去道頓堀與新世界再回來，3趟多少錢？",
          "住在梅田，到難波下車逛道頓堀，下午從動物園前站逛新世界，晚上回梅田。3段都搭御堂筋線，每站抵達後均出閘。",
          {
            type: "photos",
            photos: [
              {
                src: "/images/journal/osaka-pass-1-zh-tw.svg",
                href: "/images/journal/osaka-pass-1-zh-tw.svg",
                label: "御堂筋線成人票價 · KAMEHAME JAPAN",
                alt: "御堂筋線成人票價 — 梅田 → 難波 ¥240, 難波 → 動物園前 ¥190, 動物園前 → 梅田 ¥240"
              }
            ]
          },
          {
            type: "table",
            caption: "",
            headings: [
              "區間",
              "距離",
              "成人",
              "兒童"
            ],
            rows: [
              [
                "梅田 → 難波",
                "4.1km",
                "¥240",
                "¥120"
              ],
              [
                "難波 → 動物園前",
                "2.4km",
                "¥190",
                "¥100"
              ],
              [
                "動物園前 → 梅田",
                "6.5km",
                "¥240",
                "¥120"
              ],
              [
                "單次付費合計（3趟）",
                "13.0km",
                "¥670",
                "¥340"
              ]
            ]
          },
          "2026年12月22日確認。參考[大阪地鐵普通票價表](https://subway.osakametro.co.jp/guide/fare/fare/price.php)與[路線票價查詢](https://kensaku.osakametro.co.jp/route/sp/dia)，3公里以下為第1區，超過3公里至7公里為第2區，各段分別計價相加。兒童以適用[兒童票價](https://subway.osakametro.co.jp/guide/fare/various_fares/child_fare/josya-ryokin_child.php)的小學生為例。",
          "## 兩位大人和一位小學生，平日分開買",
          "平日成人單次付費每人省150日圓，小孩買一日券省30日圓。分開買比全家都買一日券省300日圓。",
          {
            type: "table",
            caption: "",
            headings: [
              "兩位成人＋一位小學生",
              "平日",
              "週末及國定假日"
            ],
            rows: [
              [
                "全家單次付費",
                "¥1,680",
                "¥1,680"
              ],
              [
                "成人單次付費、兒童一日券",
                "¥1,650",
                "¥1,650"
              ],
              [
                "全家一日券",
                "¥1,950",
                "¥1,550"
              ]
            ]
          },
          "編輯部以兩位成人加一位兒童的車資試算，僅計上述3段，不含公車、景點出示票券折扣與特殊免費乘車證。",
          {
            type: "photos",
            photos: [
              {
                src: "/images/journal/osaka-pass-2-zh-tw.svg",
                href: "/images/journal/osaka-pass-2-zh-tw.svg",
                label: "兩大一小最低總價 · KAMEHAME JAPAN",
                alt: "兩大一小最低總價 — 平日 ¥1,650, 週末及國定假日 ¥1,550"
              }
            ]
          },
          "### 順道到本町，搭4趟的情況",
          "從梅田去難波途中在本町出閘購物，原先240日圓變成梅田到本町190日圓、本町到難波190日圓。成人合計190＋190＋190＋240＝810日圓。搭4趟仍比平日券便宜10日圓。",
          "若不去動物園前，從難波直接回梅田，來回成人480日圓，兒童240日圓。即使週末或國定假日，親子都單次付費較便宜。",
          "## 一日券怎麼買？哪些區間不能用？",
          "在大阪地鐵售票機依使用日期為每位使用者購買適用的 Enjoy Eco Card。進站把卡插入閘門後記得取回。僅限首次使用時印上的日期有效，傍晚啟用也不能當成24小時券用到隔天傍晚。",
          "適用範圍為夢洲站以外的大阪地鐵及部分路線以外的大阪城市巴士。預約叫車巴士、JR、南海、阪急、北大阪急行、近鐵等區間不適用。",
          "從關西機場搭南海到難波，機場車資不計入地鐵總額。搭直通列車超出適用區間，請於下車站補票。",
          "## 跨年期間「假日班表」與「假日票」要分開看",
          "依[2026至2027年營運公告](https://subway.osakametro.co.jp/guide/relief_service/2026_2027_nenmatsunenshi_dia.php)，地鐵與新電車從12月30日（週三）到1月3日（週日）按週六及假日班表行駛。跨年夜至元旦沒有通宵行駛。",
          "[一日券適用日期](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php)原則上依日曆。12月30日和31日是週三及週四，別只因為採假日班表就買620日圓的票。年末年初可能有例外，請確認當天公告。",
          "寒假的[おでかけKID'S PASS](https://subway.osakametro.co.jp/news/news/other/20261210_odekake_kids_pass.php)於2026年12月24日至2027年1月31日供住在大阪市或在市內就學的小學生與監護人同行時免費搭乘。僅從海外來旅遊並不符合資格。",
          "## 在閘門遇到問題時可用的日語",
          {
            type: "list",
            items: [
              "今日は平日用と土日祝用、どちらを買えばいいですか？ — 今天該買平日券還是假日券？",
              "この1日券で、どの駅まで行けますか？ — 這張一日券能搭到哪一站？",
              "ここまでの乗り越し分を精算したいです。 — 我想補到這裡的車資。"
            ]
          },
          "向站務員出示車票和目的地。[大阪地鐵及城市巴士客服中心](https://subway.osakametro.co.jp/othercontact_tel.php)也提供路線與轉乘諮詢。電話050-3355-8208，全年無休，日本時間8點至20點。除日語外，英語、中文及韓語可透過三方通話服務。",
          "還在猶豫要不要買一日券？最後加上回飯店的車資。這段行程是否計入動物園前回梅田的240日圓，會改變假日成人最划算的選擇。",
          "## 資料來源",
          {
            type: "list",
            items: [
              "[大阪地鐵｜Enjoy Eco Card](https://subway.osakametro.co.jp/guide/page/enjoy-eco.php)",
              "[普通票價](https://subway.osakametro.co.jp/guide/fare/fare/price.php)・[兒童票價](https://subway.osakametro.co.jp/guide/fare/various_fares/child_fare/josya-ryokin_child.php)・[路線查詢](https://kensaku.osakametro.co.jp/route/sp/dia)",
              "[跨年班表](https://subway.osakametro.co.jp/guide/relief_service/2026_2027_nenmatsunenshi_dia.php)・[おでかけKID'S PASS](https://subway.osakametro.co.jp/news/news/other/20261210_odekake_kids_pass.php)",
              "[電話諮詢](https://subway.osakametro.co.jp/othercontact_tel.php)",
              "封面照片 · [S5A-0043 / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%28JPN-Osaka%29_Midosuji_Line_30000_series_31617F_%40_Shin-Osaka_2024-11-17.jpg) · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) · WebP"
            ]
          }
        ],
        img: "/images/journal/osaka-midosuji-shin-osaka.webp",
        alt: "新大阪站的大阪地鐵御堂筋線30000系列車"
      },
    }
  },
  {
    slug: "kyoto-station-to-kiyomizudera-bus",
    date: "2026-12-20",
    updated: "2026-12-20",
    minutes: 6,
    experiences: [],
    img: "/images/kyoto-station-to-kiyomizudera-bus-ja-0.svg",
    alt: "寺院の塔と市バスのイメージ",
    relatedArticles: ["kansai-airport-to-namba-icoca", "choosing-tea-ceremony-kyoto", "geiko-vs-maiko-kyoto"],
    copy: {
      ja: {
        title: "京都駅から清水寺へバスで行くには？EX100・EX101・206の乗り場と帰りの五条坂",
        description: "京都駅から清水寺へは、観光特急の運行日ならD1乗り場のEX100・EX101、通常の市バスならD2乗り場の東山通経由206号系統が使えます。降りるバス停は「五条坂」。そこから境内までは坂道を歩きます。",
        standfirst: "京都駅から清水寺へは、観光特急の運行日ならD1乗り場のEX100・EX101、通常の市バスならD2乗り場の東山通経由206号系統が使えます。降りるバス停は「五条坂」。そこから境内までは坂道を歩きます。",
        keywords: "京都駅から清水寺へバスで行く Kyoto Kiyomizudera Kiyomizu-dera Gojozaka EX100 EX101 206 五条坂",
        img: "/images/kyoto-station-to-kiyomizudera-bus-ja-0.svg",
        alt: "寺院の塔と市バスのイメージ",
        editorial: {"author": "KAMEHAME JAPAN編集部", "note": "", "imageCaption": "編集部作成・イメージ図"},
        body: [
          "京都駅の中央口を出て、京都タワーが見える側のバスターミナルへ向かいます。最初に決めるのは、停車するバス停が少ない観光特急に乗るか、片道の運賃を抑えて一般の市バスに乗るかです。",
          "## 京都駅のD1とD2で、乗るドアも支払い方も変わる",
          {"type": "table", "caption": "京都駅前から五条坂までの市バス3系統", "headings": ["系統", "京都駅前", "大人片道", "乗車と支払い", "降車"], "rows": [["EX100", "D1", "500円", "前から乗り先払い", "五条坂C・後ろから降りる"], ["EX101", "D1", "500円", "前から乗り先払い", "五条坂B・後ろから降りる"], ["206 東山通経由", "D2", "230円", "後ろから乗り後払い", "五条坂・前から降りる"]], "rowHeader": false},
          "※2026年12月20日確認。京都市交通局の[観光特急の経路](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express)、[市バスの乗り方](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/howtoride_bus.html)、[京都駅の乗り場案内](https://www2.city.kyoto.lg.jp/kotsu/webguide/en/bus/busstop_bunsetu.html)を基に作成しました。現金・交通系ICカードで通常運賃を支払う場合の案内です。臨時変更時は現地の表示を優先してください。",
          {"type": "photos", "photos": [{"src": "/images/kyoto-station-to-kiyomizudera-bus-ja-1.svg", "href": "/images/kyoto-station-to-kiyomizudera-bus-ja-1.svg", "alt": "京都駅前から五条坂へ。D1　EX100・EX101　前乗り・先払い。D2　206 東山通経由　後ろ乗り・後払い", "label": "京都駅前から五条坂へ。D1　EX100・EX101　前乗り・先払い。D2　206 東山通経由　後ろ乗り・後払い"}]},
          "206号系統は行き先にも注目してください。京都駅で探すのは「東山通」「三十三間堂・清水寺・祇園」方面の表示です。同じ番号でも、反対回りの列に並ぶと大きく遠回りします。",
          "## 2026年末から2027年始に観光特急が走る日",
          "観光特急は通常、土日祝日を中心に運行します。京都市交通局の[年末年始ダイヤ](https://www.city.kyoto.lg.jp/kotsu/page/0000359731.html)によると、2026年12月29日（火）から2027年1月3日（日）までは、EX100・EX101が6日間連続で運行します。",
          "この期間、市バスは休日ダイヤです。地下鉄の土曜・休日ダイヤは1日遅い12月30日から始まります。大みそかも市バス・地下鉄の終夜運転や終発の繰り下げはありません。",
          "朝早く清水寺へ行くなら、まず[京都駅前の時刻表](https://www2.city.kyoto.lg.jp/kotsu/busdia/hyperdia/menu061)を見ましょう。確認時の観光特急の京都駅前始発はEX101が9時04分、EX100が9時12分です。それより早く出たい場合は、206号系統の時刻を調べてください。",
          "## EX100とEX101は、どちらを待てばいい？",
          "清水寺だけが目的なら、どちらも五条坂に停まります。乗れる便が先に来たら、もう一方を待つ必要はありません。清水寺へ寄らず祇園までそのまま乗りたい場合はEX100を選びます。",
          "[京都市交通局の時刻表](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express)では、9時04分発のEX101は9時14分に五条坂Bに到着します。次の9時12分発のEX100は9時24分に五条坂Cに到着します。どちらも「五条坂」と表示されますが、降りる位置が違います。",
          "EX100でCに着いたら、五条坂交差点へ進み、坂を上がります。途中の石碑がある分かれ道で右へ進むと茶わん坂です。[京都市観光協会の徒歩案内](https://kyoto.travel/en/travel-inspiration/taking-the-limited-express-bus-from-kyoto-station-to-kiyomizudera-temple/)では、この道で境内まで約12分です。",
          "9時12分に京都駅前を出た場合、バス12分と徒歩12分を合わせて、境内に着く目安は9時36分。京都駅のホームから乗り場までの時間、乗車待ち、渋滞、参拝の列は含んでいません。",
          "## 帰りの観光特急は五条坂Bから京都駅へ",
          "行きにEX100を降りたCで、帰りも同じバスを待とうとすると、祇園方面に進んでしまいます。京都駅へ戻る観光特急は、五条坂Bで「京都駅」の表示を確かめて乗ります。",
          {"type": "photos", "photos": [{"src": "/images/kyoto-station-to-kiyomizudera-bus-ja-2.svg", "href": "/images/kyoto-station-to-kiyomizudera-bus-ja-2.svg", "alt": "五条坂での観光特急の乗り場。行き　EX100 → C　／　EX101 → B。帰り　B → 京都駅前　両系統共通", "label": "五条坂での観光特急の乗り場。行き　EX100 → C　／　EX101 → B。帰り　B → 京都駅前　両系統共通"}]},
          "参拝後に清水道の方へ下りてきた場合は、京都駅方面のEX100が清水道にも停まります。例えば時刻表上では清水道12時18分発、五条坂B12時20分発、京都駅前12時30分着の便があります。清水道にいるなら、五条坂まで引き返さずに乗れます。",
          "## 地下鉄・バス1日券を買うと安くなる？",
          "大人用の[地下鉄・バス1日券](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/ticket/regular_1day_card_comm.html)は1,100円。観光特急にも追加料金なしで乗れます。清水寺への往復だけなら、両方とも観光特急を使っても1,000円です。",
          {"type": "table", "caption": "大人1人が同じ日に乗る場合の運賃比較", "headings": ["その日の乗車内容", "都度払い", "安い方と差額"], "rows": [["一般市バスで往復", "460円", "都度払いが640円安い"], ["観光特急と一般市バス各1回", "730円", "都度払いが370円安い"], ["観光特急で往復", "1,000円", "都度払いが100円安い"], ["観光特急で往復＋一般市バス1回", "1,230円", "1日券が130円安い"], ["観光特急1回＋一般市バス3回", "1,190円", "1日券が90円安い"]], "rowHeader": false},
          "※観光特急500円、均一運賃区間の一般市バス230円に乗車回数を掛け、合計を1,100円と比較しました。割引や特典、対象外の路線、地下鉄の運賃は計算に含めていません。",
          "## よくある質問",
          "### SuicaやICOCAは使えますか？",
          "はい。観光特急は乗るとき、ここで紹介した206号系統の区間では降りるときに支払います。残高も確認しておきましょう。",
          "### バス停から清水寺まで歩く必要がありますか？",
          "はい。[清水寺の交通案内](https://www.kiyomizudera.or.jp/access/)では五条坂から徒歩約10分です。歩く道や降りる位置で所要時間が変わります。大きな荷物は駅や宿に預けておくと、坂道で動きやすくなります。",
          "### 京都駅で乗り場が見つからないときは？",
          "JR京都駅中央口前のバス総合案内所内にある[京都駅前の市バス・地下鉄案内所](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/support/information_counter.html)で相談できます。営業時間は年中無休の7時30分〜19時30分です。",
          "## 乗る前に見せられる日本語",
          "「このバスは、清水寺に行く五条坂に停まりますか？」",
          "「京都駅に戻りたいです。観光特急の五条坂B乗り場はどこですか？」",
          "行きのバスを降りたら、帰りのために「京都駅方面の観光特急は五条坂B」とスマートフォンに残しておきましょう。参拝後に別の道から下りても、帰りの行き先を伝えやすくなります。",
          "## 出典",
          "2026年12月20日確認",
          {"type": "list", "items": ["[京都市交通局｜観光特急バス・時刻表](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express)", "[京都市交通局｜市バスの乗り方](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/howtoride_bus.html)", "[京都市交通局｜乗り場案内](https://www2.city.kyoto.lg.jp/kotsu/webguide/en/bus/busstop_bunsetu.html)", "[京都市交通局｜年末年始ダイヤ](https://www.city.kyoto.lg.jp/kotsu/page/0000359731.html)", "[京都市交通局｜京都駅前](https://www2.city.kyoto.lg.jp/kotsu/busdia/hyperdia/menu061)", "[京都市観光協会｜清水寺への徒歩ルート](https://kyoto.travel/en/travel-inspiration/taking-the-limited-express-bus-from-kyoto-station-to-kiyomizudera-temple/)", "[京都市交通局｜地下鉄・バス1日券](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/ticket/regular_1day_card_comm.html)", "[清水寺｜交通](https://www.kiyomizudera.or.jp/access/)", "[京都市交通局｜案内所](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/support/information_counter.html)"]},
        ],
      },
      en: {
        title: "Kyoto Station to Kiyomizu-dera by Bus: EX100, EX101 or 206 and the Return from Gojozaka",
        description: "On sightseeing express days, take EX100 or EX101 from D1. For the regular city bus, take 206 via Higashiyama-dori from D2. Get off at Gojozaka and walk uphill to the temple grounds.",
        standfirst: "On sightseeing express days, take EX100 or EX101 from D1. For the regular city bus, take 206 via Higashiyama-dori from D2. Get off at Gojozaka and walk uphill to the temple grounds.",
        keywords: "Kyoto Station to Kiyomizu-dera by bus Kyoto Kiyomizudera Kiyomizu-dera Gojozaka EX100 EX101 206 五条坂",
        img: "/images/kyoto-station-to-kiyomizudera-bus-en-0.svg",
        alt: "Pagoda and Kyoto city bus",
        editorial: {"author": "KAMEHAME JAPAN Editorial Team", "note": "", "imageCaption": "Editorial illustration"},
        body: [
          "Leave Kyoto Station by the Central Gate for the bus terminal facing Kyoto Tower. Choose between fewer stops on the express and a cheaper single fare on the regular bus.",
          "## D1 and D2 at Kyoto Station use different doors and payment methods",
          {"type": "table", "caption": "Three city buses from Kyoto Station to Gojozaka", "headings": ["Route", "Stand", "Adult single", "Board and pay", "Get off"], "rows": [["EX100", "D1", "¥500", "Front, pay on entry", "Gojozaka C, rear"], ["EX101", "D1", "¥500", "Front, pay on entry", "Gojozaka B, rear"], ["206 via Higashiyama-dori", "D2", "¥230", "Rear, pay on exit", "Gojozaka, front"]], "rowHeader": false},
          "Checked 20 December 2026 against Kyoto City’s [express routes](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express), [boarding guide](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/howtoride_bus.html) and [stand map](https://www2.city.kyoto.lg.jp/kotsu/webguide/en/bus/busstop_bunsetu.html). Standard cash or transit IC fares. Follow local signs during diversions.",
          {"type": "photos", "photos": [{"src": "/images/kyoto-station-to-kiyomizudera-bus-en-1.svg", "href": "/images/kyoto-station-to-kiyomizudera-bus-en-1.svg", "alt": "Kyoto Station → Gojozaka · D1  EX100/101 · Front, pay on entry · D2  206 Higashiyama · Rear, pay on exit", "label": "Kyoto Station → Gojozaka · D1  EX100/101 · Front, pay on entry · D2  206 Higashiyama · Rear, pay on exit"}]},
          "Check the 206 destination. Look for 東山通 and 三十三間堂・清水寺・祇園 (Sanjusangendo, Kiyomizu-dera, Gion). The same number in the opposite direction takes a long detour.",
          "## Express service over New Year 2026–27",
          "The express usually runs on weekends and public holidays. Kyoto City’s [holiday schedule](https://www.city.kyoto.lg.jp/kotsu/page/0000359731.html) lists six consecutive days for EX100 and EX101 from Tuesday 29 December 2026 to Sunday 3 January 2027.",
          "City buses follow holiday times throughout. The subway switches to weekend and holiday times a day later, on 30 December. Neither runs overnight or extends last departures on New Year’s Eve.",
          "Going early? Check the [Kyoto Station timetable](https://www2.city.kyoto.lg.jp/kotsu/busdia/hyperdia/menu061). At review, the first EX101 left at 09:04 and EX100 at 09:12. Check 206 for earlier departures.",
          "## Should you wait for EX100 or EX101?",
          "Both stop at Gojozaka. For the temple, take the first one you can board. To stay on to Gion without visiting the temple, take EX100.",
          "The [city timetable](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express) has EX101 leaving at 09:04 and reaching Gojozaka B at 09:14. The next EX100 leaves at 09:12 and reaches Gojozaka C at 09:24. The name is the same but the stops differ.",
          "From EX100 stop C, head to Gojozaka intersection and walk uphill. Bear right at the stone marker onto Chawan-zaka. The [Kyoto tourism walking guide](https://kyoto.travel/en/travel-inspiration/taking-the-limited-express-bus-from-kyoto-station-to-kiyomizudera-temple/) allows about 12 minutes to the grounds this way.",
          "Leaving at 09:12, allow 12 minutes by bus and 12 on foot to arrive around 09:36. This excludes the walk from the train platform, waiting, traffic and queues at the temple.",
          "## Return express to Kyoto Station from Gojozaka B",
          "Waiting at C where you left EX100 would take you toward Gion. At B, check for 京都駅 (Kyoto Station) before boarding the express.",
          {"type": "photos", "photos": [{"src": "/images/kyoto-station-to-kiyomizudera-bus-en-2.svg", "href": "/images/kyoto-station-to-kiyomizudera-bus-en-2.svg", "alt": "Express stops at Gojozaka · Out · EX100 → C / EX101 → B · Back · Both from B to Kyoto Station", "label": "Express stops at Gojozaka · Out · EX100 → C / EX101 → B · Back · Both from B to Kyoto Station"}]},
          "Coming down via Kiyomizu-michi? EX100 toward Kyoto Station also stops there. One scheduled service leaves Kiyomizu-michi at 12:18, Gojozaka B at 12:20 and reaches Kyoto Station at 12:30. No need to backtrack.",
          "## Is the Subway & Bus 1-Day Pass worth it?",
          "The adult [Subway & Bus 1-Day Pass](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/ticket/regular_1day_card_comm.html) costs ¥1,100 and covers the express at no extra charge. Even two express rides for the temple alone cost only ¥1,000.",
          {"type": "table", "caption": "One adult travelling on the same day", "headings": ["Rides", "Single fares", "Cheaper option and saving"], "rows": [["Two regular", "¥460", "Singles ¥640"], ["One of each", "¥730", "Singles ¥370"], ["Two express", "¥1,000", "Singles ¥100"], ["Two express + one regular", "¥1,230", "Pass ¥130"], ["One express + three regular", "¥1,190", "Pass ¥90"]], "rowHeader": false},
          "Multiply express rides by ¥500 and flat-zone regular rides by ¥230, then compare the sum with ¥1,100. Discounts, perks, excluded routes and subway fares are omitted.",
          "## Frequently asked questions",
          "### Can I use Suica or ICOCA?",
          "Yes. Tap on boarding the express and when leaving the 206 on this section. Check your balance first.",
          "### Do I need to walk from the stop?",
          "Yes. The [temple directions](https://www.kiyomizudera.or.jp/access/) estimate about 10 minutes from Gojozaka. The route and drop-off point matter. Leave large bags at the station or your accommodation for the climb.",
          "### What if I can’t find my stand?",
          "Ask at the [city bus and subway desk](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/support/information_counter.html) inside the bus information centre opposite JR Kyoto Station’s Central Gate. Open daily 07:30–19:30.",
          "## Japanese phrases to show before boarding",
          "「このバスは、清水寺に行く五条坂に停まりますか？」 Does this bus stop at Gojozaka for Kiyomizu-dera?",
          "「京都駅に戻りたいです。観光特急の五条坂B乗り場はどこですか？」 I want to return to Kyoto Station. Where is Gojozaka B for the express?",
          "When you get off, save “Express to Kyoto Station — Gojozaka B” on your phone. It helps explain your destination even if you walk back a different way.",
          "## Sources",
          "Checked 20 December 2026",
          {"type": "list", "items": ["[Kyoto City express timetable](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express)", "[Boarding guide](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/howtoride_bus.html)", "[Stand map](https://www2.city.kyoto.lg.jp/kotsu/webguide/en/bus/busstop_bunsetu.html)", "[Holiday service](https://www.city.kyoto.lg.jp/kotsu/page/0000359731.html)", "[Kyoto Station departures](https://www2.city.kyoto.lg.jp/kotsu/busdia/hyperdia/menu061)", "[Kyoto tourism walking route](https://kyoto.travel/en/travel-inspiration/taking-the-limited-express-bus-from-kyoto-station-to-kiyomizudera-temple/)", "[Day pass](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/ticket/regular_1day_card_comm.html)", "[Temple access](https://www.kiyomizudera.or.jp/access/)", "[Information desks](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/support/information_counter.html)"]},
        ],
      },
      es: {
        title: "De la estación de Kioto a Kiyomizu-dera en autobús: EX100, EX101, 206 y vuelta desde Gojozaka",
        description: "Cuando circulan los expresos turísticos, toma el EX100 o EX101 en D1. La opción regular es el 206 por Higashiyama-dori desde D2. Baja en Gojozaka y sube a pie hasta el recinto.",
        standfirst: "Cuando circulan los expresos turísticos, toma el EX100 o EX101 en D1. La opción regular es el 206 por Higashiyama-dori desde D2. Baja en Gojozaka y sube a pie hasta el recinto.",
        keywords: "En bus a Kiyomizu-dera Kyoto Kiyomizudera Kiyomizu-dera Gojozaka EX100 EX101 206 五条坂",
        img: "/images/kyoto-station-to-kiyomizudera-bus-es-0.svg",
        alt: "Pagoda y autobús de Kioto",
        editorial: {"author": "Redacción de KAMEHAME JAPAN", "note": "", "imageCaption": "Ilustración de la redacción"},
        body: [
          "Sal por la puerta central hacia la terminal del lado de la torre de Kioto. Elige entre menos paradas en el expreso y un billete sencillo más barato en el autobús regular.",
          "## D1 y D2 en Kioto: cambian la puerta y el momento del pago",
          {"type": "table", "caption": "Tres líneas municipales desde la estación hasta Gojozaka", "headings": ["Línea", "Andén", "Adulto, ida", "Subida y pago", "Bajada"], "rows": [["EX100", "D1", "500 ¥", "Delante, paga al subir", "Gojozaka C, detrás"], ["EX101", "D1", "500 ¥", "Delante, paga al subir", "Gojozaka B, detrás"], ["206 por Higashiyama-dori", "D2", "230 ¥", "Detrás, paga al bajar", "Gojozaka, delante"]], "rowHeader": false},
          "Verificado el 20 de diciembre de 2026 con las [rutas exprés](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express), la [guía de uso](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/howtoride_bus.html) y el [plano municipal](https://www2.city.kyoto.lg.jp/kotsu/webguide/en/bus/busstop_bunsetu.html). Tarifas normales en efectivo o con tarjeta IC. Si hay cambios temporales, sigue las señales locales.",
          {"type": "photos", "photos": [{"src": "/images/kyoto-station-to-kiyomizudera-bus-es-1.svg", "href": "/images/kyoto-station-to-kiyomizudera-bus-es-1.svg", "alt": "Estación de Kioto → Gojozaka · D1 EX100/101 · Delante, paga al subir · D2 206 Higashiyama · Sube detrás, paga al bajar", "label": "Estación de Kioto → Gojozaka · D1 EX100/101 · Delante, paga al subir · D2 206 Higashiyama · Sube detrás, paga al bajar"}]},
          "Para el 206 busca 東山通 y 三十三間堂・清水寺・祇園 (Sanjusangendo, Kiyomizu-dera, Gion). El mismo número en sentido inverso da un gran rodeo.",
          "## Expresos en las fiestas de 2026 y 2027",
          "Suelen circular los fines de semana y festivos. Según el [horario municipal de fiestas](https://www.city.kyoto.lg.jp/kotsu/page/0000359731.html), EX100 y EX101 circulan seis días seguidos, del martes 29 de diciembre de 2026 al domingo 3 de enero de 2027.",
          "Los autobuses municipales siguen el horario festivo esos días. El metro cambia al horario de fines de semana y festivos un día después, el 30 de diciembre. En Nochevieja ninguno circula toda la noche ni retrasa la última salida.",
          "Para ir temprano, consulta el [horario de la estación](https://www2.city.kyoto.lg.jp/kotsu/busdia/hyperdia/menu061). Al comprobarlo, el primer EX101 salía a las 09:04 y el EX100 a las 09:12. Para salir antes, consulta el 206.",
          "## ¿Conviene esperar al EX100 o al EX101?",
          "Ambos paran en Gojozaka. Para el templo, sube al primero que puedas. Para seguir directamente a Gion sin visitar el templo, toma el EX100.",
          "Según el [horario municipal](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express), el EX101 de las 09:04 llega a Gojozaka B a las 09:14. El siguiente EX100 sale a las 09:12 y llega a Gojozaka C a las 09:24. Mismo nombre, distintos puntos de bajada.",
          "Desde C, al bajar del EX100, ve al cruce de Gojozaka y sube. Gira a la derecha junto al monumento de piedra en la bifurcación para tomar Chawan-zaka. La [guía turística de Kioto](https://kyoto.travel/en/travel-inspiration/taking-the-limited-express-bus-from-kyoto-station-to-kiyomizudera-temple/) calcula unos 12 minutos a pie hasta el recinto.",
          "Saliendo a las 09:12, con 12 minutos de autobús y 12 a pie llegarías hacia las 09:36. No incluye el trayecto desde el andén del tren, espera, tráfico ni colas para visitar el templo.",
          "## Regreso en expreso desde Gojozaka B a la estación",
          "Si vuelves a tomar el EX100 en C, donde bajaste, irás hacia Gion. Para volver desde B comprueba que diga 京都駅 (estación de Kioto).",
          {"type": "photos", "photos": [{"src": "/images/kyoto-station-to-kiyomizudera-bus-es-2.svg", "href": "/images/kyoto-station-to-kiyomizudera-bus-es-2.svg", "alt": "Expresos en Gojozaka · Ida · EX100 → C / EX101 → B · Vuelta · Ambos desde B a la estación", "label": "Expresos en Gojozaka · Ida · EX100 → C / EX101 → B · Vuelta · Ambos desde B a la estación"}]},
          "Si bajas por Kiyomizu-michi, el EX100 hacia la estación también para allí. Un servicio sale de Kiyomizu-michi a las 12:18 y de Gojozaka B a las 12:20 para llegar a la estación a las 12:30. Evita volver sobre tus pasos.",
          "## ¿Compensa el pase diario de metro y autobús?",
          "El [pase diario de metro y autobús](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/ticket/regular_1day_card_comm.html) para adultos cuesta 1.100 ¥ e incluye los expresos sin suplemento. Solo para ir y volver del templo gastarías 1.000 ¥ incluso usando dos expresos.",
          {"type": "table", "caption": "Coste diario por adulto en yenes", "headings": ["Trayectos", "Billetes sueltos", "Opción y ahorro"], "rows": [["Dos regulares", "460", "Sueltos, 640"], ["Uno de cada", "730", "Sueltos, 370"], ["Dos expresos", "1.000", "Sueltos, 100"], ["Dos expresos y un regular", "1.230", "Pase, 130"], ["Un expreso y tres regulares", "1.190", "Pase, 90"]], "rowHeader": false},
          "Multiplicamos los viajes exprés por 500 ¥ y los regulares de zona plana por 230 ¥ y comparamos la suma con 1.100 ¥. Sin descuentos, ventajas, líneas excluidas ni viajes en metro.",
          "## Preguntas frecuentes",
          "### ¿Sirven Suica e ICOCA?",
          "Sí. Acerca la tarjeta al subir al expreso o al bajar del 206 en este tramo. Comprueba el saldo.",
          "### ¿Hay que caminar hasta Kiyomizu-dera?",
          "Sí. Las [indicaciones del templo](https://www.kiyomizudera.or.jp/access/) calculan unos 10 minutos desde Gojozaka. Varía según la ruta y el punto de bajada. Deja las maletas grandes en la estación o el alojamiento para facilitar la subida.",
          "### ¿Y si no encuentro la parada?",
          "Pregunta en el [mostrador municipal de autobús y metro](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/support/information_counter.html) del centro de información de autobuses frente a la puerta central de JR Kioto. Abre a diario de 07:30 a 19:30.",
          "## Frases en japonés para mostrar antes de subir",
          "「このバスは、清水寺に行く五条坂に停まりますか？」 ¿Para este autobús en Gojozaka para visitar Kiyomizu-dera?",
          "「京都駅に戻りたいです。観光特急の五条坂B乗り場はどこですか？」 Quiero volver a la estación de Kioto. ¿Dónde está Gojozaka B para el expreso?",
          "Al bajar guarda «Expreso a la estación de Kioto desde Gojozaka B» en el móvil. Podrás explicar tu destino aunque bajes por otra calle tras la visita.",
          "## Fuentes",
          "Verificado el 20 de diciembre de 2026",
          {"type": "list", "items": ["[Expresos y horarios municipales](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express)", "[Uso del autobús](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/howtoride_bus.html)", "[Plano de paradas](https://www2.city.kyoto.lg.jp/kotsu/webguide/en/bus/busstop_bunsetu.html)", "[Horarios de fiestas](https://www.city.kyoto.lg.jp/kotsu/page/0000359731.html)", "[Estación de Kioto](https://www2.city.kyoto.lg.jp/kotsu/busdia/hyperdia/menu061)", "[Ruta a pie de Turismo de Kioto](https://kyoto.travel/en/travel-inspiration/taking-the-limited-express-bus-from-kyoto-station-to-kiyomizudera-temple/)", "[Pase diario](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/ticket/regular_1day_card_comm.html)", "[Acceso al templo](https://www.kiyomizudera.or.jp/access/)", "[Oficinas de información](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/support/information_counter.html)"]},
        ],
      },
      fr: {
        title: "De la gare de Kyoto à Kiyomizu-dera en bus : EX100, EX101, 206 et retour depuis Gojozaka",
        description: "Les jours de desserte touristique, prenez le bus express EX100 ou EX101 au quai D1. Le bus urbain 206 via Higashiyama-dori part de D2. Descendez à Gojozaka et montez à pied jusqu’au temple.",
        standfirst: "Les jours de desserte touristique, prenez le bus express EX100 ou EX101 au quai D1. Le bus urbain 206 via Higashiyama-dori part de D2. Descendez à Gojozaka et montez à pied jusqu’au temple.",
        keywords: "Kiyomizu-dera en bus Kyoto Kiyomizudera Kiyomizu-dera Gojozaka EX100 EX101 206 五条坂",
        img: "/images/kyoto-station-to-kiyomizudera-bus-fr-0.svg",
        alt: "Pagode et bus de Kyoto",
        editorial: {"author": "Rédaction de KAMEHAME JAPAN", "note": "", "imageCaption": "Illustration de la rédaction"},
        body: [
          "Sortez par la porte centrale vers la gare routière côté tour de Kyoto. Choisissez entre les arrêts moins nombreux de l’express et le tarif réduit du trajet ordinaire.",
          "## À Kyoto, D1 et D2 ont des portes et des modes de paiement différents",
          {"type": "table", "caption": "Trois lignes municipales de la gare à Gojozaka", "headings": ["Ligne", "Quai", "Aller adulte", "Montée et paiement", "Descente"], "rows": [["EX100", "D1", "500 ¥", "Devant, payer en montant", "Gojozaka C, arrière"], ["EX101", "D1", "500 ¥", "Devant, payer en montant", "Gojozaka B, arrière"], ["206 via Higashiyama-dori", "D2", "230 ¥", "Derrière, payer en sortant", "Gojozaka, avant"]], "rowHeader": false},
          "Vérifié le 20 décembre 2026 selon les [itinéraires express](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express), le [guide des bus](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/howtoride_bus.html) et le [plan des quais](https://www2.city.kyoto.lg.jp/kotsu/webguide/en/bus/busstop_bunsetu.html) de la ville. Plein tarif en espèces ou par carte IC. Suivez la signalisation locale en cas de changement temporaire.",
          {"type": "photos", "photos": [{"src": "/images/kyoto-station-to-kiyomizudera-bus-fr-1.svg", "href": "/images/kyoto-station-to-kiyomizudera-bus-fr-1.svg", "alt": "Gare de Kyoto → Gojozaka · D1 EX100/101 · Avant, payer à bord en montant · D2 206 Higashiyama · Arrière, payer en sortant", "label": "Gare de Kyoto → Gojozaka · D1 EX100/101 · Avant, payer à bord en montant · D2 206 Higashiyama · Arrière, payer en sortant"}]},
          "Pour le 206, cherchez 東山通 et 三十三間堂・清水寺・祇園 (Sanjusangendo, Kiyomizu-dera, Gion). Le même numéro en sens inverse fait un long détour.",
          "## Jours de service express au Nouvel An 2026–2027",
          "Les express roulent surtout les week-ends et jours fériés. Le [calendrier municipal des fêtes](https://www.city.kyoto.lg.jp/kotsu/page/0000359731.html) prévoit six jours consécutifs pour EX100 et EX101 du mardi 29 décembre 2026 au dimanche 3 janvier 2027.",
          "Les bus municipaux suivent l’horaire des jours fériés durant cette période. Le métro passe à l’horaire des week-ends et jours fériés un jour plus tard, le 30 décembre. Le 31 décembre, aucun des deux réseaux ne circule toute la nuit ni ne retarde son dernier départ.",
          "Pour une visite matinale, vérifiez les [horaires de la gare](https://www2.city.kyoto.lg.jp/kotsu/busdia/hyperdia/menu061). À la vérification, le premier EX101 partait à 09:04 et le premier EX100 à 09:12. Pour partir avant, consultez le 206.",
          "## Faut-il attendre EX100 ou EX101 ?",
          "Les deux desservent Gojozaka. Pour le temple, prenez le premier accessible. Pour continuer directement à Gion sans visiter le temple, prenez EX100.",
          "Selon les [horaires municipaux](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express), EX101 part à 09:04 et arrive à Gojozaka B à 09:14. EX100 part ensuite à 09:12 et arrive à Gojozaka C à 09:24. Même nom, points de descente différents.",
          "Depuis C en descendant du EX100, rejoignez le carrefour de Gojozaka et montez. À la bifurcation avec la stèle, prenez à droite sur Chawan-zaka. Le [guide touristique de Kyoto](https://kyoto.travel/en/travel-inspiration/taking-the-limited-express-bus-from-kyoto-station-to-kiyomizudera-temple/) compte environ 12 minutes à pied jusqu’au site.",
          "Avec un départ à 09:12, comptez 12 minutes en bus et 12 à pied pour arriver vers 09:36. Ce calcul exclut le trajet depuis le quai du train, l’attente, la circulation et la file au temple.",
          "## Retour en express depuis Gojozaka B vers la gare",
          "Reprendre EX100 à C, votre arrêt d’arrivée, vous emmènerait vers Gion. À B, vérifiez la mention 京都駅 (gare de Kyoto) avant de monter.",
          {"type": "photos", "photos": [{"src": "/images/kyoto-station-to-kiyomizudera-bus-fr-2.svg", "href": "/images/kyoto-station-to-kiyomizudera-bus-fr-2.svg", "alt": "Express à Gojozaka · Aller · EX100 → C / EX101 → B · Retour · Les deux de B vers la gare", "label": "Express à Gojozaka · Aller · EX100 → C / EX101 → B · Retour · Les deux de B vers la gare"}]},
          "Si vous redescendez par Kiyomizu-michi, EX100 vers la gare s’y arrête aussi. Un départ est prévu à 12:18 à Kiyomizu-michi puis à 12:20 à Gojozaka B, avec arrivée à la gare à 12:30. Inutile de revenir sur vos pas.",
          "## Le pass métro et bus à la journée est-il rentable ?",
          "Le [pass métro et bus à la journée](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/ticket/regular_1day_card_comm.html) adulte coûte 1 100 ¥ et inclut les express sans supplément. Un simple aller-retour au temple, même en express, ne coûte que 1 000 ¥.",
          {"type": "table", "caption": "Coût pour un adulte sur une journée en yens", "headings": ["Trajets", "À l’unité", "Option et économie"], "rows": [["Deux ordinaires", "460", "À l’unité, 640"], ["Un de chaque", "730", "À l’unité, 370"], ["Deux express", "1 000", "À l’unité, 100"], ["Deux express et un ordinaire", "1 230", "Pass, 130"], ["Un express et trois ordinaires", "1 190", "Pass, 90"]], "rowHeader": false},
          "Multipliez les trajets express par 500 ¥ et les ordinaires en zone à tarif unique par 230 ¥. Comparez la somme à 1 100 ¥. Hors réductions, avantages, lignes exclues et tarifs du métro.",
          "## Questions fréquentes",
          "### Suica et ICOCA sont-elles acceptées ?",
          "Oui. Validez à la montée dans l’express et à la descente du 206 sur ce tronçon. Vérifiez votre solde.",
          "### Faut-il marcher pour rejoindre le temple ?",
          "Oui. Le [guide du temple](https://www.kiyomizudera.or.jp/access/) indique environ 10 minutes depuis Gojozaka. Cela dépend du chemin et de l’arrêt. Laissez les gros bagages à la gare ou à l’hôtel pour faciliter la montée.",
          "### Si je ne trouve pas le quai ?",
          "Adressez-vous au [guichet municipal des bus et du métro](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/support/information_counter.html) dans le centre d’information des bus face à la porte centrale de JR Kyoto. Ouvert tous les jours de 07:30 à 19:30.",
          "## Phrases japonaises à montrer avant de monter",
          "「このバスは、清水寺に行く五条坂に停まりますか？」 Ce bus s’arrête-t-il à Gojozaka pour Kiyomizu-dera ?",
          "「京都駅に戻りたいです。観光特急の五条坂B乗り場はどこですか？」 Je veux retourner à la gare de Kyoto. Où se trouve l’arrêt express Gojozaka B ?",
          "À la descente, notez « Express vers la gare de Kyoto à Gojozaka B » sur votre téléphone. Vous pourrez indiquer votre destination même en redescendant par un autre chemin.",
          "## Sources",
          "Vérifié le 20 décembre 2026",
          {"type": "list", "items": ["[Express et horaires municipaux](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express)", "[Guide des bus](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/howtoride_bus.html)", "[Plan des quais](https://www2.city.kyoto.lg.jp/kotsu/webguide/en/bus/busstop_bunsetu.html)", "[Horaires des fêtes](https://www.city.kyoto.lg.jp/kotsu/page/0000359731.html)", "[Gare de Kyoto](https://www2.city.kyoto.lg.jp/kotsu/busdia/hyperdia/menu061)", "[Parcours pédestre de l’office de tourisme](https://kyoto.travel/en/travel-inspiration/taking-the-limited-express-bus-from-kyoto-station-to-kiyomizudera-temple/)", "[Pass journée](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/ticket/regular_1day_card_comm.html)", "[Accès au temple](https://www.kiyomizudera.or.jp/access/)", "[Guichets](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/support/information_counter.html)"]},
        ],
      },
      "zh-tw": {
        title: "京都車站到清水寺怎麼搭公車？EX100、EX101、206 乘車處與五條坂回程",
        description: "觀光特急行駛日可從 D1 搭 EX100、EX101，平常也可從 D2 搭經東山通的市巴士 206。在五條坂下車，再沿坡道走到寺院境內。",
        standfirst: "觀光特急行駛日可從 D1 搭 EX100、EX101，平常也可從 D2 搭經東山通的市巴士 206。在五條坂下車，再沿坡道走到寺院境內。",
        keywords: "京都車站搭公車到清水寺 Kyoto Kiyomizudera Kiyomizu-dera Gojozaka EX100 EX101 206 五条坂",
        img: "/images/kyoto-station-to-kiyomizudera-bus-zh-tw-0.svg",
        alt: "京都寺塔與市巴士",
        editorial: {"author": "KAMEHAME JAPAN編輯部", "note": "", "imageCaption": "編輯部示意圖"},
        body: [
          "從京都車站中央口往看得到京都塔的公車總站走。先決定要搭停站少的觀光特急，還是單程票價較低的一般市巴士。",
          "## 京都車站 D1、D2 的上車門與付款方式不同",
          {"type": "table", "caption": "京都車站前往五條坂的三條路線", "headings": ["路線", "乘車處", "成人單程", "上車與付款", "下車"], "rows": [["EX100", "D1", "500日圓", "前門上車先付費", "五條坂C，後門下"], ["EX101", "D1", "500日圓", "前門上車先付費", "五條坂B，後門下"], ["206 經東山通", "D2", "230日圓", "後門上車下車付費", "五條坂，前門下"]], "rowHeader": false},
          "2026年12月20日依京都市交通局的[觀光特急路線](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express)、[搭車方式](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/howtoride_bus.html)及[乘車處指南](https://www2.city.kyoto.lg.jp/kotsu/webguide/en/bus/busstop_bunsetu.html)整理。適用現金或交通IC卡支付一般票價，臨時變動以現場公告為準。",
          {"type": "photos", "photos": [{"src": "/images/kyoto-station-to-kiyomizudera-bus-zh-tw-1.svg", "href": "/images/kyoto-station-to-kiyomizudera-bus-zh-tw-1.svg", "alt": "京都車站前 → 五條坂 · D1 EX100、EX101 前門上、先付費 · D2 206 經東山通 後門上、下車付費", "label": "京都車站前 → 五條坂 · D1 EX100、EX101 前門上、先付費 · D2 206 經東山通 後門上、下車付費"}]},
          "搭206時請找「東山通」「三十三間堂・清水寺・祇園」方向。相同號碼若排到反向的隊伍，會繞一大圈。",
          "## 2026年底至2027年初的觀光特急行駛日",
          "平常以週末和國定假日為主。依京都市交通局的[年末年初班表](https://www.city.kyoto.lg.jp/kotsu/page/0000359731.html)，2026年12月29日（週二）至2027年1月3日（週日），EX100與EX101連續行駛6天。",
          "市巴士這段期間採假日班表。地下鐵晚一天，12月30日起採週末假日班表。跨年夜市巴士與地下鐵都沒有通宵行駛或延後末班車。",
          "想早點到清水寺，先查[京都車站前時刻表](https://www2.city.kyoto.lg.jp/kotsu/busdia/hyperdia/menu061)。查詢時EX101首班為9:04，EX100為9:12。想更早出發請查206。",
          "## 要等EX100還是EX101？",
          "兩者都停五條坂。只去清水寺，先到又搭得上的車就可以。若想跳過清水寺直達祇園，請搭EX100。",
          "依[京都市交通局時刻表](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express)，9:04的EX101在9:14抵達五條坂B。下一班9:12的EX100在9:24抵達五條坂C。站名相同，下車位置不同。",
          "從EX100的C站走向五條坂路口，上坡到有石碑的岔路右轉就是茶碗坂。依[京都市觀光協會步行指南](https://kyoto.travel/en/travel-inspiration/taking-the-limited-express-bus-from-kyoto-station-to-kiyomizudera-temple/)，這條路到寺院境內約12分鐘。",
          "9:12從京都車站前出發，車程12分鐘加步行12分鐘，約9:36抵達。未含從月台走到乘車處、候車、塞車及參拜排隊時間。",
          "## 回京都車站的觀光特急在五條坂B搭車",
          "若回程在原本下EX100的C站搭同一線，會往祇園。回程請到B站確認車頭寫著「京都駅」再上車。",
          {"type": "photos", "photos": [{"src": "/images/kyoto-station-to-kiyomizudera-bus-zh-tw-2.svg", "href": "/images/kyoto-station-to-kiyomizudera-bus-zh-tw-2.svg", "alt": "五條坂觀光特急站位 · 去程 EX100 → C ／ EX101 → B · 回程 兩線都從B往京都車站前", "label": "五條坂觀光特急站位 · 去程 EX100 → C ／ EX101 → B · 回程 兩線都從B往京都車站前"}]},
          "參拜後若走到清水道，往京都車站的EX100也停這裡。例如有班車12:18離開清水道、12:20離開五條坂B、12:30抵達京都車站前。人在清水道就不用折返五條坂。",
          "## 地下鐵・巴士一日券划算嗎？",
          "成人[地下鐵・巴士一日券](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/ticket/regular_1day_card_comm.html)1,100日圓，搭觀光特急不用加價。單純往返清水寺，就算兩程都搭特急也只要1,000日圓。",
          {"type": "table", "caption": "一名成人當日票價比較（日圓）", "headings": ["搭乘方式", "單次付費合計", "較省方式與差額"], "rows": [["一般來回", "460", "單次省640"], ["特急、一般各一次", "730", "單次省370"], ["特急來回", "1,000", "單次省100"], ["特急來回加一般一次", "1,230", "一日券省130"], ["特急一次加一般三次", "1,190", "一日券省90"]], "rowHeader": false},
          "特急每次500日圓、一般均一票價區每次230日圓，分別乘次數後相加，與1,100日圓比較。未計折扣、優惠、適用範圍外路線和地下鐵車資。",
          "## 常見問題",
          "### 可以用Suica或ICOCA嗎？",
          "可以。特急上車刷卡，本文的206路段下車刷卡，先確認餘額。",
          "### 下車還要走到清水寺嗎？",
          "要。[清水寺交通資訊](https://www.kiyomizudera.or.jp/access/)估計從五條坂步行約10分鐘，視路線及下車位置而異。大件行李寄在車站或住宿處，上坡較輕鬆。",
          "### 在京都車站找不到乘車處怎麼辦？",
          "到JR京都車站中央口前的巴士綜合服務處內找[市巴士・地下鐵服務台](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/support/information_counter.html)。全年每天7:30至19:30開放。",
          "## 上車前可出示的日文",
          "「このバスは、清水寺に行く五条坂に停まりますか？」 這班車有停去清水寺的五條坂嗎？",
          "「京都駅に戻りたいです。観光特急の五条坂B乗り場はどこですか？」 我想回京都車站，觀光特急五條坂B站在哪裡？",
          "去程下車時，把「往京都車站的觀光特急在五條坂B」存進手機。參拜後即使從另一條路下山，也方便說明目的地。",
          "## 資料來源",
          "2026年12月20日確認",
          {"type": "list", "items": ["[京都市交通局觀光特急及班表](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/limited_express)", "[市巴士搭法](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/bus/howtoride_bus.html)", "[乘車處](https://www2.city.kyoto.lg.jp/kotsu/webguide/en/bus/busstop_bunsetu.html)", "[年末年初班表](https://www.city.kyoto.lg.jp/kotsu/page/0000359731.html)", "[京都車站前](https://www2.city.kyoto.lg.jp/kotsu/busdia/hyperdia/menu061)", "[京都市觀光協會步行路線](https://kyoto.travel/en/travel-inspiration/taking-the-limited-express-bus-from-kyoto-station-to-kiyomizudera-temple/)", "[地下鐵・巴士一日券](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/ticket/regular_1day_card_comm.html)", "[清水寺交通](https://www.kiyomizudera.or.jp/access/)", "[服務台](https://www2.city.kyoto.lg.jp/kotsu/webguide/ja/support/information_counter.html)"]},
        ],
      },
    },
  },
  {
    slug: "tokyo-golf-bus-shinjuku-oimachi",
    date: "2026-12-20",
    updated: "2026-12-20",
    minutes: 7,
    experiences: [],
    img: "/images/tokyo-golf-bus-shinjuku-oimachi-ja-0.svg",
    alt: "ゴルフ場と朝のバスのイメージ",
    relatedArticles: ["golf-transport-from-tokyo", "golf-day-trip-tokyo-cost", "first-golf-round-in-japan"],
    copy: {
      ja: {
        title: "東京発のゴルフバスは新宿と大井町、どちらが便利？早朝の集合とホテル出発時刻の決め方",
        description: "新宿発と大井町発の両方がある日は、ホテルを遅く出ても集合に間に合う方を選べます。まず希望日の出発地を確認し、予約案内の集合時刻からホテルの玄関を出る時刻を逆算しましょう。",
        standfirst: "新宿発と大井町発の両方がある日は、ホテルを遅く出ても集合に間に合う方を選べます。まず希望日の出発地を確認し、予約案内の集合時刻からホテルの玄関を出る時刻を逆算しましょう。",
        keywords: "ゴルフバスは新宿発？大井町発？ Tokyo golf bus Oimachi Ōimachi Shinjuku 大井町 新宿",
        img: "/images/tokyo-golf-bus-shinjuku-oimachi-ja-0.svg",
        alt: "ゴルフ場と朝のバスのイメージ",
        editorial: {"author": "KAMEHAME JAPAN編集部", "note": "", "imageCaption": "編集部作成・イメージ図"},
        body: [
          "「朝7時発なら、6時50分に新宿駅に着けば間に合うだろう」。東京で初めてゴルフバスを利用するときに、見落としやすいのが駅に着いてからの時間です。",
          "バスが待つのは駅のホームでも、ホテルの玄関でもありません。ゴルフバッグを引いて改札を抜け、指定された地上の集合場所まで歩きます。出発前に確かめたいのは、そこに何時に着けるかです。",
          "## 新宿発と大井町発を選べる日はどれくらい？",
          "[KAMEHAME JAPANの東京発ゴルフバス日程](/ja/golf-bus/)で、2026年12月22日から28日までの7日間を調べました。同じ日・同じゴルフ場を1通りと数えると、14通りのうち新宿と大井町の両方に掲載があったのは4通り。残り10通りは新宿発だけでした。",
          {"type": "table", "caption": "東京発の乗合ゴルフバス、日程とコースの重複を整理した内訳", "headings": ["日付", "新宿発", "大井町発", "両方に掲載されたコース"], "rows": [["12/22（火）", "2件", "1件", "長南"], ["12/23（水）", "2件", "1件", "ワイルドダック"], ["12/24（木）", "2件", "1件", "霞台"], ["12/25（金）", "2件", "0件", "なし"], ["12/26（土）", "2件", "1件", "ノースショア"], ["12/27（日）", "2件", "0件", "なし"], ["12/28（月）", "2件", "0件", "なし"], ["合計", "14件", "4件", "4件"]], "rowHeader": false},
          "※2026年12月20日7時05分更新の日本語版を同日確認。出発地別の掲載18件から同日・同コースの重複4件を引いて集計しました。完売を含みます。バスの実車台数、現在の空席数、年間の運行比率を表すものではありません。",
          {"type": "link", "text": "", "label": "希望日の出発地・料金・空席を確認する", "href": "/ja/golf-bus/"},
          "たとえば12月22日の長南カントリークラブは、新宿発が7時15分、大井町発が7時30分。一方、12月24日の霞台カントリークラブは、どちらも7時発でした。大井町を選べば毎回遅く出られるわけではありません。",
          {"type": "photos", "photos": [{"src": "/images/tokyo-golf-bus-shinjuku-oimachi-ja-1.svg", "href": "/images/tokyo-golf-bus-shinjuku-oimachi-ja-1.svg", "alt": "12月22〜28日  同日・同コースをまとめた14通り。新宿のみ   10通り。新宿・大井町の両方   4通り", "label": "12月22〜28日  同日・同コースをまとめた14通り。新宿のみ   10通り。新宿・大井町の両方   4通り"}]},
          "## 新宿は東南口、大井町は中央口からの道を確認",
          "[新宿の集合場所](https://www.golfpaq.net/shinjyuku.html)は明治通り沿いです。運行会社の案内では、JR新宿駅の東南口から徒歩約3分、新宿三丁目駅のE7出口を出てすぐです。バスタ新宿からも徒歩約3分ですが、バスタ新宿の乗り場に並ぶと集合場所を間違えます。",
          "[大井町の集合場所](https://www.golfpaq.net/ooimachi.html)はJR大井町駅の中央口から徒歩約2分。帰りは駅の東口で解散する場合があります。朝の集合場所を探すときは、予約案内の地図を開いてください。",
          "いずれも出口からの目安です。ホームから改札までの移動や、エレベーターを待つ時間は別に考えましょう。前夜に地図へ保存するなら、駅名と集合地点の両方を登録しておくと安心です。",
          "## ホテルを何時に出る？ 7時発の便で逆算",
          "出発時刻と集合時刻が別々に書かれていたら、早い方の集合時刻を使います。運行会社はバスが集合の約10分前、出発の約20分前に到着する予定と案内しています。これは車両の到着目安です。参加者は必ず予約案内に従ってください。",
          "たとえば、予約案内に「6時50分集合、7時出発」とある場合を考えます。今回は集合の10分前に現地に着く計画を立てます。",
          {"type": "table", "caption": "ホテルから指定の集合場所までの移動時間別試算", "headings": ["移動時間", "ホテルを出る時刻", "現地到着の目標"], "rows": [["徒歩で10分", "6:30", "6:40"], ["電車と徒歩で30分", "6:10", "6:40"], ["乗り換えを含め50分", "5:50", "6:40"]], "rowHeader": false},
          "※編集部の試算です。ホテル出発時刻は、指定集合時刻から余裕10分と玄関から集合地点までの所要時間を引いた値です。実際の列車時刻や特定の宿泊施設からの所要時間を示すものではありません。",
          {"type": "photos", "photos": [{"src": "/images/tokyo-golf-bus-shinjuku-oimachi-ja-2.svg", "href": "/images/tokyo-golf-bus-shinjuku-oimachi-ja-2.svg", "alt": "7時発・6時50分集合の場合の例。6:10　ホテル出発 → 30分移動。6:40　現地着 → 10分余裕 → 6:50 集合", "label": "7時発・6時50分集合の場合の例。6:10　ホテル出発 → 30分移動。6:40　現地着 → 10分余裕 → 6:50 集合"}]},
          "乗換案内では「6時40分に駅着」と入力する前に、駅からの徒歩時間を引きます。たとえば、ホームから集合地点まで10分かかるなら、探すのは6時30分までに到着する電車です。休日ダイヤでその電車がなければ、別の出発地や日程も見てみましょう。",
          "## 乗合バスの参加者は、移動やコースをどう感じた？",
          "新宿から栃木県の太平洋クラブ益子PGAコースへ向かったNeilさんは、日本でのゴルフのマナーや米国とのプレーの違いを教えてもらい、長い一日でも移動中に休憩を取れたと振り返っています。",
          {"type": "example", "quote": true, "lines": ["「前夜に雨が降ったにもかかわらず、コースのコンディションは素晴らしかったです。」", "Neilさん｜2026年11月・新宿発着（英語からの翻訳）"]},
          "Mitchさん（2026年11月）はスタッフとのやり取りと体験全体を、Lisaさん（2026年12月）は問い合わせへの返信の早さと手配の確かさを評価しています。",
          "出典は[乗合バスゴルフツアーの予約確認済み口コミ3件](/ja/golf-bus/)。引用部分以外は編集部による要約です。コースの状態は当日の天候や場所によって変わります。",
          "## 明日は雨予報。集合場所に行く？ 日程を変える？",
          "この乗合バスツアーは原則として雨天決行です。前夜は東京のホテル周辺とゴルフ場のある地域の予報をそれぞれ確認し、予約先から運行変更の連絡が来ていないか確かめましょう。",
          {"type": "list", "items": ["予定どおり参加する場合　レインウェア、替えの靴下、タオルを用意します。集合場所までの移動に雨であと10分かかりそうなら、先ほどの6時10分出発の例では、6時にホテルを出ます。", "雨を避けて別の日にしたい場合　運行会社の規定では日程変更も一度キャンセル扱いです。変更先の空席と、元の予約にかかる取消料を確認してから決めましょう。", "ゴルフ場がクローズした場合　ツアー代金が返金対象です。返金時の銀行・カード手数料は差し引かれます。別途手配した配送費など、ツアー代金以外の費用は対象外です。"]},
          "たとえば、旅行中の金曜日にプレーする予定なら、火曜日と水曜日で取消料が変わります。",
          {"type": "table", "caption": "金曜出発の乗合バスを自分で取り消す場合の試算", "headings": ["取消受付日", "公開規定", "1人分の取消料の例"], "rows": [["前週の金曜まで", "7日前まで無料", "0円"], ["前週の土曜〜今週の火曜", "6〜3日前は1人2,000円", "2,000円"], ["水曜・木曜", "前々日・前日は50％", "15,200円"], ["金曜当日・不参加", "100％", "30,400円"]], "rowHeader": false},
          "※2026年12月20日確認。取消料の対象額を仮に1人30,400円とし、運行会社の定額または料率を適用した例です。返金手数料は含みません。団体ツアーなどは条件が異なります。実際の予約には、支払い前に販売会社から届く規定が適用されます。",
          "[GOLFPAQの取消窓口](https://www.golfpaq.net/cancel.html)は電話のみで、通常は毎日12時〜20時（日本時間）です。年末年始は受付日・時間が限られます。当日朝の取消専用窓口は6時〜7時です。予約案内に指定された連絡先を使い、前夜にメールを送っただけで手続きが済んだと思い込まないようにしましょう。",
          {"type": "link", "text": "", "label": "別の日の出発地・空席と雨天時の条件を確認する", "href": "/ja/golf-bus/"},
          "## 夜の食事は何時から予約できる？",
          "[ツアーの行程例](/ja/golf-bus/)では、18ホールを回って東京へ戻る目安が17時30分〜19時30分です。コースや交通状況で前後します。",
          "19時30分に解散し、そこから店まで30分かかるなら、到着は20時です。20時ちょうどの予約では、バスの遅れや荷物をホテルに置く時間を吸収できません。時間変更が難しい食事や帰国便がある場合は、ゴルフを別の日にすると予定を組みやすくなります。",
          "## よくある質問",
          "### ホテルに迎えに来てもらえますか？",
          "乗合バスは指定場所に集合します。ホテル送迎が必要な場合は、[カスタムゴルフ手配](/ja/golf-tours/)で宿泊エリアと希望日を伝えてください。",
          "### 一人でも申し込めますか？ 英語の案内はありますか？",
          "一人でも問い合わせできます。18ホールを回れるラウンド経験者向けで、他の参加者と同じ組になる場合があります。当日の添乗員は日本語対応です。予約確定後に集合場所や当日の流れを記した英語の案内が届きます。",
          "### 問い合わせを送れば席は確保されますか？",
          "無料の問い合わせだけでは確定しません。提携旅行会社から届く購入案内を確認し、購入手続きと確定連絡まで済ませてください。",
          "## 朝の移動に迷ったら、ホテルの最寄り駅を伝える",
          "日程を決める前なら、「宿泊は品川駅近く」「クラブ持参」「夕食は新宿で20時半」のように、朝と夜の予定を一緒に書くと、出発地を絞り込みやすくなります。",
          {"type": "link", "text": "", "label": "東京発のゴルフバスを日付と人数で探す", "href": "/ja/golf-bus/"},
          "## 出典",
          "2026年12月20日確認",
          {"type": "list", "items": ["[KAMEHAME JAPAN｜東京発の乗合ゴルフバス](/ja/golf-bus/)", "[GOLFPAQ｜新宿・新宿三丁目](https://www.golfpaq.net/shinjyuku.html)", "[GOLFPAQ｜大井町](https://www.golfpaq.net/ooimachi.html)", "[KAMEHAME JAPAN｜カスタムゴルフ手配](/ja/golf-tours/)", "[GOLFPAQ｜キャンセル規程・受付時間](https://www.golfpaq.net/cancel.html)"]},
        ],
      },
      en: {
        title: "Tokyo Golf Bus: Shinjuku or Oimachi? Pickup Points and When to Leave Your Hotel",
        description: "If both departures run on your date, choose the one that lets you leave your hotel later and still make check-in. Check departure points first, then work backwards from the meeting time in your confirmation.",
        standfirst: "If both departures run on your date, choose the one that lets you leave your hotel later and still make check-in. Check departure points first, then work backwards from the meeting time in your confirmation.",
        keywords: "Golf bus: Shinjuku or Oimachi? Tokyo golf bus Oimachi Ōimachi Shinjuku 大井町 新宿",
        img: "/images/tokyo-golf-bus-shinjuku-oimachi-en-0.svg",
        alt: "Morning bus and golf course",
        editorial: {"author": "KAMEHAME JAPAN Editorial Team", "note": "", "imageCaption": "Editorial illustration"},
        body: [
          "“For a 07:00 bus, getting to Shinjuku Station at 06:50 should be fine.” First-time riders often overlook the minutes after the train arrives.",
          "The bus waits away from the platform and hotel door. You’ll wheel your golf bag through the gates and walk to the designated street meeting point. What time can you actually get there?",
          "## How often can you choose between Shinjuku and Oimachi?",
          "We checked [KAMEHAME JAPAN’s Tokyo golf bus schedule](/en/golf-bus/) for 22–28 December 2026. Of 14 distinct date and course combinations, four appeared at both stops and ten only at Shinjuku.",
          {"type": "table", "caption": "Tokyo golf bus listings by departure and overlapping course", "headings": ["Date", "Shinjuku", "Oimachi", "Both"], "rows": [["Tue 22 Dec", "2", "1", "Chonan"], ["Wed 23 Dec", "2", "1", "Wild Duck"], ["Thu 24 Dec", "2", "1", "Kasumidai"], ["Fri 25 Dec", "2", "0", "None"], ["Sat 26 Dec", "2", "1", "North Shore"], ["Sun 27 Dec", "2", "0", "None"], ["Mon 28 Dec", "2", "0", "None"], ["Total", "14", "4", "4"]], "rowHeader": false},
          "Checked 20 December 2026 using the Japanese schedule updated at 07:05. We subtracted four same-day course duplicates from 18 listings including sold-out tours. These counts do not measure vehicles, current seats or annual frequency.",
          {"type": "link", "text": "", "label": "Check departures, prices and seats for your date", "href": "/en/golf-bus/"},
          "Chonan Country Club on 22 December left Shinjuku at 07:15 on the schedule and Oimachi at 07:30. For Kasumidai Country Club on 24 December both showed 07:00. Oimachi isn’t always later.",
          {"type": "photos", "photos": [{"src": "/images/tokyo-golf-bus-shinjuku-oimachi-en-1.svg", "href": "/images/tokyo-golf-bus-shinjuku-oimachi-en-1.svg", "alt": "22–28 Dec · 14 date/course pairs · Shinjuku only · 10 · Both Shinjuku and Oimachi · 4", "label": "22–28 Dec · 14 date/course pairs · Shinjuku only · 10 · Both Shinjuku and Oimachi · 4"}]},
          "## Shinjuku Southeast Exit or Oimachi Central Exit",
          "[Shinjuku pickup](https://www.golfpaq.net/shinjyuku.html) is on Meiji-dori. The operator estimates three minutes from JR Shinjuku’s Southeast Exit or just outside Shinjuku-sanchome E7. Busta Shinjuku is also three minutes away. Don’t queue in that terminal.",
          "[Oimachi pickup](https://www.golfpaq.net/ooimachi.html) is about two minutes from JR Oimachi’s Central Exit. You might return to the East Exit. Open the map in your confirmation for the morning stop.",
          "Times start at the exits. Allow extra for platforms, gates and lifts. Save both the station and meeting point on your map the night before.",
          "## When should you leave for a 07:00 bus?",
          "Use the earlier meeting time if both times appear. The operator expects the bus about ten minutes before meeting, twenty before departure. This is vehicle timing. Follow your confirmation.",
          "Suppose your instructions say meet at 06:50 for 07:00. Plan to arrive ten minutes before meeting.",
          {"type": "table", "caption": "Hotel door to meeting point", "headings": ["Travel", "Leave hotel", "Target arrival"], "rows": [["10 min walk", "6:30", "6:40"], ["30 min train and walk", "6:10", "6:40"], ["50 min with transfer", "5:50", "6:40"]], "rowHeader": false},
          "Our estimate subtracts ten spare minutes and door-to-stop travel from meeting time. These are illustrative, independent of actual trains or hotels.",
          {"type": "photos", "photos": [{"src": "/images/tokyo-golf-bus-shinjuku-oimachi-en-2.svg", "href": "/images/tokyo-golf-bus-shinjuku-oimachi-en-2.svg", "alt": "07:00 bus · meet 06:50 · 06:10 hotel → 30 min travel · 06:40 arrival → 10 min → 06:50 meet", "label": "07:00 bus · meet 06:50 · 06:10 hotel → 30 min travel · 06:40 arrival → 10 min → 06:50 meet"}]},
          "Before entering 06:40 as your station arrival, subtract the walk. If platform to pickup takes ten minutes, find a train arriving by 06:30. If holiday timetables rule that out, try another stop or date.",
          "## What did guests think of the ride and course?",
          "Neil travelled from Shinjuku to Taiheiyo Club Mashiko PGA Course in Tochigi. He learned about Japanese etiquette and differences from US play and had breaks on the journey despite the long day.",
          {"type": "example", "quote": true, "lines": ["“The course was in excellent condition even though it rained the night before.”", "Neil · November 2026 · Shinjuku round trip, original English"]},
          "Mitch (November 2026) praised communication and the experience overall. Lisa (December 2026) highlighted quick replies and organised arrangements.",
          "Source: [three verified shared bus reviews](/en/golf-bus/). Our editors summarised all but the quotation. Course conditions vary with local weather and location.",
          "## Rain tomorrow: go to the stop or change dates?",
          "This shared tour normally runs in rain. Check forecasts near your Tokyo hotel and at the course the night before, plus any service messages from your booking contact.",
          {"type": "list", "items": ["Going ahead? Pack waterproofs, spare socks and a towel. If rain adds ten minutes to your transfer, leave at 06:00 instead of 06:10 in our example.", "Switching dates counts as cancellation under operator rules. Check replacement seats and the original cancellation fee first.", "Course closed? The tour fee is refundable less bank or card fees. Separate costs such as bag delivery are excluded."]},
          "For a Friday round, the cancellation charge changes between Tuesday and Wednesday.",
          {"type": "table", "caption": "Cancelling a Friday shared tour yourself", "headings": ["Request received", "Published terms", "Example per person"], "rows": [["By previous Friday", "7+ days, free", "¥0"], ["Previous Saturday to Tuesday", "6–3 days, ¥2,000 each", "¥2,000"], ["Wednesday or Thursday", "2–1 days, 50%", "¥15,200"], ["Friday or no-show", "100%", "¥30,400"]], "rowHeader": false},
          "Checked 20 December 2026. We applied the operator’s fixed charge or percentage to a hypothetical ¥30,400 per person. Refund fees excluded. Groups and other tours can differ. The seller’s terms sent before payment govern your booking.",
          "[GOLFPAQ cancellations](https://www.golfpaq.net/cancel.html) are by phone only, normally daily 12:00–20:00 Japan time. Days and hours are limited over New Year. Same-day morning cancellations have a dedicated line 06:00–07:00. Use your booking instructions. Email alone the previous evening won’t complete cancellation.",
          {"type": "link", "text": "", "label": "Check other departures, seats and rain terms", "href": "/en/golf-bus/"},
          "## When can you book dinner?",
          "The [sample itinerary](/en/golf-bus/) puts you back in Tokyo around 17:30–19:30 after 18 holes, depending on course and traffic.",
          "A 19:30 drop-off plus 30 minutes to dinner gets you there at 20:00. A 20:00 table leaves no time for delays or dropping bags at the hotel. Pick another golf day for fixed dinners or flights home.",
          "## Frequently asked questions",
          "### Is hotel pickup available?",
          "Shared buses use fixed meeting points. For hotel pickup tell [custom golf arrangements](/en/golf-tours/) your area and date.",
          "### Can I join alone? Is English available?",
          "Solo enquiries welcome. You need experience playing 18 holes and may join others. The escort speaks Japanese. After confirmation you receive an English guide to the meeting point and day.",
          "### Does an enquiry reserve a seat?",
          "A free enquiry alone does not. Follow the partner travel agency’s purchase instructions and wait for confirmation after purchase.",
          "## Unsure about the morning? Share your nearest station",
          "Before choosing a date, mention plans like “near Shinagawa Station”, “bringing clubs” and “dinner in Shinjuku at 20:30” together to narrow down the stops.",
          {"type": "link", "text": "", "label": "Find Tokyo golf buses by date and party size", "href": "/en/golf-bus/"},
          "## Sources",
          "Checked 20 December 2026",
          {"type": "list", "items": ["[Tokyo shared golf buses](/en/golf-bus/)", "[Shinjuku and Shinjuku-sanchome](https://www.golfpaq.net/shinjyuku.html)", "[Oimachi](https://www.golfpaq.net/ooimachi.html)", "[Custom golf](/en/golf-tours/)", "[Cancellation terms and hours](https://www.golfpaq.net/cancel.html)"]},
        ],
      },
      es: {
        title: "Autobús de golf desde Tokio: ¿Shinjuku u Oimachi? Dónde quedar y cuándo salir del hotel",
        description: "Si hay dos puntos de salida para tu fecha, elige el que te permita salir más tarde del hotel y llegar a tiempo. Confirma las opciones y calcula hacia atrás desde la hora de encuentro de tu reserva.",
        standfirst: "Si hay dos puntos de salida para tu fecha, elige el que te permita salir más tarde del hotel y llegar a tiempo. Confirma las opciones y calcula hacia atrás desde la hora de encuentro de tu reserva.",
        keywords: "Golf: ¿Shinjuku u Oimachi? Tokyo golf bus Oimachi Ōimachi Shinjuku 大井町 新宿",
        img: "/images/tokyo-golf-bus-shinjuku-oimachi-es-0.svg",
        alt: "Autobús matinal y campo de golf",
        editorial: {"author": "Redacción de KAMEHAME JAPAN", "note": "", "imageCaption": "Ilustración de la redacción"},
        body: [
          "«Si sale a las 07:00, bastará con llegar a la estación de Shinjuku a las 06:50». La primera vez es fácil olvidar los minutos después de bajar del tren.",
          "El autobús espera en un punto concreto en la calle. Desde el hotel tendrás que llegar, cruzar los tornos con la bolsa de golf y caminar desde el andén. Calcula cuándo estarás allí.",
          "## ¿Con qué frecuencia se puede elegir?",
          "Revisamos el [calendario de golf de KAMEHAME JAPAN](/es/golf-bus/) del 22 al 28 de diciembre de 2026. De 14 combinaciones únicas de fecha y campo, cuatro figuraban en ambas salidas y diez solo en Shinjuku.",
          {"type": "table", "caption": "Salidas compartidas desde Tokio y campos coincidentes", "headings": ["Fecha", "Shinjuku", "Oimachi", "Ambos"], "rows": [["Mar 22 dic", "2", "1", "Chonan"], ["Mié 23 dic", "2", "1", "Wild Duck"], ["Jue 24 dic", "2", "1", "Kasumidai"], ["Vie 25 dic", "2", "0", "Ninguno"], ["Sáb 26 dic", "2", "1", "North Shore"], ["Dom 27 dic", "2", "0", "Ninguno"], ["Lun 28 dic", "2", "0", "Ninguno"], ["Total", "14", "4", "4"]], "rowHeader": false},
          "Comprobado el 20 de diciembre de 2026 en la versión japonesa de las 07:05. Restamos cuatro coincidencias de campo y fecha a 18 ofertas, incluidas las agotadas. No mide vehículos, plazas actuales ni frecuencia anual.",
          {"type": "link", "text": "", "label": "Ver salidas, tarifas y plazas para tu fecha", "href": "/es/golf-bus/"},
          "Para Chonan Country Club el 22 de diciembre figuraban las 07:15 en Shinjuku y las 07:30 en Oimachi. Para Kasumidai Country Club el 24, ambos a las 07:00. Oimachi no siempre sale más tarde.",
          {"type": "photos", "photos": [{"src": "/images/tokyo-golf-bus-shinjuku-oimachi-es-1.svg", "href": "/images/tokyo-golf-bus-shinjuku-oimachi-es-1.svg", "alt": "22–28 dic · 14 pares de fecha y campo · Solo Shinjuku · 10 · Shinjuku y Oimachi · 4", "label": "22–28 dic · 14 pares de fecha y campo · Solo Shinjuku · 10 · Shinjuku y Oimachi · 4"}]},
          "## Salida sudeste de Shinjuku o central de Oimachi",
          "El [punto de Shinjuku](https://www.golfpaq.net/shinjyuku.html) está en Meiji-dori. Según el operador, a unos tres minutos de la salida sudeste de JR Shinjuku o justo al salir por E7 de Shinjuku-sanchome. Busta Shinjuku queda también a tres minutos. No hagas cola en esa terminal.",
          "El [punto de Oimachi](https://www.golfpaq.net/ooimachi.html) queda a unos dos minutos a pie de la salida central de JR Oimachi. La vuelta puede terminar en la salida este. Para la mañana abre el mapa de la reserva.",
          "Los tiempos parten de las salidas. Añade el tramo desde el andén hasta los tornos y la espera del ascensor. Guarda la estación y el punto en el mapa la noche anterior.",
          "## ¿A qué hora salir del hotel para el autobús de las 07:00?",
          "Usa la hora de encuentro, anterior a la salida. El operador prevé que el vehículo llegue unos diez minutos antes del encuentro y veinte antes de salir. Es la previsión para el vehículo. Sigue tu confirmación.",
          "Supongamos que la cita es a las 06:50 y la salida a las 07:00. Prevemos llegar diez minutos antes de la cita.",
          {"type": "table", "caption": "De la puerta del hotel al encuentro", "headings": ["Trayecto", "Salir", "Llegar"], "rows": [["10 min a pie", "6:30", "6:40"], ["30 min en tren y a pie", "6:10", "6:40"], ["50 min con transbordo", "5:50", "6:40"]], "rowHeader": false},
          "Estimación editorial. Restamos a la cita diez minutos de margen y el trayecto puerta a punto. No corresponde a trenes ni hoteles concretos.",
          {"type": "photos", "photos": [{"src": "/images/tokyo-golf-bus-shinjuku-oimachi-es-2.svg", "href": "/images/tokyo-golf-bus-shinjuku-oimachi-es-2.svg", "alt": "Salida 07:00 · cita 06:50 · 06:10 hotel → 30 min en camino · 06:40 llegada → 10 min → cita 06:50", "label": "Salida 07:00 · cita 06:50 · 06:10 hotel → 30 min en camino · 06:40 llegada → 10 min → cita 06:50"}]},
          "Antes de buscar una llegada a la estación a las 06:40, descuenta la caminata. Si tardas diez minutos desde el andén, busca un tren que llegue a las 06:30 como máximo. Si el horario festivo lo impide, prueba otra salida o fecha.",
          "## ¿Qué opinan los viajeros del trayecto y del campo?",
          "Neil viajó desde Shinjuku al Taiheiyo Club Mashiko PGA Course, en Tochigi. Aprendió sobre etiqueta japonesa y diferencias con el juego en EE. UU. y disfrutó de pausas durante el largo día.",
          {"type": "example", "quote": true, "lines": ["«El campo estaba en excelentes condiciones a pesar de la lluvia de la noche anterior».", "Neil · noviembre de 2026 · ida y vuelta desde Shinjuku, traducido del inglés"]},
          "Mitch (noviembre de 2026) valoró la comunicación y la experiencia en conjunto. Lisa (diciembre de 2026) destacó la respuesta rápida y la organización.",
          "Fuente: [tres reseñas de reservas verificadas](/es/golf-bus/). Salvo la cita, son resúmenes de la redacción. El estado del campo varía según el tiempo y el lugar.",
          "## Mañana dan lluvia, ¿voy al punto o cambio de día?",
          "El viaje compartido normalmente sigue adelante con lluvia. La víspera revisa la previsión del hotel en Tokio y del campo, además de posibles avisos de cambios de la agencia.",
          {"type": "list", "items": ["Si vas, lleva ropa impermeable, calcetines de recambio y toalla. Si tardas diez minutos más por la lluvia, sal a las 06:00 en lugar de las 06:10 del ejemplo.", "Cambiar de día cuenta como cancelación según el operador. Comprueba plazas alternativas y gastos de la reserva original antes de decidir.", "Si cierra el campo se reembolsa el importe del tour descontando gastos bancarios o de tarjeta. Otros costes como el envío contratado aparte quedan excluidos."]},
          "Si juegas el viernes, el coste de cancelar cambia del martes al miércoles.",
          {"type": "table", "caption": "Ejemplo al cancelar por iniciativa propia una salida del viernes", "headings": ["Recepción", "Condiciones publicadas", "Coste por persona"], "rows": [["Hasta el viernes anterior", "7 días o más, gratis", "0 ¥"], ["Sábado anterior a martes", "6–3 días, 2.000 ¥ por persona", "2.000 ¥"], ["Miércoles o jueves", "2–1 días, 50 %", "15.200 ¥"], ["Viernes o ausencia", "100 %", "30.400 ¥"]], "rowHeader": false},
          "Verificado el 20 de diciembre de 2026. Aplicamos la cuota fija o el porcentaje del operador a una base hipotética de 30.400 ¥ por persona. Sin gastos de reembolso. Los grupos y otras modalidades pueden variar. Rigen las condiciones del vendedor enviadas antes del pago.",
          "[GOLFPAQ acepta cancelaciones](https://www.golfpaq.net/cancel.html) solo por teléfono, normalmente a diario de 12:00 a 20:00 en Japón. Hay restricciones de días y horas en Año Nuevo. La línea matinal para cancelar ese día funciona de 06:00 a 07:00. Usa el contacto de tu reserva. Un correo la víspera no basta.",
          {"type": "link", "text": "", "label": "Ver otras fechas, salidas, plazas y condiciones de lluvia", "href": "/es/golf-bus/"},
          "## ¿Para qué hora reservar la cena?",
          "El [itinerario de ejemplo](/es/golf-bus/) prevé volver a Tokio entre las 17:30 y las 19:30 tras 18 hoyos, según el campo y el tráfico.",
          "Si bajas a las 19:30 y tardas 30 minutos al restaurante, llegas a las 20:00. Una mesa a esa hora no deja margen para retrasos ni para dejar la bolsa en el hotel. Con cena fija o vuelo de regreso, considera otro día para jugar.",
          "## Preguntas frecuentes",
          "### ¿Me recogen en el hotel?",
          "Los autobuses compartidos usan puntos fijos. Para recogida en el hotel, indica zona y fecha al [servicio de golf a medida](/es/golf-tours/).",
          "### ¿Puedo ir solo? ¿Hay ayuda en inglés?",
          "Puedes consultar solo. Necesitas experiencia para completar 18 hoyos y podrías jugar con otros. El acompañante habla japonés. Tras la confirmación recibirás una guía en inglés del encuentro y del día.",
          "### ¿La consulta asegura plaza?",
          "La consulta gratuita no confirma la reserva. Sigue las instrucciones de compra de la agencia colaboradora y espera su confirmación tras la compra.",
          "## Si dudas sobre el trayecto, indica tu estación más cercana",
          "Antes de elegir fecha, combina datos como «cerca de Shinagawa», «llevo palos» y «cena en Shinjuku a las 20:30» para acotar las opciones.",
          {"type": "link", "text": "", "label": "Buscar autobuses de golf por fecha y número de jugadores", "href": "/es/golf-bus/"},
          "## Fuentes",
          "Verificado el 20 de diciembre de 2026",
          {"type": "list", "items": ["[Autobús compartido desde Tokio](/es/golf-bus/)", "[Shinjuku y Shinjuku-sanchome](https://www.golfpaq.net/shinjyuku.html)", "[Oimachi](https://www.golfpaq.net/ooimachi.html)", "[Golf a medida](/es/golf-tours/)", "[Cancelaciones y horario](https://www.golfpaq.net/cancel.html)"]},
        ],
      },
      fr: {
        title: "Bus de golf depuis Tokyo : Shinjuku ou Oimachi ? Rendez-vous et heure de départ de l’hôtel",
        description: "Si les deux départs existent à votre date, choisissez celui qui permet de quitter l’hôtel plus tard tout en arrivant à l’heure. Vérifiez les lieux puis remontez le temps depuis le rendez-vous indiqué dans la réservation.",
        standfirst: "Si les deux départs existent à votre date, choisissez celui qui permet de quitter l’hôtel plus tard tout en arrivant à l’heure. Vérifiez les lieux puis remontez le temps depuis le rendez-vous indiqué dans la réservation.",
        keywords: "Golf : Shinjuku ou Oimachi ? Tokyo golf bus Oimachi Ōimachi Shinjuku 大井町 新宿",
        img: "/images/tokyo-golf-bus-shinjuku-oimachi-fr-0.svg",
        alt: "Car du matin et parcours de golf",
        editorial: {"author": "Rédaction de KAMEHAME JAPAN", "note": "", "imageCaption": "Illustration de la rédaction"},
        body: [
          "« Pour un départ à 07:00, arriver à la gare de Shinjuku à 06:50 devrait suffire. » La première fois, on oublie souvent les minutes après la descente du train.",
          "Le car attend dans la rue au lieu indiqué. Depuis l’hôtel, il faudra rejoindre le quai, franchir les portillons avec le sac de golf et marcher jusqu’au rendez-vous. À quelle heure pouvez-vous vraiment y arriver ?",
          "## Quand peut-on choisir entre Shinjuku et Oimachi ?",
          "Nous avons étudié les [départs de golf de KAMEHAME JAPAN à Tokyo](/fr/golf-bus/) du 22 au 28 décembre 2026. Sur 14 couples date et parcours, quatre figuraient aux deux points et dix à Shinjuku seulement.",
          {"type": "table", "caption": "Cars partagés de Tokyo et parcours communs aux deux départs", "headings": ["Date", "Shinjuku", "Oimachi", "En commun"], "rows": [["Mar 22 déc.", "2", "1", "Chonan"], ["Mer 23 déc.", "2", "1", "Wild Duck"], ["Jeu 24 déc.", "2", "1", "Kasumidai"], ["Ven 25 déc.", "2", "0", "Aucun"], ["Sam 26 déc.", "2", "1", "North Shore"], ["Dim 27 déc.", "2", "0", "Aucun"], ["Lun 28 déc.", "2", "0", "Aucun"], ["Total", "14", "4", "4"]], "rowHeader": false},
          "Vérifié le 20 décembre 2026 sur la version japonaise actualisée à 07:05. Des 18 offres, départs complets inclus, nous avons déduit quatre doublons de date et parcours. Cela ne mesure ni les véhicules, ni les places actuelles, ni la fréquence annuelle.",
          {"type": "link", "text": "", "label": "Voir les départs, prix et places à votre date", "href": "/fr/golf-bus/"},
          "Le 22 décembre pour Chonan Country Club, les horaires indiquaient 07:15 à Shinjuku et 07:30 à Oimachi. Le 24 pour Kasumidai Country Club, les deux affichaient 07:00. Oimachi ne part pas toujours plus tard.",
          {"type": "photos", "photos": [{"src": "/images/tokyo-golf-bus-shinjuku-oimachi-fr-1.svg", "href": "/images/tokyo-golf-bus-shinjuku-oimachi-fr-1.svg", "alt": "22–28 déc. · 14 couples date et parcours · Shinjuku seul · 10 · Shinjuku et Oimachi · 4", "label": "22–28 déc. · 14 couples date et parcours · Shinjuku seul · 10 · Shinjuku et Oimachi · 4"}]},
          "## Sortie sud-est à Shinjuku et centrale à Oimachi",
          "Le [rendez-vous de Shinjuku](https://www.golfpaq.net/shinjyuku.html) est sur Meiji-dori. Selon l’opérateur, comptez trois minutes depuis la sortie sud-est de JR Shinjuku ou juste à la sortie E7 de Shinjuku-sanchome. Busta Shinjuku est aussi à trois minutes. Évitez la file de cette gare routière.",
          "Le [rendez-vous à Oimachi](https://www.golfpaq.net/ooimachi.html) est à environ deux minutes de la sortie centrale de JR Oimachi. Le retour peut se faire à la sortie est. Pour le matin, ouvrez le plan de réservation.",
          "Ces durées partent des sorties. Ajoutez la marche depuis le quai jusqu’aux portillons et l’attente de l’ascenseur. Enregistrez gare et rendez-vous sur la carte la veille.",
          "## Quand partir de l’hôtel pour le car de 07:00 ?",
          "Retenez le rendez-vous, plus tôt que le départ. L’opérateur prévoit l’arrivée du véhicule environ dix minutes avant le rendez-vous et vingt avant le départ. Pour votre présence, suivez la confirmation.",
          "Supposons un rendez-vous à 06:50 pour 07:00. Prévoyons dix minutes d’avance sur le rendez-vous.",
          {"type": "table", "caption": "De la porte de l’hôtel au rendez-vous", "headings": ["Trajet", "Départ", "Arrivée visée"], "rows": [["10 min à pied", "6:30", "6:40"], ["30 min train et marche", "6:10", "6:40"], ["50 min avec changement", "5:50", "6:40"]], "rowHeader": false},
          "Estimation de la rédaction. Retranchez dix minutes de marge et le trajet porte à point de l’heure du rendez-vous. Exemples sans hôtel ni train précis.",
          {"type": "photos", "photos": [{"src": "/images/tokyo-golf-bus-shinjuku-oimachi-fr-2.svg", "href": "/images/tokyo-golf-bus-shinjuku-oimachi-fr-2.svg", "alt": "Départ 07:00 · rendez-vous 06:50 · 06:10 hôtel → 30 min de trajet · 06:40 arrivée → 10 min → RDV 06:50", "label": "Départ 07:00 · rendez-vous 06:50 · 06:10 hôtel → 30 min de trajet · 06:40 arrivée → 10 min → RDV 06:50"}]},
          "Avant de saisir 06:40 comme arrivée en gare, déduisez la marche. Si le trajet depuis le quai prend dix minutes, cherchez un train arrivant au plus tard à 06:30. Si les horaires fériés l’empêchent, essayez un autre départ ou jour.",
          "## Que pensent les participants du trajet et du parcours ?",
          "Neil est parti de Shinjuku pour le Taiheiyo Club Mashiko PGA Course à Tochigi. Il a découvert les usages japonais et les différences avec le jeu aux États-Unis et a pu faire des pauses en route malgré la longue journée.",
          {"type": "example", "quote": true, "lines": ["« Le parcours était en excellent état malgré la pluie de la veille au soir. »", "Neil · novembre 2026 · aller-retour de Shinjuku, traduit de l’anglais"]},
          "Mitch (novembre 2026) a apprécié les échanges et l’expérience globale. Lisa (décembre 2026) souligne la rapidité de réponse et la bonne organisation.",
          "Source : [trois avis de réservations vérifiées](/fr/golf-bus/). Hors citation, la rédaction a résumé les avis. L’état du parcours varie selon le lieu et la météo.",
          "## Pluie prévue demain : se présenter ou reporter ?",
          "Le car partagé circule normalement sous la pluie. La veille, vérifiez les prévisions près de votre hôtel à Tokyo et sur le parcours, ainsi que les messages de changement éventuels de votre agence.",
          {"type": "list", "items": ["Si vous partez, prévoyez vêtements imperméables, chaussettes de rechange et serviette. Si la pluie ajoute dix minutes, partez à 06:00 au lieu de 06:10 dans notre exemple.", "L’opérateur traite le report comme une annulation. Vérifiez les nouvelles places et les frais de la réservation initiale avant de décider.", "Si le parcours ferme, le prix du circuit est remboursable après déduction des frais bancaires ou de carte. Les autres frais, dont une livraison séparée, sont exclus."]},
          "Pour une partie le vendredi, les frais changent entre mardi et mercredi.",
          {"type": "table", "caption": "Annulation volontaire d’une sortie partagée le vendredi", "headings": ["Demande reçue", "Conditions publiées", "Frais par personne"], "rows": [["Jusqu’au vendredi précédent", "7 jours ou plus, gratuit", "0 ¥"], ["Samedi précédent au mardi", "6 à 3 jours, 2 000 ¥ par personne", "2 000 ¥"], ["Mercredi ou jeudi", "2 à 1 jours, 50 %", "15 200 ¥"], ["Vendredi ou absence", "100 %", "30 400 ¥"]], "rowHeader": false},
          "Vérifié le 20 décembre 2026. Montant fixe ou taux de l’opérateur appliqué à une base fictive de 30 400 ¥ par personne. Hors frais de remboursement. Conditions différentes notamment pour les groupes. Les modalités du vendeur envoyées avant paiement font foi.",
          "[Les annulations GOLFPAQ](https://www.golfpaq.net/cancel.html) se font uniquement par téléphone, normalement tous les jours de 12:00 à 20:00 au Japon. Jours et horaires restreints au Nouvel An. Ligne dédiée aux annulations le matin même de 06:00 à 07:00. Utilisez le contact de la réservation. Un courriel la veille ne suffit pas.",
          {"type": "link", "text": "", "label": "Consulter les autres dates, départs, places et conditions de pluie", "href": "/fr/golf-bus/"},
          "## À quelle heure réserver le dîner ?",
          "L’[itinéraire type](/fr/golf-bus/) prévoit le retour à Tokyo vers 17:30–19:30 après 18 trous selon le parcours et la circulation.",
          "En descendant à 19:30 à 30 minutes du restaurant, vous arrivez à 20:00. Réserver à 20:00 ne laisse aucune marge pour un retard ou déposer les sacs à l’hôtel. Si le dîner ou le vol retour est fixe, envisagez un autre jour.",
          "## Questions fréquentes",
          "### Peut-on venir me chercher à l’hôtel ?",
          "Les cars partagés ont des points fixes. Pour un transfert depuis l’hôtel, indiquez quartier et date au [service de golf sur mesure](/fr/golf-tours/).",
          "### Puis-je venir seul ? Y a-t-il des indications en anglais ?",
          "Oui, les demandes individuelles sont possibles. Il faut avoir l’expérience des 18 trous et vous pourrez jouer avec d’autres. L’accompagnateur parle japonais. Après confirmation, un guide en anglais précise le rendez-vous et le déroulement.",
          "### La demande bloque-t-elle une place ?",
          "La demande gratuite ne suffit pas. Suivez les instructions d’achat de l’agence partenaire et attendez sa confirmation après achat.",
          "## En cas de doute, précisez la gare proche de votre hôtel",
          "Avant de fixer la date, indiquez ensemble « près de Shinagawa », « mes propres clubs » et « dîner à Shinjuku à 20:30 » pour cibler le départ adapté.",
          {"type": "link", "text": "", "label": "Rechercher les cars de golf par date et effectif", "href": "/fr/golf-bus/"},
          "## Sources",
          "Vérifié le 20 décembre 2026",
          {"type": "list", "items": ["[Cars de golf partagés de Tokyo](/fr/golf-bus/)", "[Shinjuku et Shinjuku-sanchome](https://www.golfpaq.net/shinjyuku.html)", "[Oimachi](https://www.golfpaq.net/ooimachi.html)", "[Golf sur mesure](/fr/golf-tours/)", "[Annulations et horaires](https://www.golfpaq.net/cancel.html)"]},
        ],
      },
      "zh-tw": {
        title: "東京高爾夫巴士選新宿還是大井町？清晨集合與飯店出發時間",
        description: "如果當天兩地都有車，可選能晚點離開飯店又趕得上集合的班次。先確認出發地，再從預約通知的集合時間往前推算。",
        standfirst: "如果當天兩地都有車，可選能晚點離開飯店又趕得上集合的班次。先確認出發地，再從預約通知的集合時間往前推算。",
        keywords: "高爾夫巴士選新宿或大井町？ Tokyo golf bus Oimachi Ōimachi Shinjuku 大井町 新宿",
        img: "/images/tokyo-golf-bus-shinjuku-oimachi-zh-tw-0.svg",
        alt: "清晨巴士與高爾夫球場",
        editorial: {"author": "KAMEHAME JAPAN編輯部", "note": "", "imageCaption": "編輯部示意圖"},
        body: [
          "「早上7點的車，6:50到新宿站就行吧？」第一次搭東京高爾夫巴士，很容易漏算進站後的時間。",
          "巴士在指定的地面集合點等候。從飯店出門、搭車、拖著球袋穿過閘門，再走到集合點，實際幾點能到才是關鍵。",
          "## 有多少班次可以選新宿或大井町？",
          "我們查了[KAMEHAME JAPAN東京高爾夫巴士班表](/zh-tw/golf-bus/)，2026年12月22至28日共7天，同日同球場算一組，14組中4組兩地都有，10組僅新宿。",
          {"type": "table", "caption": "東京共乘高爾夫巴士各出發地與重複球場", "headings": ["日期", "新宿", "大井町", "兩地都有"], "rows": [["12/22（二）", "2", "1", "長南"], ["12/23（三）", "2", "1", "Wild Duck"], ["12/24（四）", "2", "1", "霞台"], ["12/25（五）", "2", "0", "無"], ["12/26（六）", "2", "1", "North Shore"], ["12/27（日）", "2", "0", "無"], ["12/28（一）", "2", "0", "無"], ["合計", "14", "4", "4"]], "rowHeader": false},
          "2026年12月20日核對當天7:05更新的日文版。18筆扣除4筆同日同球場的重複資料，含售罄班次。無法據此推算實際車輛、即時空位或全年比例。",
          {"type": "link", "text": "", "label": "查詢出發地、費用和空位", "href": "/zh-tw/golf-bus/"},
          "12月22日長南鄉村俱樂部新宿7:15、大井町7:30出發。12月24日霞台鄉村俱樂部兩邊都是7:00。大井町不一定比較晚。",
          {"type": "photos", "photos": [{"src": "/images/tokyo-golf-bus-shinjuku-oimachi-zh-tw-1.svg", "href": "/images/tokyo-golf-bus-shinjuku-oimachi-zh-tw-1.svg", "alt": "12月22至28日 同日同球場共14組 · 僅新宿 10組 · 新宿與大井町都有 4組", "label": "12月22至28日 同日同球場共14組 · 僅新宿 10組 · 新宿與大井町都有 4組"}]},
          "## 新宿走東南口，大井町走中央口",
          "[新宿集合處](https://www.golfpaq.net/shinjyuku.html)在明治通。依業者資訊，JR新宿站東南口步行約3分鐘，新宿三丁目站E7出口即到。從Busta新宿走來也約3分鐘，別在轉運站內排隊。",
          "[大井町集合處](https://www.golfpaq.net/ooimachi.html)離JR大井町站中央口步行約2分鐘。回程可能在東口解散。早上請開啟預約通知的地圖。",
          "以上均從出口起算，月台到閘門及等電梯需另計。前晚可將車站和集合點都存進地圖。",
          "## 早上7點發車，幾點離開飯店？",
          "集合與發車分開標示時，依較早的集合時間計算。業者預計巴士在集合前約10分鐘、發車前約20分鐘抵達。這是車輛到達時間，旅客請依預約通知。",
          "假設6:50集合、7:00出發，計畫提早10分鐘抵達。",
          {"type": "table", "caption": "飯店門口到集合處的時間試算", "headings": ["交通時間", "飯店出發", "預計抵達"], "rows": [["步行10分鐘", "6:30", "6:40"], ["電車加步行30分鐘", "6:10", "6:40"], ["含轉車50分鐘", "5:50", "6:40"]], "rowHeader": false},
          "編輯部以集合時間減10分鐘緩衝，再扣除飯店到集合點所需時間。實際班表與住宿位置另查。",
          {"type": "photos", "photos": [{"src": "/images/tokyo-golf-bus-shinjuku-oimachi-zh-tw-2.svg", "href": "/images/tokyo-golf-bus-shinjuku-oimachi-zh-tw-2.svg", "alt": "7:00出發、6:50集合範例 · 6:10 飯店出發 → 車程及步行30分鐘 · 6:40 抵達 → 預留10分鐘 → 6:50集合", "label": "7:00出發、6:50集合範例 · 6:10 飯店出發 → 車程及步行30分鐘 · 6:40 抵達 → 預留10分鐘 → 6:50集合"}]},
          "查車時，先從6:40扣除步行時間。月台走到集合點若要10分鐘，就找6:30前抵達的列車。假日班表沒有適合的車，可換出發地或日期。",
          "## 參加者怎麼看車程與球場？",
          "Neil從新宿前往栃木縣太平洋俱樂部益子PGA球場。他學到日本球場禮儀與美國打法的差異。雖然一整天很長，途中仍安排了休息。",
          {"type": "example", "quote": true, "lines": ["「雖然前一晚下過雨，球場狀況依然非常好。」", "Neil｜2026年11月，新宿來回，譯自英文"]},
          "Mitch（2026年11月）肯定溝通與整體體驗，Lisa（2026年12月）讚賞回覆迅速、安排妥當。",
          "資料來自[三則已確認預約的共乘巴士評價](/zh-tw/golf-bus/)。引文以外由編輯部整理。球場狀況隨天氣和地點而異。",
          "## 明天預報下雨，要集合還是改期？",
          "共乘行程原則上下雨照常。前晚分別查東京飯店周邊及球場當地預報，確認預約窗口有無通知異動。",
          {"type": "list", "items": ["照常參加可準備雨衣褲、替換襪及毛巾。下雨若多花10分鐘到集合點，上例就從6:10提前到6:00出門。", "想避雨改期，依業者規定須先取消。確認新日期空位與原預約取消費再決定。", "球場關閉時退還行程費，扣除銀行或信用卡手續費。另訂的寄送費等不在退款範圍。"]},
          "假設週五打球，週二和週三取消的費用不同。",
          {"type": "table", "caption": "自行取消週五共乘行程的試算", "headings": ["受理日期", "公開規定", "每人取消費範例"], "rows": [["上週五前含當天", "7天前免費", "0日圓"], ["上週六至本週二", "提前6至3天每人2,000日圓", "2,000日圓"], ["週三、週四", "提前2至1天50%", "15,200日圓"], ["週五當天或未到", "100%", "30,400日圓"]], "rowHeader": false},
          "2026年12月20日確認。假設每人計費基準30,400日圓，套用業者定額或比例，未含退款手續費。團體等條件另計。實際依付款前銷售公司寄來的規定。",
          "[GOLFPAQ取消窗口](https://www.golfpaq.net/cancel.html)只接受電話，通常每天日本時間12:00至20:00。年末年初日期和時段有限。當天早上取消專線6:00至7:00。請用預約通知指定的聯絡方式，前晚只寄電郵無法完成取消。",
          {"type": "link", "text": "", "label": "查其他日期的出發地、空位與雨天規定", "href": "/zh-tw/golf-bus/"},
          "## 晚餐可以訂幾點？",
          "依[行程範例](/zh-tw/golf-bus/)，打完18洞約17:30至19:30回到東京，視球場與交通而定。",
          "19:30解散再走30分鐘，20:00才到餐廳。訂20:00就沒有塞車或回飯店放行李的時間。晚餐或回程班機時間固定，建議另選一天打球。",
          "## 常見問題",
          "### 可以到飯店接我嗎？",
          "共乘巴士在指定地點集合。需要飯店接送，請向[客製高爾夫安排](/zh-tw/golf-tours/)提供住宿區域與日期。",
          "### 可以一人報名嗎？有英文說明嗎？",
          "一人也能詢問。適合能打完18洞的有經驗球友，可能與其他人同組。當天隨團人員說日文，確認後會收到英文集合與流程指南。",
          "### 送出詢問就有座位嗎？",
          "免費詢問尚未確定。請依合作旅行社的購買說明完成手續並收到確認通知。",
          "## 不確定早上怎麼走，請告知飯店最近車站",
          "選日期前一起寫明「住品川站附近」「自帶球桿」「20:30在新宿吃晚餐」等早晚安排，方便篩選出發地。",
          {"type": "link", "text": "", "label": "依日期和人數找東京高爾夫巴士", "href": "/zh-tw/golf-bus/"},
          "## 資料來源",
          "2026年12月20日確認",
          {"type": "list", "items": ["[東京共乘高爾夫巴士](/zh-tw/golf-bus/)", "[新宿與新宿三丁目](https://www.golfpaq.net/shinjyuku.html)", "[大井町](https://www.golfpaq.net/ooimachi.html)", "[客製高爾夫安排](/zh-tw/golf-tours/)", "[取消規定與時間](https://www.golfpaq.net/cancel.html)"]},
        ],
      },
    },
  },
];
