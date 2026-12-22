import type { Lang } from "@/lib/i18n";
import type { Article } from "@/lib/articles";

export const labels = {
  "en": {
    "all": "All articles",
    "latest": "Latest",
    "popular": "Most read",
    "placeholder": "Search by topic or place",
    "any": "All topics",
    "crafts": "Arts & crafts",
    "food": "Food",
    "culture": "Culture",
    "sports": "Sports",
    "travel": "Travel tips",
    "golf": "Golf",
    "empty": "No matching articles",
    "reset": "Clear filters",
    "brief": "At a glance",
    "jump": "Select a section to jump to it",
    "back": "Back to contents",
    "related": "More to explore",
    "period": "Top 3 by page views across all languages · Nov 22 – Dec 19, 2026 · Ties share a rank",
    "recent": "5 newest articles",
    "topics": "Topics",
    "browse": "Browse articles",
    "count": "articles",
    "search": "Search",
    "tokyo": "Tokyo",
    "kyoto": "Kyoto",
    "matsuyama": "Matsuyama",
    "yakushima": "Yakushima", "osaka": "Osaka",
    "hiroshima": "Hiroshima",
    "rail": "Shinkansen",
    "fuji": "Mt. Fuji"
  },
  "ja": {
    "all": "すべて",
    "latest": "新着",
    "popular": "ランキング",
    "placeholder": "キーワードや地名で検索",
    "any": "全テーマ",
    "crafts": "工芸・アート",
    "food": "食・料理",
    "culture": "伝統文化",
    "sports": "スポーツ",
    "travel": "旅のヒント",
    "golf": "ゴルフ",
    "empty": "該当する記事がありません",
    "reset": "絞り込みを解除",
    "brief": "この記事の要点",
    "jump": "項目を選ぶとその場所に移動します",
    "back": "目次に戻る",
    "related": "あわせて読みたい記事",
    "period": "全言語の閲覧数上位3位まで（同数は同順位）｜2026年11月22日〜12月19日",
    "recent": "公開日が新しい5記事",
    "topics": "テーマ",
    "browse": "記事を探す",
    "count": "件",
    "search": "検索",
    "tokyo": "東京",
    "kyoto": "京都",
    "matsuyama": "松山",
    "yakushima": "屋久島", "osaka": "大阪",
    "hiroshima": "広島",
    "rail": "新幹線",
    "fuji": "富士山"
  },
  "es": {
    "all": "Todos",
    "latest": "Novedades",
    "popular": "Más leídos",
    "placeholder": "Buscar por tema o lugar",
    "any": "Todos los temas",
    "crafts": "Artesanía",
    "food": "Gastronomía",
    "culture": "Cultura",
    "sports": "Deporte",
    "travel": "Consejos",
    "golf": "Golf",
    "empty": "No hay coincidencias",
    "reset": "Quitar filtros",
    "brief": "En resumen",
    "jump": "Elige una sección para ir a ella",
    "back": "Volver al índice",
    "related": "Sigue leyendo",
    "period": "Tres primeros puestos por visitas en todos los idiomas · 22 nov – 19 dic 2026 · Se incluyen empates",
    "recent": "Los 5 artículos más recientes",
    "topics": "Temas",
    "browse": "Explorar artículos",
    "count": "artículos",
    "search": "Buscar",
    "tokyo": "Tokio",
    "kyoto": "Kioto",
    "matsuyama": "Matsuyama",
    "yakushima": "Yakushima", "osaka": "Osaka",
    "hiroshima": "Hiroshima",
    "rail": "Shinkansen",
    "fuji": "Monte Fuji"
  },
  "fr": {
    "all": "Tous",
    "latest": "Nouveautés",
    "popular": "Les plus lus",
    "placeholder": "Rechercher un thème ou un lieu",
    "any": "Tous les thèmes",
    "crafts": "Artisanat",
    "food": "Cuisine",
    "culture": "Culture",
    "sports": "Sport",
    "travel": "Conseils",
    "golf": "Golf",
    "empty": "Aucun résultat",
    "reset": "Effacer les filtres",
    "brief": "En bref",
    "jump": "Sélectionnez une rubrique pour y accéder",
    "back": "Retour au sommaire",
    "related": "À lire aussi",
    "period": "Trois premières places par nombre de vues toutes langues confondues · 22 nov. – 19 déc. 2026 · Ex æquo inclus",
    "recent": "Les 5 derniers articles",
    "topics": "Thèmes",
    "browse": "Explorer les articles",
    "count": "articles",
    "search": "Rechercher",
    "tokyo": "Tokyo",
    "kyoto": "Kyoto",
    "matsuyama": "Matsuyama",
    "yakushima": "Yakushima", "osaka": "Osaka",
    "hiroshima": "Hiroshima",
    "rail": "Shinkansen",
    "fuji": "Mont Fuji"
  },
  "zh-tw": {
    "all": "全部文章",
    "latest": "最新文章",
    "popular": "熱門排行",
    "placeholder": "搜尋主題或地名",
    "any": "所有主題",
    "crafts": "工藝藝術",
    "food": "美食料理",
    "culture": "傳統文化",
    "sports": "運動",
    "travel": "旅行攻略",
    "golf": "高爾夫",
    "empty": "找不到相符的文章",
    "reset": "清除篩選",
    "brief": "文章重點",
    "jump": "點選標題跳至該段落",
    "back": "回到目錄",
    "related": "延伸閱讀",
    "period": "各語言合計瀏覽量前三名（含並列）｜2026 年 11 月 22 日至 12 月 19 日",
    "recent": "最近發布的 5 篇文章",
    "topics": "主題",
    "browse": "探索文章",
    "count": "篇",
    "search": "搜尋",
    "tokyo": "東京",
    "kyoto": "京都",
    "matsuyama": "松山",
    "yakushima": "屋久島", "osaka": "大阪",
    "hiroshima": "廣島",
    "rail": "新幹線",
    "fuji": "富士山"
  }
};
type Topic = "crafts"|"food"|"culture"|"sports"|"travel"|"golf";
type Tag = Topic|"yakushima"|"osaka"|"tokyo"|"kyoto"|"matsuyama"|"fuji"|"hiroshima"|"rail";
type Entry = { tags: Tag[] } & Partial<Record<Lang,[string,string?]>>;
// Localized card title and the main takeaway, independent of SEO titles.
const entries: Record<string,Entry> = {
  "tokyo-private-onsen-day-use-nerima": {"tags": ["culture", "tokyo"], "ja": ["練馬の貸切温泉、昼と夕方どっち？", "夕食を18時に予約しているなら、14時30分ごろに終わる11時の回がおすすめです。昼間を観光に使うなら16時30分の回を選び、食事は持ち込むか、20時ごろの退室後に移動できる時間を見込んでください。"], "en": ["Nerima private onsen, day or evening?", "For a 6 pm dinner reservation, choose 11 am and finish around 2:30 pm. To keep the day free for sightseeing, choose 4:30 pm and bring dinner or allow travel time after leaving around 8 pm."], "es": ["Onsen de Nerima ¿Día o tarde?", "Si tienes mesa a las 18:00, elige las 11:00 y saldrás hacia las 14:30. Para dedicar el día al turismo, empieza a las 16:30 y lleva la cena o calcula el traslado al salir hacia las 20:00."], "fr": ["Onsen privé à Nerima, midi ou soir ?", "Pour dîner à 18 h, choisissez 11 h et terminez vers 14 h 30. Pour garder la journée libre, venez à 16 h 30 avec votre dîner ou prévoyez le trajet après la sortie vers 20 h."], "zh-tw": ["練馬私人溫泉選中午還是傍晚？", "若已訂好18點的晚餐，建議選約14點半結束的11點場。想把白天留給觀光，就選16點半場，自備晚餐或預留約20點離場後的交通時間。"]},
  "osaka-metro-one-day-pass-with-kids": {"tags": ["travel", "osaka"], "ja": ["大阪メトロ、3回乗ればお得？", "梅田からなんば、動物園前を回って梅田に戻るなら、大人は平日が都度払い、土日祝は1日券がお得です。小児は同じ3回の移動なら、平日も土日祝も1日券のほうが30円安くなります。"], "en": ["Osaka Metro pass for three rides?", "From Umeda to Namba and Dobutsuen-mae and back to Umeda, adults save by paying per ride on weekdays and buying a pass on weekends and public holidays. Children save ¥30 with the pass on all three rides combined, any day."], "es": ["Metro de Osaka ¿Pase para tres viajes?", "De Umeda a Namba y Dobutsuen-mae con vuelta a Umeda, los adultos ahorran pagando por viaje entre semana y con el pase los fines de semana y festivos. Los niños ahorran 30 yenes con el pase en los tres trayectos cualquier día."], "fr": ["Métro d’Osaka, un pass pour trois trajets ?", "Pour aller d’Umeda à Namba puis à Dobutsuen-mae et revenir à Umeda, les adultes économisent en payant au trajet en semaine et avec le pass le week-end et les jours fériés. Les enfants économisent 30 yens avec le pass pour ces trois trajets, quel que soit le jour."], "zh-tw": ["大阪地鐵搭3次划算嗎？", "從梅田經難波、動物園前再回梅田，大人平日單次付費較省，週末及日本國定假日則買一日券較省。兒童搭同樣3趟，不論哪天買一日券都省30日圓。"]},

  "arashiyama-ninja-experience-with-kids": {
    "tags": [
      "culture",
      "kyoto"
    ],
    "ja": [
      "嵐山の忍者体験、何歳から？",
      "5歳と8歳のきょうだいが一緒に参加するなら、大人同伴で年齢制限のない忍者体験が候補です。金属の手裏剣を作る体験は6歳から参加できます。"
    ],
    "en": [
      "Arashiyama ninja activities by age",
      "For siblings aged five and eight, ninja training welcomes all ages with an adult. Making a metal shuriken is for ages six and up."
    ],
    "es": [
      "Ninjas en Kioto con niños",
      "Con hermanos de 5 y 8 años, el entrenamiento ninja admite todas las edades con un adulto. Para fabricar un shuriken de metal hay que tener al menos 6 años."
    ],
    "fr": [
      "Ninja à Kyoto avec des enfants",
      "Avec des enfants de 5 et 8 ans, choisissez l’entraînement ninja, accessible à tout âge avec un adulte. La fabrication d’un shuriken en métal commence à 6 ans."
    ],
    "zh-tw": [
      "嵐山忍者體驗幾歲能玩？",
      "5歲和8歲的孩子要一起參加，可選大人陪同就不限年齡的忍者體驗。製作金屬手裏劍則須年滿6歲。"
    ]
  },
  "japan-atm-foreign-card-withdrawal-limits": {
    "tags": [
      "travel"
    ],
    "ja": [
      "日本のATMで引き出せないとき",
      "「限度額を超えました」と表示されたら、ATMとカードの利用限度額を確認して金額を下げます。「暗証番号が違います」と出たら、入力を繰り返さずカード発行会社に連絡してください。"
    ],
    "en": [
      "ATM declined in Japan",
      "If you see “Limit exceeded”, check the ATM and card limits before lowering the amount. For “Incorrect PIN”, stop trying and contact your card issuer."
    ],
    "es": [
      "Cajero rechazado en Japón",
      "Si superas el límite, comprueba los topes del cajero y la tarjeta antes de bajar el importe. Si el PIN es incorrecto, deja de intentarlo y llama al emisor."
    ],
    "fr": [
      "Retrait refusé au Japon",
      "Si le plafond est dépassé, vérifiez les limites du distributeur et de la carte avant de réduire le montant. En cas de code PIN erroné, arrêtez les essais et contactez l’émetteur."
    ],
    "zh-tw": [
      "日本ATM提款失敗怎麼辦？",
      "若顯示超過限額，先確認ATM和卡片的額度再降低金額。若顯示密碼錯誤，請停止嘗試，聯絡發卡機構。"
    ]
  }
,
  "shiratani-unsuikyo-hike-yakushima": {"tags": ["sports", "yakushima"], "ja": ["屋久島・苔むす森と太鼓岩の選び方", "苔むす森が目当てなら、半日で往復できます。 KAMEHAME JAPANのガイド付きコースでは、森で折り返せば約4時間、太鼓岩まで登れば約7時間、原生林歩道も歩くと約8時間半です。"], "en": ["Yakushima: Moss Forest or Taikoiwa?", "Half a day is enough for a round trip to the Moss Forest. On KAMEHAME JAPAN’s guided hikes, allow about 4 hours to the forest and back, 7 hours for Taikoiwa Rock or 8½ hours if you take the old-growth forest trail to the rock."], "es": ["Yakushima: bosque de musgo o Taikoiwa", "Medio día basta para ir al bosque de musgo y volver. Las excursiones guiadas de KAMEHAME JAPAN duran unas 4 horas si das la vuelta en el bosque, 7 si subes a la roca de Taikoiwa y 8 horas y media si también recorres el sendero del bosque primario."], "fr": ["Yakushima : mousse ou panorama ?", "Une demi-journée suffit pour faire l’aller-retour jusqu’à la forêt de mousse. Avec les guides de KAMEHAME JAPAN, comptez environ 4 h pour cette balade, 7 h pour monter jusqu’au rocher de Taikoiwa et 8 h 30 en passant aussi par la forêt primaire."], "zh-tw": ["屋久島・苔蘚森林還是太鼓岩？", "如果只想走到苔蘚森林，半天就能往返。以 KAMEHAME JAPAN 的導覽行程來說，在森林折返約需 4 小時，登上太鼓岩約需 7 小時，繞經原生林步道再上太鼓岩則約需 8 個半小時。"]},
  "kansai-airport-to-namba-icoca": {"tags": ["travel", "osaka"], "ja": ["関空からなんばへ、ICOCAで乗れる？", "ICOCAだけで南海なんば駅へ行くなら「空港急行」を選びます。 特急ラピートには特急券が必要です。スマホで購入済みの人は、改札にタッチする前に「乗車券付き」かどうかを確認してください。"], "en": ["KIX to Namba with ICOCA", "To reach Nankai Namba Station with just an ICOCA card, take the Airport Express. The Rapi:t limited express requires an extra ticket. If you’ve already bought a ticket on your phone, check whether it includes the base fare before tapping in."], "es": ["De Kansai a Namba con ICOCA", "Para llegar a Nankai Namba solo con tu ICOCA, toma el Airport Express. El expreso limitado Rapi:t requiere un suplemento. Si ya compraste un billete en el móvil, comprueba si incluye la tarifa base antes de acercar la tarjeta al lector."], "fr": ["Du Kansai à Namba avec ICOCA", "Pour rejoindre la gare de Nankai Namba avec votre seule carte ICOCA, prenez l’Airport Express. Le Rapi:t nécessite un supplément. Si vous avez déjà acheté un billet sur votre téléphone, vérifiez si le trajet de base est compris avant de passer la carte sur le lecteur."], "zh-tw": ["關西機場到難波能刷 ICOCA 嗎？", "只想刷 ICOCA 到南海難波站，請搭「空港急行」。搭特急 Rapi:t 還需要特急券。已用手機購票的話，進站刷卡前先確認票券是否包含乘車券。"]},

  "english-rakugo-tokyo-comparison": {"tags":["culture","tokyo"],"ja":["東京の英語落語3体験"],"en":["English rakugo in Tokyo: 3 shows"],"es":["Rakugo en inglés en Tokio: 3 opciones"],"fr":["Rakugo en anglais à Tokyo : 3 sorties"],"zh-tw":["東京英語落語體驗三選"]},
  "lost-and-found-tokyo": {
    tags: ["travel","tokyo"],
    "ja": ["東京で忘れ物をしたら","東京で荷物をなくしたら、心当たりのある駅や施設に連絡しましょう。複数の場所が候補にある場合は「find chat」を使って、対応する鉄道会社や商業施設へまとめて問い合わせることができます。街中で落とした場合や場所が分からない場合は、警察署や交番にも届け出てください。"],
    "en": ["Lost and found in Tokyo","If you lose something in Tokyo, contact the station or venue where you may have left it. Use find chat to ask several participating railways and shopping centres at once. If you dropped it in the street or are unsure where, also report it to a police station or koban."],
    "es": ["Objetos perdidos en Tokio","Si pierdes algo en Tokio, contacta con la estación o el establecimiento donde pudo quedarse. Con find chat puedes consultar a varias compañías ferroviarias y centros comerciales adheridos a la vez. Si lo perdiste en la calle o no sabes dónde, avisa también en una comisaría o koban."],
    "fr": ["Objets perdus à Tokyo","À Tokyo, contactez la gare ou l’établissement où vous pensez avoir laissé l’objet. Avec find chat, interrogez en une fois plusieurs compagnies ferroviaires et centres commerciaux partenaires. En cas de perte dans la rue ou dans un lieu inconnu, faites aussi une déclaration au commissariat ou au koban."],
    "zh-tw": ["東京失物招領指南","在東京遺失行李，先聯絡可能遺落的車站或設施。若有幾個可能的地點，可用 find chat 同時查詢多家合作鐵路公司及商場。若掉在街頭或不確定地點，也請向警察署或派出所報失。"],
  },
  "yuki-onsen-day-trip-from-hiroshima": {
    "tags": [
      "food",
      "hiroshima"
    ],
    "ja": [
      "車なしで行く広島・湯来温泉",
      "広島駅からJRと路線バスを乗り継ぐと、車を借りなくても湯来温泉へ行くことができます。温泉だけでなく、地元の名人に教わるこんにゃく作りを組み合わせるなら、土日祝日は13時開始の体験と17時30分発の帰りのバスがおすすめです。"
    ],
    "en": [
      "Yuki Onsen by bus",
      "Take a JR train and a local bus from Hiroshima Station to Yuki Onsen. On weekends and public holidays, pair a 13:00 konnyaku class with a local expert and a dip in the hot springs before the 17:30 bus back."
    ],
    "es": [
      "A Yuki Onsen en autobús",
      "Desde la estación de Hiroshima se llega a Yuki Onsen en tren JR y autobús local. Los fines de semana y festivos recomendamos el taller de konnyaku con un experto local a las 13:00, un baño y el autobús de vuelta de las 17:30."
    ],
    "fr": [
      "Yuki Onsen en bus",
      "De la gare de Hiroshima, prenez un train JR puis un bus local pour Yuki Onsen. Le week-end et les jours fériés, choisissez l’atelier de konnyaku avec un spécialiste local à 13 h, puis profitez des bains avant le bus de 17 h 30."
    ],
    "zh-tw": [
      "搭公車遊廣島湯來溫泉",
      "從廣島站搭JR轉公車即可到湯來溫泉，無需租車。週末及日本國定假日，建議預約13:00的在地名人蒟蒻手作課，泡完湯再搭17:30的回程公車。"
    ]
  },
  "shinkansen-luggage-rules": {
    "tags": [
      "travel",
      "rail"
    ],
    "ja": [
      "新幹線の荷物は160cmまで？",
      "東京から京都・大阪・広島・博多方面へ新幹線で移動する場合、一般的なスーツケースは3辺の合計が160cm以下であれば、荷物のための事前予約は不要です。160cmを超え250cm以内の場合は、原則として「特大荷物スペースつき座席」を予約する必要があります。"
    ],
    "en": [
      "Shinkansen luggage over 160 cm",
      "On the Shinkansen from Tokyo towards Kyoto, Osaka, Hiroshima or Hakata, a standard suitcase measuring up to 160 cm in total needs no luggage reservation. Over 160 cm and up to 250 cm, generally book a seat with an oversized baggage area."
    ],
    "es": [
      "Maletas y Shinkansen: 160 cm",
      "En el Shinkansen de Tokio hacia Kioto, Osaka, Hiroshima o Hakata, una maleta normal cuyos tres lados sumen hasta 160 cm no requiere reserva de equipaje. Si supera 160 cm y no excede 250 cm, en general hay que reservar asiento con espacio para equipaje grande."
    ],
    "fr": [
      "Shinkansen et valises de 160 cm",
      "De Tokyo vers Kyoto, Osaka, Hiroshima ou Hakata en Shinkansen, une valise ordinaire dont les trois dimensions totalisent au plus 160 cm ne nécessite pas de réservation pour le bagage. Au-delà de 160 cm et jusqu’à 250 cm inclus, réservez en principe une place avec espace pour bagages volumineux."
    ],
    "zh-tw": [
      "新幹線行李160公分規定",
      "搭新幹線從東京前往京都、大阪、廣島或博多，一般行李箱三邊合計160公分以下免預約行李空間。超過160至250公分（含）原則上須預訂特大行李放置處附帶席。"
    ]
  },
  "your-name-in-japanese-kanji-tokyo": {"tags":["crafts","tokyo"],"en":["Your name in kanji: a Tokyo workshop","Choose one of three kanji by meaning. The private Shinjuku class takes about two hours and you leave with your work."],"ja":["名前を漢字にする新宿の書道体験","新宿では意味から選んだ漢字一字を約2時間で作品に仕上げ、当日に持ち帰れます。"],"es":["Tu nombre en kanji en Tokio","Elige uno de tres kanji por su significado y llévate la obra tras unas dos horas en Shinjuku."],"fr":["Votre prénom en kanji à Tokyo","Choisissez un kanji parmi trois selon son sens et repartez avec votre œuvre après environ deux heures à Shinjuku."],"zh-tw":["在新宿用名字創作漢字書法","新宿私人課約兩小時，從三個漢字中按寓意選一個，當天帶走作品。"]},
  "tobe-pottery-matsuyama-shipping": {"tags":["crafts","matsuyama"],"en":["Tobe pottery and shipping from Matsuyama","Neither workshop offers same-day collection. Ask about shipping to your country before booking."],"ja":["松山の砥部焼体験と海外発送","紹介する2施設とも当日持ち帰りはできません。帰国前に受け取れない場合は、予約前に配送先と送料を確認しましょう。"],"es":["Cerámica de Tobe y envíos","Ningún taller entrega la obra ese día. Consulta si hacen envíos a tu país antes de reservar."],"fr":["Céramique de Tobe et livraison","Aucun des deux ateliers ne remet la pièce le jour même. Vérifiez la livraison dans votre pays avant de réserver."],"zh-tw":["松山砥部燒體驗與海外寄送","兩個課程都無法當天取件。預約前先確認是否能寄到居住地及運費。"]},
  "nihonbashi-tokyo-half-day-itinerary": {"tags":["culture","tokyo"],"en":["Half a day in Nihonbashi with live shamisen","Visit the museum before a 4 pm performance. Last admission is at 4 pm and the museum closes at 4:30."],"ja":["日本橋で三味線を楽しむ半日旅","16時の三味線を選ぶなら、先に貨幣博物館へ。最終入館は16時、閉館は16時30分です。"],"es":["Medio día en Nihonbashi con shamisen","Visita el museo antes del concierto de las 16:00. La última entrada es a las 16:00 y cierra a las 16:30."],"fr":["Une demi-journée à Nihonbashi en musique","Visitez le musée avant le concert de 16 h. Dernière entrée à 16 h et fermeture à 16 h 30."],"zh-tw":["日本橋三味線半日遊","選擇下午四點的演出，請先參觀貨幣博物館。最後入館時間為 16:00，16:30 閉館。"]},
  "tokyo-cooking-classes": {"tags":["food","tokyo"],"en":["5 Tokyo cooking classes compared","Compare the total for your group and check how much time you spend cooking versus touring the market."],"ja":["東京の料理体験5教室を比較","人数分の総額に加え、市場散策と実際に調理する時間の配分を比べましょう。"],"es":["5 clases de cocina en Tokio","Compara el total del grupo y el tiempo dedicado a cocinar y a visitar el mercado."],"fr":["5 cours de cuisine à Tokyo","Comparez le total pour votre groupe et le temps consacré à la cuisine et à la visite du marché."],"zh-tw":["東京 5 間料理教室比較","比較同行者總費用，也要看逛市場與實際下廚各佔多少時間。"]},
  "choosing-kendo-experience-japan": {"tags":["sports"],"en":["Choosing a kendo experience in Japan","Check age limits, language and what you can try before comparing travel times."],"ja":["日本の剣道体験の選び方","体験内容、対象年齢、対応言語を確認し、移動時間を含めて選びましょう。"],"es":["Cómo elegir una clase de kendo","Comprueba la edad, el idioma y las actividades antes de comparar los trayectos."],"fr":["Choisir un cours de kendo","Vérifiez les âges admis, la langue et les activités avant de comparer les trajets."],"zh-tw":["日本劍道體驗怎麼選","先確認年齡限制、語言及體驗內容，再比較交通時間。"]},
  "choosing-tea-ceremony-kyoto": {"tags":["culture","kyoto"],"en":["Kyoto tea ceremonies compared","Choose between a shared and a private session first, then check clothing options and group limits."],"ja":["京都の茶道体験を比較","まず相席か貸切かを決め、着物の有無と参加人数の条件を確認しましょう。"],"es":["Ceremonias del té en Kioto","Elige sesión privada o compartida y comprueba las opciones de kimono y el tamaño del grupo."],"fr":["Cérémonies du thé à Kyoto","Choisissez entre séance privée et collective, puis vérifiez les options de kimono et les effectifs."],"zh-tw":["京都茶道體驗比較","先決定包班或併班，再確認和服選項及人數限制。"]},
  "booking-a-maiko-evening": {"tags":["culture","kyoto"],"en":["Booking a maiko dinner in Kyoto","Arrange your evening in advance and check what the dinner, performer and interpreter fees cover."],"ja":["京都の舞妓ディナーの予約方法","事前予約の際に、食事・芸舞妓・通訳の各費用がどこまで含まれるかを確認しましょう。"]},
  "sumo-morning-practice-etiquette": {"tags":["sports"],"en":["Watching morning sumo practice","Expect quiet observation. Confirm that practice is taking place before planning your morning."],"ja":["相撲の朝稽古見学のマナー","稽古は静かに見学します。訪問前に稽古の有無を確かめましょう。"]},
  "why-edomae-sushi-tastes-different": {"tags":["food"],"en":["What makes Edomae sushi different?","Curing, marinating and seasoning the rice all shape the flavour of each piece."],"ja":["江戸前寿司の味の秘密","締める、漬けるといった仕込みやシャリの味付けが、一貫ごとの味を作ります。"]},
  "when-to-visit-seasons": {"tags":["travel"],"en":["When to visit Japan","Check seasonal closures alongside the weather, especially over New Year."],"ja":["日本旅行におすすめの季節","季節の天候とあわせて、特に年末年始は施設の休業日を確認しましょう。"]},
  "tatami-rooms-what-to-know": {"tags":["culture"],"en":["Tatami room etiquette","Leave slippers off the mats and ask for a chair or cushion if kneeling is uncomfortable."],"ja":["畳の部屋でのマナー","畳に上がる前にスリッパを脱ぎます。正座がつらいときは椅子や座布団を相談しましょう。"]},
  "what-a-private-experience-costs": {"tags":["travel"],"en":["What private experiences cost","Compare the total for your party, including the host, room and any interpretation."],"ja":["貸切体験の料金の内訳","講師、会場、通訳などを含めたグループ全体の費用で比較しましょう。"]},
  "play-golf-in-japan-as-a-visitor": {"tags":["golf"],"en":["Playing golf in Japan as a visitor","Start with your group size, travel time and whether you need a private tee time."],"ja":["訪日旅行でゴルフをする方法","人数と移動に使える時間、仲間だけで回りたいかを先に決めましょう。"],"es":["Jugar al golf en Japón","Define el tamaño del grupo, el tiempo de viaje y si queréis jugar sin otras personas."],"fr":["Jouer au golf au Japon","Précisez le nombre de joueurs, le temps de trajet et votre souhait de jouer entre vous."],"zh-tw":["旅客在日本打高爾夫球","先確認同行人數、交通時間及是否想單獨成組。"]},
  "golf-day-trip-tokyo-cost": {"tags":["golf","tokyo"],"en":["Golf day trips from Tokyo: costs","Add transport, rentals and booking fees to the round before comparing per-person costs."],"ja":["東京発ゴルフの費用を比較","プレー代に交通費、レンタル代、手配料を加えてから1人あたりの金額を比べましょう。"],"es":["Cuánto cuesta jugar desde Tokio","Suma transporte, alquiler y gestión al precio del campo antes de comparar el coste por persona."],"fr":["Le coût du golf au départ de Tokyo","Ajoutez le trajet, la location et les frais de réservation avant de comparer les prix par personne."],"zh-tw":["東京出發的高爾夫費用","比較每人費用前，記得將交通、租借及代訂費算進去。"]},
  "golf-near-mount-fuji-from-tokyo": {"tags":["golf","fuji"],"en":["Golf near Mount Fuji from Tokyo","A course near Fuji cannot guarantee a view. Check the route and allow a full day."],"ja":["東京から富士山周辺でゴルフ","富士山周辺でも眺望は天候次第です。アクセスを確認し、丸一日を確保しましょう。"],"es":["Golf cerca del monte Fuji","Las vistas del Fuji dependen del tiempo. Revisa el trayecto y reserva el día completo."],"fr":["Golf près du mont Fuji","La vue sur le Fuji dépend de la météo. Vérifiez le trajet et prévoyez une journée entière."],"zh-tw":["東京出發到富士山附近打球","能否看到富士山取決於天氣，建議確認交通並預留一整天。"]},
  "golf-japan-solo-two-players": {"tags":["golf"],"en":["Golf for one or two players","A seat on a shared bus does not determine whom you play with. Confirm both separately."],"ja":["1人・2人でのゴルフ予約","乗合バスの利用と、ほかの人と同じ組でプレーするかは別々に確認が必要です。"],"es":["Golf para una o dos personas","Compartir autobús y compartir partida son decisiones distintas. Confirma ambas."],"fr":["Jouer seul ou à deux","Partager un bus ne définit pas votre groupe de jeu. Confirmez ces deux points séparément."],"zh-tw":["一人或兩人打球怎麼預約","共乘巴士和下場是否與別人同組是兩回事，請分別確認。"]},
  "golf-transport-from-tokyo": {"tags":["golf","tokyo"],"en":["Getting to the course from Tokyo","Check the last leg to the clubhouse and your return options before fixing a tee time."],"ja":["東京からゴルフ場への行き方","スタート時刻を決める前に、最寄り駅からクラブハウスまでの移動と帰りの手段を確認しましょう。"],"es":["Cómo llegar al campo desde Tokio","Antes de fijar la salida, comprueba el último tramo hasta la casa club y el regreso."],"fr":["Accès aux parcours depuis Tokyo","Vérifiez le dernier trajet vers le club-house et le retour avant de choisir votre départ."],"zh-tw":["從東京前往球場","決定開球時間前，先查車站到會館的交通與回程安排。"]},
  "renting-golf-clubs-shoes-japan": {"tags":["golf"],"en":["Renting golf clubs and shoes","Confirm handedness, club specifications and shoe sizes for each player in advance."],"ja":["クラブとシューズのレンタル","全員分の利き手、クラブの仕様、靴のサイズを事前に確認しましょう。"],"es":["Alquiler de palos y zapatos","Indica si cada jugador es diestro o zurdo, el tipo de palos y la talla de calzado."],"fr":["Location de clubs et de chaussures","Indiquez pour chacun le côté de jeu, les caractéristiques des clubs et la pointure."],"zh-tw":["租借球桿與球鞋","提前確認每位球友的慣用手、球桿規格與鞋碼。"]},
  "first-golf-round-in-japan": {"tags":["golf"],"en":["Your first round in Japan","Allow time for check-in, a possible lunch break and settling the bill before your return trip."],"ja":["日本での初ラウンドの流れ","受付、昼食休憩の有無、精算にかかる時間を見込んで帰りの予定を立てましょう。"],"es":["Tu primera ronda en Japón","Calcula tiempo para el registro, una posible pausa para comer y el pago final."],"fr":["Premier parcours au Japon","Prévoyez du temps pour l’accueil, une éventuelle pause déjeuner et le règlement final."],"zh-tw":["第一次在日本下場打球","回程前須預留報到、可能的午休及結帳時間。"]},
  "booking-golf-in-japan": {"tags":["golf"],"en":["How to book golf in Japan","Confirm the course, start time, payment stages and cancellation terms in writing."],"ja":["日本のゴルフ予約と支払い","コース名、スタート時刻、支払いのタイミング、取消条件を文面で確認しましょう。"],"es":["Reservar y pagar el golf en Japón","Confirma por escrito el campo, la hora de salida, los pagos y la cancelación."],"fr":["Réserver et payer son parcours","Confirmez par écrit le parcours, le départ, les étapes de paiement et les conditions d’annulation."],"zh-tw":["日本高爾夫預約與付款","以書面確認球場、開球時間、付款時程及取消條件。"]},
};

// GA4 page views, 22 Nov – 19 Dec 2026. All locales grouped by journal slug.
const views: Record<string,number> = {"lost-and-found-tokyo":10,"nihonbashi-tokyo-half-day-itinerary":10,"play-golf-in-japan-as-a-visitor":8};
export function journalInfo(a: Article, lang: Lang) {
  const entry = entries[a.slug];
  const local = entry?.[lang];
  const count = views[a.slug] ?? 0;
  const pos = count ? 1 + Object.values(views).filter(v => v > count).length : 0;
  const tags = entry?.tags ?? ["travel" as const];
  return { name: local?.[0] ?? a.copy[lang]!.title, tip: local?.[1] ?? a.copy[lang]!.standfirst,
    tags: tags.map(k => labels[lang][k]), topic: tags[0], rank: pos <= 3 ? pos : 0 };
}
export function suggestions(article: Article, list: Article[], lang: Lang) {
  const preferred = [...(article.relatedArticles ?? [])];
  if (article.slug === "kyoto-station-to-kiyomizudera-bus") preferred.unshift("arashiyama-ninja-experience-with-kids");
  if (article.slug === "lost-and-found-tokyo") preferred.unshift("japan-atm-foreign-card-withdrawal-limits");
  if (article.slug === "nihonbashi-tokyo-half-day-itinerary") preferred.unshift("english-rakugo-tokyo-comparison");
  if (article.slug === "shinkansen-luggage-rules") preferred.unshift("lost-and-found-tokyo", "kansai-airport-to-namba-icoca");
  if (article.slug === "when-to-visit-seasons") preferred.unshift("shiratani-unsuikyo-hike-yakushima", "shinkansen-luggage-rules", "yuki-onsen-day-trip-from-hiroshima");
  if (article.slug === "yuki-onsen-day-trip-from-hiroshima") preferred.unshift("shiratani-unsuikyo-hike-yakushima");
  // The seasonal guide is available only in some languages. Prefer a
  // relevant local guide when it cannot be offered in the reader's language.
  if (!list.some(a => a.slug === "when-to-visit-seasons")) {
    const slot = preferred.indexOf("when-to-visit-seasons");
    if (slot >= 0 && article.slug === "shiratani-unsuikyo-hike-yakushima") preferred[slot] = "shinkansen-luggage-rules";
    if (slot >= 0 && article.slug === "kansai-airport-to-namba-icoca") preferred[slot] = "choosing-tea-ceremony-kyoto";
  }
  const origin = journalInfo(article,lang);
  function score(a: Article) {
    const index = preferred.indexOf(a.slug);
    if (index >= 0) return 100-index;
    const meta = journalInfo(a,lang);
    return (origin.topic === meta.topic ? 8 : 0) +
      (article.experiences.some(e=>a.experiences.includes(e)) ? 4 : 0) +
      meta.tags.filter(k=>origin.tags.includes(k)).length;
  }
  return list.filter(a=>a.slug!==article.slug).sort((a,b)=>score(b)-score(a)).slice(0,Math.max(3,preferred.length));
}
