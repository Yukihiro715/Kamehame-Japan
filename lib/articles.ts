// Editorial articles (the Journal).
//
// Articles live here as data rather than in a CMS: there is no editor to log
// into, and adding one is a pull request. See docs/CONTENT.md for how a new
// article gets written and published.
//
// Every article is optional. With the list empty, the home page and experience
// pages simply omit their article sections — nothing renders half-built.

import { catalogFor } from "@/lib/catalog";
import type { Lang } from "@/lib/i18n";
import { GOLF_ARTICLES } from "@/lib/golf-articles";

export interface Article {
  slug: string;
  /** Publication date, ISO. Sorting and display both use it. */
  date: string;
  /** Reading time in minutes, written by hand — we do not estimate it. */
  minutes: number;
  /** Catalog slugs this article belongs with, for the related-reading block.
   *  An article is published only while at least one of them is on the site
   *  (lib/catalog.ts PLACEHOLDERS_PUBLISHED), so a piece written around an
   *  experience we no longer list disappears with it. */
  experiences: string[];
  /** Hero image, site-root-relative. */
  img: string;
  alt: string;
  /** Editorial context is explicit; no invented individual author or guest testimonial. */
  editorial?: { author: string; note: string; imageCaption: string };
  relatedArticles?: string[];
  comparison?: { category: string; city?: string };
  cta?: { label: string; href: string; text: string };
  /** Per-locale copy. An article renders only in the locales present here. */
  copy: Partial<Record<Lang, ArticleCopy>>;
}

export interface ArticleCopy {
  /** Optional localized image and booking copy. */
  alt?: string;
  cta?: Article["cta"];
  editorial?: Article["editorial"];
  title: string;
  /** One sentence: used on cards, in metadata and as the share description. */
  standfirst: string;
  /** Body paragraphs. A string starting with "## " becomes a subheading. */
  body: ArticleBlock[];
}

export type ArticleBlock = string
  | { type: "table"; caption: string; headings: string[]; rows: string[][] }
  | { type: "link"; text: string; label: string; href: string };

const ARTICLES: Article[] = [
  {
    slug: "tokyo-cooking-classes",
    date: "2026-12-13",
    minutes: 4,
    experiences: ["shibuya-ramen-class", "dotonbori-ramen-class"],
    img: "/images/ramen-noodle-machine.jpg",
    alt: "Rolling fresh ramen noodles near Shibuya",
    copy: {
      en: {
        title: "5 Tokyo Cooking Classes Compared: Sushi, Ramen and Soba",
        standfirst: "Compare prices for two and four guests, from a 90-minute ramen class near Shibuya to a Tsukiji market walk with sushi making and a private soba lesson.",
        alt: "Two guests rolling dough and catching freshly cut noodles at a hand-cranked machine",
        editorial: {"author":"KAMEHAME JAPAN","note":"We checked the providers’ published prices on 13 December 2026. KAMEHAME JAPAN handles bookings for the Shibuya class. This selection is not a ranking.","imageCaption":"Making noodles at the ramen class near Shibuya."},
        body: [
          "For two adults, these five Tokyo cooking classes cost ¥22,000 to ¥155,000 per person and take 90 minutes to four hours. Before choosing, decide what you want to make yourself and how many people will join you.",
          "You can fit three small bowls of ramen into a lunch break or spend a morning walking through Tsukiji and learning to shape nigiri. Group size can change which class costs less.",
          "## How much does a cooking class in Tokyo cost?",
          {"type":"table","caption":"Prices in Japanese yen for two or four adults","headings":["Experience","Minutes","Total for 2","Each, 2 guests","Total for 4","Each, 4 guests"],"rows":[["Baba Ramen · Ramen, gyoza & wagyu","120","¥44,000","¥22,000","¥88,000","¥22,000"],["KAMEHAME JAPAN · Three ramen styles","90","¥53,000","¥26,500","¥106,000","¥26,500"],["Tokyo Omakase Sushi Class · Tsukiji & sushi","210–240","¥60,000","¥30,000","¥80,000","¥20,000"],["Four Seasons · Ramen","90","¥84,500","¥42,250","¥169,000","¥42,250"],["Wabunka · Private soba","180","¥310,000","¥155,000","¥310,000","¥77,500"]]},
          "The table includes shared and private classes. We divided each group total by the number of adults, excluding travel and optional extras. Wabunka’s quote is for 11 am on 21 December 2026. Rates can vary by date and party size.",
          "## Make noodles and compare three bowls near Shibuya",
          "Knead flour and water into dough, roll it through a noodle machine and cut it into strands. Prepare chicken chashu and toppings, then boil the noodles and assemble three small bowls of tonkotsu, shoyu and miso ramen. Try each broth on its own first. Which would you order again once you taste it with the noodles?",
          "The 90-minute class runs in English for 1–16 guests, with hands-on cooking from age six. Ingredients, equipment, aprons, your meal and a drink are included. Sessions start at 11 am, 1:30 pm, 4 pm and 6:30 pm. For lunch, arrive at 10:45 am and finish around 12:30 pm, leaving the afternoon free for Harajuku.",
          {"type":"link","text":"","label":"Check availability near Shibuya","href":"/en/tokyo/shibuya-ramen-class/"},
          {"type":"link","text":"","label":"Visiting Osaka? See the Dotonbori class","href":"/en/osaka/dotonbori-ramen-class/"},
          "## Walk through Tsukiji and shape Edomae sushi",
          "Tokyo Omakase Sushi Class pairs a guided walk through Tsukiji Outer Market with a private lesson. Ask how the rice is seasoned and watch the sequence of hand movements that shapes a piece of nigiri. Tools, a work uniform and photos are included. For a 9 am start, keep your calendar clear until about 1 pm.",
          {"type":"link","text":"Official details ·","label":"Tokyo Omakase Sushi Class","href":"https://nontouristyexperience.com/faq/"},
          "## Learn to make soba with a master in Toranomon",
          "In Wabunka’s three-hour private workshop, Toranosuke Katayama teaches his own recipe for nihachi soba. Follow the dough from a blend of buckwheat and wheat flours to fine strands. An English-speaking guide is included. The class takes 1–20 guests, and participants must be at least ten to cook.",
          {"type":"link","text":"Official details ·","label":"Wabunka","href":"https://wabunka-lux.jp/experiences/en_toranosuke/"},
          "## Make ramen at a hotel in Marunouchi",
          "Four Seasons Hotel Tokyo at Marunouchi offers a 90-minute session covering the cooking process. It runs year-round, with the start time arranged through the hotel. For two, the hotel experience costs ¥84,500, or ¥31,500 more than the Shibuya class of the same length.",
          {"type":"link","text":"Official details ·","label":"Four Seasons","href":"https://www.fourseasons.com/tokyo/dining/culinary-experiences/culinary-activities/ramen-making/"},
          "## Make ramen, fold gyoza and grill wagyu in one evening",
          "Baba Ramen’s evening class runs from 5 to 7 pm. Make broth and noodles, fold dumplings and grill A5 wagyu on a hot iron plate. Pick this dinner session if you want to cook several dishes. For a side-by-side tasting of three ramen styles, choose Shibuya.",
          {"type":"link","text":"Official details ·","label":"Baba Ramen","href":"https://www.babaramen.com/book-experience"},
          "## How does the price change for four guests?",
          "For two, the Shibuya class costs ¥7,000 less in total than the Tsukiji sushi class. For four, the sushi class costs ¥26,000 less. When a private lesson catches your eye, check the quote for your exact party size.",
          "## Questions before booking",
          "Can children join? Children under six can watch with a parent near Shibuya. At Wabunka’s soba workshop, register children under ten separately as observers.",
          "Do I need Japanese or cooking experience? The instructor near Shibuya guides beginners in English from the first step. Ask about dietary needs before booking. Vegetarian and vegan menus are separate plans.",
          {"type":"link","text":"","label":"Compare ramen classes in Tokyo and Osaka","href":"/en/ramen/"},
        ],
      },
      es: {
        title: "5 clases de cocina en Tokio: precios de sushi, ramen y soba",
        standfirst: "Compara el precio para dos y cuatro personas y el tiempo que necesitas para hacer ramen en Shibuya, preparar sushi tras visitar Tsukiji o aprender a hacer soba.",
        alt: "Dos participantes pasan la masa por una máquina manual para cortar los fideos",
        editorial: {"author":"KAMEHAME JAPAN","note":"Precios oficiales consultados el 13 de diciembre de 2026. KAMEHAME JAPAN gestiona las reservas del taller de Shibuya. El orden no indica una clasificación.","imageCaption":"Preparación de fideos cerca de Shibuya."},
        body: [
          "Si viajáis en pareja, estas cinco clases de cocina en Tokio cuestan entre 22.000 y 155.000 yenes por persona y duran de 90 minutos a cuatro horas. Para elegir, pensad qué queréis preparar con vuestras propias manos y cuántos vais a participar.",
          "En el tiempo de una comida podéis probar tres tipos de ramen. Con una mañana libre, podéis recorrer el mercado de Tsukiji antes de aprender a dar forma al nigiri. El tamaño del grupo también influye en qué clase sale mejor de precio.",
          "## ¿Cuánto cuesta una clase de cocina en Tokio?",
          {"type":"table","caption":"Precios en yenes para dos o cuatro adultos","headings":["Experiencia","Minutos","Total para 2","Por persona (2)","Total para 4","Por persona (4)"],"rows":[["Baba Ramen · Ramen, gyozas y wagyu","120","¥44.000","¥22.000","¥88.000","¥22.000"],["KAMEHAME JAPAN · Tres tipos de ramen","90","¥53.000","¥26.500","¥106.000","¥26.500"],["Tokyo Omakase Sushi Class · Tsukiji y sushi","210–240","¥60.000","¥30.000","¥80.000","¥20.000"],["Four Seasons · Ramen","90","¥84.500","¥42.250","¥169.000","¥42.250"],["Wabunka · Soba en privado","180","¥310.000","¥155.000","¥310.000","¥77.500"]]},
          "Incluimos clases compartidas y privadas. Dividimos el total entre los adultos, sin transporte ni extras opcionales. El precio de Wabunka corresponde al 21 de diciembre de 2026 a las 11:00 y puede cambiar según la fecha y el número de personas.",
          "## Tres tipos de ramen con fideos caseros cerca de Shibuya",
          "Amasa harina y agua, estira la masa con una máquina y córtala en tiras. Prepara el chashu de pollo y las guarniciones, cuece los fideos y monta tres cuencos pequeños de ramen tonkotsu, shoyu y miso. Prueba primero cada caldo solo y luego con los fideos. ¿Cuál volverías a pedir?",
          "La clase en inglés dura 90 minutos y admite entre 1 y 16 personas. Se puede cocinar a partir de los 6 años. Incluye ingredientes, utensilios, delantal, comida y una bebida. Los turnos empiezan a las 11:00, 13:30, 16:00 y 18:30. Si llegas a las 10:45 para el primero, terminarás hacia las 12:30 y tendrás la tarde libre para visitar Harajuku.",
          {"type":"link","text":"","label":"Consultar disponibilidad cerca de Shibuya","href":"/es/tokyo/shibuya-ramen-class/"},
          {"type":"link","text":"","label":"Ver la clase de Dotonbori en Osaka","href":"/es/osaka/dotonbori-ramen-class/"},
          "## Un paseo por Tsukiji y una clase de sushi al estilo Edomae",
          "Tokyo Omakase Sushi Class combina una visita guiada al mercado exterior de Tsukiji con una clase privada. Pregunta cómo se aliña el arroz y observa los movimientos de las manos al formar un nigiri. Incluye utensilios, uniforme y fotos. Si empiezas a las 9:00, reserva la mañana hasta las 13:00.",
          {"type":"link","text":"Información oficial ·","label":"Tokyo Omakase Sushi Class","href":"https://nontouristyexperience.com/faq/"},
          "## Soba con un maestro en Toranomon",
          "En este taller privado de tres horas de Wabunka, Toranosuke Katayama enseña su propia receta de soba nihachi. Aprenderás a transformar una mezcla de harina de trigo sarraceno y de trigo en fideos finos. Incluye guía en inglés y admite de 1 a 20 participantes. La edad mínima para cocinar es de 10 años.",
          {"type":"link","text":"Información oficial ·","label":"Wabunka","href":"https://wabunka-lux.jp/experiences/en_toranosuke/"},
          "## Ramen en un hotel de Marunouchi",
          "El Four Seasons Hotel Tokyo at Marunouchi ofrece una clase de 90 minutos en la que participas en todo el proceso de elaboración. Se organiza durante todo el año y la hora se acuerda con el hotel. Para dos cuesta 84.500 yenes, 31.500 más que la clase de la misma duración cerca de Shibuya.",
          {"type":"link","text":"Información oficial ·","label":"Four Seasons","href":"https://www.fourseasons.com/tokyo/dining/culinary-experiences/culinary-activities/ramen-making/"},
          "## Ramen, gyozas y wagyu para cenar",
          "En Baba Ramen, de 17:00 a 19:00, se prepara el caldo, se hacen los fideos, se cierran las gyozas y se cocina wagyu A5 a la plancha. Es una buena opción para preparar varios platos en una sola sesión. Para comparar tres caldos, elige Shibuya.",
          {"type":"link","text":"Información oficial ·","label":"Baba Ramen","href":"https://www.babaramen.com/book-experience"},
          "## ¿Qué cambia al viajar en grupo?",
          "Para dos, el ramen de Shibuya cuesta en total 7.000 yenes menos que el sushi de Tsukiji. Para cuatro, el sushi sale 26.000 yenes más barato. Consulta siempre la tarifa privada para el número exacto de participantes.",
          "## Preguntas antes de reservar",
          "¿Pueden ir los niños? En Shibuya, los menores de 6 años pueden observar junto a un progenitor. En el taller de soba de Wabunka hay que inscribir por separado a los menores de 10 años como observadores.",
          "¿Hace falta hablar japonés o saber cocinar? En Shibuya, el instructor guía a los principiantes en inglés desde el primer paso. Consulta las necesidades alimentarias antes de reservar. Los menús vegetarianos y veganos se ofrecen en planes aparte.",
          {"type":"link","text":"","label":"Comparar las clases de ramen de Tokio y Osaka","href":"/es/ramen/"},
        ],
      },
      ja: {
        title: "東京で体験したい日本料理教室5選｜寿司・ラーメン・そば打ちの料金と内容を比較",
        standfirst: "東京の料理教室5件を大人2名・4名の総額で比較。90分で3種類のラーメンを作る教室から、築地散策付きの寿司作り、職人に学ぶ貸切そば打ちまで紹介します。",
        alt: "製麺機で生地を伸ばし、切りたての麺を受け取る参加者",
        editorial: {"author":"KAMEHAME JAPAN","note":"2026年12月13日に各社の公式情報を確認しました。KAMEHAME JAPANは渋谷周辺のラーメン教室の予約を取り扱っています。掲載順はランキングではありません。","imageCaption":"渋谷周辺のラーメン教室での製麺風景。"},
        body: [
          "東京で料理教室に参加するなら、まず「自分で何を作りたいか」と「何人で行くか」を決めてみましょう。今回選んだ5件は、大人2名なら1人22,000〜155,000円。所要時間は90分から約4時間です。",
          "同じ2人旅でも、昼食を兼ねて製麺から食べ比べまで楽しむか、半日かけて市場を歩き、寿司を握るかで旅程は変わります。まずは時間と予算を比べてみましょう。",
          "## 東京の料理体験はいくら？",
          {"type":"table","caption":"大人2名・4名の参加料金（日本円）","headings":["料理体験","時間（分）","2名総額","1人分（2名時）","4名総額","1人分（4名時）"],"rows":[["Baba Ramen · ラーメン・餃子・和牛","120","¥44,000","¥22,000","¥88,000","¥22,000"],["KAMEHAME JAPAN · ラーメン3種","90","¥53,000","¥26,500","¥106,000","¥26,500"],["Tokyo Omakase Sushi Class · 築地と寿司","210–240","¥60,000","¥30,000","¥80,000","¥20,000"],["Four Seasons · ラーメン","90","¥84,500","¥42,250","¥169,000","¥42,250"],["Wabunka · 貸切そば打ち","180","¥310,000","¥155,000","¥310,000","¥77,500"]]},
          "通常のグループ体験と貸切を含みます。1人分は総額を参加人数で割った金額です。交通費や追加オプションは含みません。Wabunkaは2026年12月21日11時の予約画面で確認した参考料金で、日程や人数により変わります。",
          "## 渋谷周辺で麺から作る、3種類のラーメン",
          "小麦粉と水をこね、製麺機で生地を伸ばして麺に切ります。鶏チャーシューや具材を用意したら、自分で麺を茹でて豚骨・醤油・味噌のミニラーメンを仕上げます。最初のひと口はスープだけ、次は麺と一緒に。どの味が一番印象に残るでしょうか。",
          "英語で進む90分の教室で、通常は1〜16名、調理は6歳から。食材・器具・エプロン・試食・飲み物が含まれます。開始は11時、13時30分、16時、18時30分。11時の回なら10時45分に到着し、12時30分ごろに食べ終えて午後は原宿へ向かえます。",
          {"type":"link","text":"","label":"渋谷周辺のラーメン教室で空き状況を確認","href":"/ja/tokyo/shibuya-ramen-class/"},
          {"type":"link","text":"","label":"大阪でも体験するなら道頓堀の教室へ","href":"/ja/osaka/dotonbori-ramen-class/"},
          "## 築地場外市場を歩き、江戸前寿司を握る",
          "貸切のTokyo Omakase Sushi Classは築地場外市場の案内付き。シャリにどう味を付け、指をどう動かして形を整えるのか。講師に質問しながら握りを練習できます。道具や調理着、体験中の撮影も料金に含まれます。午前9時開始なら、昼過ぎまで空けておきましょう。",
          {"type":"link","text":"公式情報 ·","label":"Tokyo Omakase Sushi Class","href":"https://nontouristyexperience.com/faq/"},
          "## 虎ノ門で職人に学ぶ、貸切のそば打ち",
          "Wabunkaの3時間の貸切体験では、そば職人の片山虎之介氏に教わりながら、独自の配合で二八そばを打ちます。そば粉と小麦粉を合わせた生地が、細い麺に変わるまでをじっくり学べます。英語ガイド付きで1〜20名に対応し、調理への参加は10歳からです。",
          {"type":"link","text":"公式情報 ·","label":"Wabunka","href":"https://wabunka-lux.jp/experiences/en_toranosuke/"},
          "## 丸の内のホテルでラーメン作り",
          "フォーシーズンズホテル丸の内 東京のラーメン作りは、調理の一連の工程に参加できる90分の体験です。通年開催で、開始時刻はホテルに相談します。2名の総額は84,500円。同じ90分の渋谷周辺の教室とは2人で31,500円の差があります。",
          {"type":"link","text":"公式情報 ·","label":"Four Seasons","href":"https://www.fourseasons.com/tokyo/dining/culinary-experiences/culinary-activities/ramen-making/"},
          "## 夜の2時間でラーメン・餃子・和牛を楽しむ",
          "Baba Ramenの夜のクラスは17〜19時。スープや麺を作り、餃子を包み、A5和牛を鉄板で焼きます。3種類のスープを比べるより、一度にいくつかの料理を作って夕食にしたい人に向いています。",
          {"type":"link","text":"公式情報 ·","label":"Baba Ramen","href":"https://www.babaramen.com/book-experience"},
          "## 2人旅と4人旅で、選び方はどう変わる？",
          "2名なら渋谷のラーメン作りは築地の寿司作りより合計7,000円安く、4名では逆に寿司作りが26,000円安くなります。貸切プランを検討するときは、旅行する人数で総額を確認するのがポイントです。",
          "## 予約前によくある質問",
          "子どもも参加できる？　渋谷周辺では6歳未満は保護者と見学できます。Wabunkaのそば打ちでは10歳未満は見学者として別途登録します。",
          "日本語や料理経験は必要？　渋谷周辺の教室は英語で、生地作りから講師の説明に沿って進められます。食事制限がある場合は予約前に相談しましょう。ベジタリアンやヴィーガン向けは別プランです。",
          {"type":"link","text":"","label":"東京と大阪のラーメン作り体験を比較","href":"/ja/ramen/"},
        ],
      },
      fr: {
        title: "5 cours de cuisine à Tokyo : tarifs et durée des ateliers de sushi, ramen et soba",
        standfirst: "Comparez le budget à deux et à quatre pour préparer trois ramen à Shibuya, découvrir Tsukiji avant un cours de sushi ou apprendre à faire des soba.",
        alt: "Deux participants passent la pâte au laminoir et recueillent les nouilles fraîches",
        editorial: {"author":"KAMEHAME JAPAN","note":"Tarifs officiels relevés le 13 décembre 2026. KAMEHAME JAPAN gère les réservations de l’atelier de Shibuya. L’ordre de présentation ne constitue pas un classement.","imageCaption":"Préparation des nouilles près de Shibuya."},
        body: [
          "À deux, comptez entre 22 000 et 155 000 yens par personne pour ces cinq cours de cuisine à Tokyo. Ils durent de 90 minutes à quatre heures. Pour choisir, demandez-vous quels gestes vous voulez apprendre et combien de personnes vous accompagneront.",
          "Le temps d’un déjeuner, vous pouvez comparer trois bols de ramen. Avec une matinée devant vous, vous pouvez aussi explorer Tsukiji avant de façonner vos premiers nigiri. Le choix le plus économique change selon la taille du groupe.",
          "## Combien coûte un cours de cuisine à Tokyo ?",
          {"type":"table","caption":"Tarifs en yens pour deux ou quatre adultes","headings":["Atelier","Minutes","Total à 2","Par pers. à 2","Total à 4","Par pers. à 4"],"rows":[["Baba Ramen · Ramen, gyoza et wagyu","120","¥44 000","¥22 000","¥88 000","¥22 000"],["KAMEHAME JAPAN · Trois ramen","90","¥53 000","¥26 500","¥106 000","¥26 500"],["Tokyo Omakase Sushi Class · Tsukiji et sushi","210–240","¥60 000","¥30 000","¥80 000","¥20 000"],["Four Seasons · Ramen","90","¥84 500","¥42 250","¥169 000","¥42 250"],["Wabunka · Soba en privé","180","¥310 000","¥155 000","¥310 000","¥77 500"]]},
          "La sélection comprend des cours collectifs et privés. Le tarif individuel correspond au total divisé par le nombre d’adultes, hors transport et options. Le tarif de Wabunka a été relevé pour le 21 décembre 2026 à 11 h. Il peut varier selon la date et l’effectif.",
          "## Préparer des nouilles et comparer trois ramen près de Shibuya",
          "Pétrissez la farine avec de l’eau, passez la pâte au laminoir et découpez les nouilles. Préparez le chashu de poulet et les garnitures, puis faites cuire les nouilles pour composer trois petits bols de ramen tonkotsu, shoyu et miso. Goûtez chaque bouillon seul, puis avec les nouilles. Lequel commanderiez-vous à nouveau ?",
          "Ce cours en anglais de 90 minutes accueille 1 à 16 personnes. On cuisine dès 6 ans. Ingrédients, ustensiles, tablier, repas et boisson sont compris. Les séances débutent à 11 h, 13 h 30, 16 h et 18 h 30. En arrivant à 10 h 45 pour la première séance, vous terminerez vers 12 h 30 et pourrez passer l’après-midi à Harajuku.",
          {"type":"link","text":"","label":"Voir les disponibilités près de Shibuya","href":"/fr/tokyo/shibuya-ramen-class/"},
          {"type":"link","text":"","label":"Découvrir l’atelier de Dotonbori à Osaka","href":"/fr/osaka/dotonbori-ramen-class/"},
          "## Parcourir Tsukiji et façonner des sushi de style Edomae",
          "Tokyo Omakase Sushi Class associe une visite guidée du marché extérieur de Tsukiji à un cours privé. Découvrez comment assaisonner le riz et observez les gestes qui donnent sa forme au nigiri. Les ustensiles, la tenue et les photos sont compris. Pour un départ à 9 h, prévoyez d’être libre jusqu’à 13 h environ.",
          {"type":"link","text":"Site officiel ·","label":"Tokyo Omakase Sushi Class","href":"https://nontouristyexperience.com/faq/"},
          "## Apprendre à faire des soba avec un maître à Toranomon",
          "Pendant cet atelier privé de trois heures proposé par Wabunka, Toranosuke Katayama partage sa recette de soba nihachi. Vous apprendrez à transformer un mélange de farines de sarrasin et de blé en fines nouilles. Un guide anglophone accompagne le groupe de 1 à 20 personnes. Il faut avoir 10 ans pour cuisiner.",
          {"type":"link","text":"Site officiel ·","label":"Wabunka","href":"https://wabunka-lux.jp/experiences/en_toranosuke/"},
          "## Cuisiner des ramen dans un hôtel de Marunouchi",
          "Au Four Seasons Hotel Tokyo at Marunouchi, vous participez aux étapes de préparation des ramen en 90 minutes. L’atelier se tient toute l’année, à une heure à convenir avec l’hôtel. À deux, il coûte 84 500 yens, soit 31 500 yens de plus que le cours de même durée près de Shibuya.",
          {"type":"link","text":"Site officiel ·","label":"Four Seasons","href":"https://www.fourseasons.com/tokyo/dining/culinary-experiences/culinary-activities/ramen-making/"},
          "## Préparer des ramen, des gyoza et du wagyu pour le dîner",
          "De 17 h à 19 h, le cours du soir de Baba Ramen vous propose de préparer le bouillon et les nouilles, de plier les gyoza et de saisir du wagyu A5 sur une plaque en fer. Une bonne occasion de cuisiner plusieurs plats. Pour comparer trois bouillons, préférez Shibuya.",
          {"type":"link","text":"Site officiel ·","label":"Baba Ramen","href":"https://www.babaramen.com/book-experience"},
          "## À deux ou à quatre, quel atelier revient le moins cher ?",
          "À deux, le cours de ramen à Shibuya coûte au total 7 000 yens de moins que celui de sushi à Tsukiji. À quatre, le cours de sushi revient à 26 000 yens de moins. Demandez le prix d’un cours privé pour votre effectif exact.",
          "## Questions avant de réserver",
          "Les enfants peuvent-ils venir ? À Shibuya, les moins de 6 ans peuvent observer avec un parent. Pour les soba chez Wabunka, inscrivez séparément les moins de 10 ans comme observateurs.",
          "Faut-il parler japonais ou savoir cuisiner ? À Shibuya, les débutants sont guidés en anglais dès le pétrissage. Précisez vos contraintes alimentaires avant la réservation. Les menus végétariens et végétaliens font l’objet de formules distinctes.",
          {"type":"link","text":"","label":"Comparer les cours de ramen à Tokyo et Osaka","href":"/fr/ramen/"},
        ],
      },
      "zh-tw": {
        title: "東京料理體驗 5 選｜壽司、拉麵與手打蕎麥麵的費用與時間比較",
        standfirst: "兩人同行和四人出遊，費用差多少？從澀谷附近的三款拉麵體驗、築地市場散步與壽司課，到包場手打蕎麥麵，一次比較東京五堂料理課。",
        alt: "兩位學員用手搖製麵機壓麵，接住剛切好的麵條",
        editorial: {"author":"KAMEHAME JAPAN","note":"編輯團隊於 2026 年 12 月 13 日查閱各業者的官方資訊。KAMEHAME JAPAN 提供澀谷附近拉麵教室的預約服務。本文依體驗內容介紹，順序不代表排名。","imageCaption":"澀谷附近拉麵教室的製麵過程。"},
        body: [
          "東京料理課要花多少錢？這次挑選的五堂課，兩位成人同行時每人約 22,000 至 155,000 日圓，體驗時間從 90 分鐘到 4 小時。挑選前可以先想想，自己最想動手做哪個步驟，以及有幾個人同行。",
          "利用午餐時間就能做出三款拉麵。如果有一整個上午，也可以先逛築地場外市場，再學做握壽司。同行人數不同，划算的選擇也會變。",
          "## 東京料理體驗要多少錢？",
          {"type":"table","caption":"兩位與四位成人的費用比較（單位為日圓）","headings":["體驗","分鐘","2 人總價","2 人時每人","4 人總價","4 人時每人"],"rows":[["Baba Ramen · 拉麵、煎餃與和牛","120","¥44,000","¥22,000","¥88,000","¥22,000"],["KAMEHAME JAPAN · 三款拉麵","90","¥53,000","¥26,500","¥106,000","¥26,500"],["Tokyo Omakase Sushi Class · 築地與壽司","210–240","¥60,000","¥30,000","¥80,000","¥20,000"],["Four Seasons · 拉麵","90","¥84,500","¥42,250","¥169,000","¥42,250"],["Wabunka · 包場蕎麥麵","180","¥310,000","¥155,000","¥310,000","¥77,500"]]},
          "表中包含一般團體課及包場課程。每人費用為總價除以參加人數，不含交通及加購項目。Wabunka 的參考價格取自 2026 年 12 月 21 日上午 11 時的場次，實際費用依日期及人數而異。",
          "## 在澀谷附近從揉麵開始，一次品嚐三款拉麵",
          "把麵粉和水揉成麵糰，用製麵機壓平、切成麵條。備好雞肉叉燒和配料後，親手煮麵，完成豚骨、醬油和味噌三小碗拉麵。先嚐一口湯，再搭配麵條試試看，哪一款讓你最想再點一碗？",
          "課程以英語進行，約 90 分鐘，通常接受 1 至 16 人報名，滿 6 歲即可動手做。費用包含食材、器具、圍裙、餐點及一杯飲料。開課時間為 11:00、13:30、16:00 和 18:30。選上午場可在 10:45 抵達，約 12:30 結束，下午再到原宿逛街。",
          {"type":"link","text":"","label":"查詢澀谷附近拉麵課程的空位","href":"/zh-tw/tokyo/shibuya-ramen-class/"},
          {"type":"link","text":"","label":"到大阪旅行？看看道頓堀的拉麵教室","href":"/zh-tw/osaka/dotonbori-ramen-class/"},
          "## 從築地場外市場走進江戶前壽司的世界",
          "Tokyo Omakase Sushi Class 將築地場外市場導覽與包場壽司課結合。醋飯如何調味？手指如何施力才能讓壽司成形？練習握壽司時可以直接請教老師。費用含器具、工作服及課程攝影。若上午 9 時開始，建議將行程預留到下午 1 時左右。",
          {"type":"link","text":"官方資訊 ·","label":"Tokyo Omakase Sushi Class","href":"https://nontouristyexperience.com/faq/"},
          "## 在虎之門跟職人學做手打蕎麥麵",
          "Wabunka 的三小時包場體驗由蕎麥麵職人片山虎之介親自指導。依照他的配方，把蕎麥粉和小麥粉揉成麵糰，再做成細緻的二八蕎麥麵。附英語導覽，可預約 1 至 20 人，滿 10 歲即可參與製作。",
          {"type":"link","text":"官方資訊 ·","label":"Wabunka","href":"https://wabunka-lux.jp/experiences/en_toranosuke/"},
          "## 在丸之內的飯店體驗拉麵製作",
          "東京丸之內四季酒店全年提供 90 分鐘的拉麵體驗，學員可參與整個製作流程，開始時間需洽飯店。兩人合計 84,500 日圓，比同樣為 90 分鐘的澀谷附近課程多 31,500 日圓。",
          {"type":"link","text":"官方資訊 ·","label":"Four Seasons","href":"https://www.fourseasons.com/tokyo/dining/culinary-experiences/culinary-activities/ramen-making/"},
          "## 用兩小時做出拉麵、煎餃和鐵板和牛",
          "Baba Ramen 的晚間課程從 17:00 到 19:00。除了做湯底和麵條，還可以包餃子、用鐵板煎 A5 和牛。想親手做出多道菜當晚餐，可以選這堂課；想比較三種湯頭，則適合澀谷的體驗。",
          {"type":"link","text":"官方資訊 ·","label":"Baba Ramen","href":"https://www.babaramen.com/book-experience"},
          "## 兩人同行和四人出遊，哪堂課更划算？",
          "兩人同行時，澀谷拉麵課比築地壽司課合計少 7,000 日圓。四人同行時，反而是壽司課合計少 26,000 日圓。挑選包場課程時，記得依實際人數查詢總價。",
          "## 預約前常見問題",
          "小朋友可以同行嗎？澀谷附近的教室允許未滿 6 歲的孩子由家長陪同旁觀。Wabunka 的蕎麥麵課程需將未滿 10 歲的孩子另外登記為旁觀者。",
          "不會日文或沒有下廚經驗也可以嗎？澀谷附近的教室從揉麵開始就有英語指導，適合初學者。如有飲食限制，請在預約前確認，蔬食和純素餐點另有專屬方案。",
          {"type":"link","text":"","label":"比較東京與大阪的拉麵體驗","href":"/zh-tw/ramen/"},
        ],
      },
    },
  },
  ...GOLF_ARTICLES,
  {
    slug: "choosing-kendo-experience-japan",
    date: "2026-11-17",
    minutes: 3,
    experiences: ["nihonbashi-kendo-experience", "nihonbashi-bushido-experience"],
    img: "/og/nihonbashi-kendo-experience.jpg",
    alt: "Kendo practice in Japan",
    comparison: {"category": "kendo"},
    copy: {
      en: {
        title: "Choosing a kendo experience in Japan: location, language and age requirements",
        standfirst: "Compare the currently listed kendo experiences by city, duration, language, age requirements and starting price.",
        body: ["## Start with the session you want", "A sword demonstration, formal kata and a class wearing protective armour can be different experiences. Read what you will do on the selected page rather than choosing from the word “samurai” alone.", "## Check the requirements for your party", "Read the age requirements and language support for each session. Tell us the ages of children, whether anyone will watch without participating, and any mobility needs before booking.", "## Plan the journey and the total", "The comparison below uses our current listings. Starting prices are for the stated party size; private sessions, extra services and your journey can change the total. Open each page for inclusions, access from stations and hotels, and cancellation conditions."],
      },
      ja: {
        title: "日本の剣道体験の選び方：場所・対応言語・対象年齢で比較",
        standfirst: "現在掲載中の剣道体験を、都市・所要時間・対応言語・対象年齢・基本料金で比較します。",
        body: ["## 体験で何をするかを先に決める", "演武の見学、日本剣道形、防具を着けて行う稽古は内容が異なります。「サムライ」という名称だけで選ばず、各ページの体験内容をご確認ください。", "## 参加する方の条件を確認する", "対象年齢と対応言語を確認してください。お子様の年齢、見学のみの方の有無、移動や動作に配慮が必要な点は、ご予約前にお知らせください。", "## 移動と総額をあわせて考える", "下の比較表は現在の掲載情報に連動しています。基本料金は記載の人数条件に基づきます。貸切や追加サービス、会場への交通費で総額は変わります。各体験ページで、含まれるもの・駅やホテルからのアクセス・キャンセル条件をご確認ください。"],
      },
      es: {
        title: "Cómo elegir una experiencia de kendo en Japón",
        standfirst: "Compare ciudad, duración, idioma, edad y precio de las experiencias de kendo publicadas.",
        body: ["## Compare el contenido", "Una demostración, las formas kata y una clase con armadura pueden ser actividades diferentes. Lea el programa de cada página.", "## Confirme los requisitos", "Compruebe la edad y el idioma. Indique las edades de los niños, los acompañantes que solo observan y las necesidades de movilidad antes de reservar.", "## Planifique el coste total", "La tabla refleja las fichas actuales. Abra cada página para comprobar las condiciones del precio, las inclusiones, el acceso y la cancelación."],
      },
      fr: {
        title: "Choisir une expérience de kendo au Japon",
        standfirst: "Comparez la ville, la durée, la langue, l’âge et le tarif des activités publiées.",
        body: ["## Comparez le programme", "Une démonstration, les formes kata et un cours avec armure peuvent être des activités différentes. Consultez le programme de chaque page.", "## Vérifiez les conditions", "Vérifiez l’âge et la langue. Indiquez l’âge des enfants, les accompagnateurs spectateurs et les besoins de mobilité avant la réservation.", "## Prévoyez le coût total", "Le tableau reprend les fiches actuelles. Ouvrez chaque page pour vérifier les conditions tarifaires, les prestations incluses, l’accès et l’annulation."],
      },
      "zh-tw": {
        title: "日本劍道體驗怎麼選：比較地點、語言與年齡",
        standfirst: "比較目前刊登的劍道體驗，包括城市、時間、語言、年齡及起始價格。",
        body: ["## 先比較體驗內容", "演武觀賞、劍道形與穿著護具的練習可能是不同活動。請閱讀各頁面的實際內容。", "## 確認參加條件", "確認年齡限制與語言。預訂前請告知兒童年齡、僅觀看的陪同者，以及行動方面的需求。", "## 一起規劃交通與總額", "下表連動目前刊登資訊。請開啟各頁面確認價格人數條件、包含項目、交通與取消條件。"],
      },
    },
  },
  {
    slug: "choosing-tea-ceremony-kyoto",
    date: "2026-11-17",
    minutes: 3,
    experiences: ["kyoto-higashiyama-private-tea-ceremony", "kyoto-higashiyama-shared-tea-ceremony", "kyoto-higashiyama-annex-tea-ceremony"],
    img: "/images/tea-kyoto-annex-hero.jpg",
    alt: "Tea ceremony in Kyoto",
    comparison: {"category": "tea-ceremony", "city": "kyoto"},
    copy: {
      en: {
        title: "Choosing a tea ceremony in Kyoto: compare the session before the price",
        standfirst: "Compare the current Kyoto tea ceremony options, then check group size, language, clothing and access before you book.",
        body: [
          "## Private or shared tea ceremony in Higashiyama?",
          { type: "table", caption: "Two English-language tea ceremonies near Yasaka Pagoda", headings: ["Session", "Group", "Children", "What you do"], rows: [
            ["Private", "Your own group of 1–5", "Ages 4+", "45 minutes with the host, a seasonal sweet and two bowls of matcha"],
            ["Shared", "Up to 8 guests in the room", "Ages 6+", "45 minutes with other guests, a seasonal sweet and two bowls of matcha"],
          ] },
          "Both sessions offer optional kimono rental and dressing by arrangement. Check the price for your date and group size, as peak-season rates can apply.",
          { type: "link", text: "For a family with a four- or five-year-old, check the private session:", label: "Private tea ceremony prices and dates", href: "/en/kyoto/kyoto-higashiyama-private-tea-ceremony/" },
          { type: "link", text: "If you are comfortable joining other visitors, check the shared session:", label: "Shared tea ceremony prices and dates", href: "/en/kyoto/kyoto-higashiyama-shared-tea-ceremony/" },
          "## Decide what the visit should include", "Check the selected page for the tea session, clothing options and any other included activities. Do not assume that kimono rental or dressing is included because it appears in a photograph.", "## Match the session to your party", "Check age requirements, group size and language support. If sitting on the floor is difficult, tell us in advance so we can confirm the arrangement with the venue.", "## Check the location and final conditions", "Use the access section on each page to plan from your hotel or station. Some routes end at an area landmark; follow your booking confirmation for the actual meeting point. The table below reflects our current listings, and each page explains pricing and cancellation."],
      },
      ja: {
        title: "京都の茶道体験の選び方：料金の前に内容を比較",
        standfirst: "掲載中の京都の茶道体験を比較し、人数・言語・服装・アクセスを確認して選びます。",
        body: ["## 体験に含めたいことを決める", "茶道の内容、着物の選択肢、ほかに含まれる体験を各ページで確認してください。写真に写っているだけで、着物レンタルや着付けが料金に含まれるとは限りません。", "## 参加人数と条件をあわせる", "対象年齢、人数、対応言語を確認してください。正座が難しい場合は事前にお知らせいただき、会場に対応可否を確認します。", "## 場所と予約条件を確認する", "各ページのアクセス欄でホテルや駅からの移動をご確認ください。経路の目的地が周辺の目印の場合もあるため、実際の集合場所は予約確定の案内をご参照ください。下表は現在の掲載情報に連動し、各ページに料金とキャンセル条件を記載しています。"],
      },
      es: {
        title: "Cómo elegir una ceremonia del té en Kioto",
        standfirst: "Compare las opciones publicadas y revise idioma, grupo, vestimenta y acceso.",
        body: ["## Revise lo incluido", "No dé por incluido el alquiler de kimono solo porque aparezca en una foto. Consulte la descripción de la actividad elegida.", "## Considere a su grupo", "Compruebe la edad, el idioma y el tamaño del grupo. Si sentarse en el suelo resulta difícil, avísenos para consultar al recinto.", "## Confirme el encuentro y las condiciones", "La tabla refleja las fichas actuales. Algunas rutas terminan en un punto de referencia de la zona; siga su confirmación para llegar al encuentro real. Revise precios y cancelación en cada página."],
      },
      fr: {
        title: "Choisir une cérémonie du thé à Kyoto",
        standfirst: "Comparez les options publiées et vérifiez la langue, le groupe, la tenue et l’accès.",
        body: ["## Vérifiez les prestations", "Ne supposez pas que le kimono est inclus simplement parce qu’il figure sur une photo. Consultez la description de l’activité.", "## Tenez compte de votre groupe", "Vérifiez l’âge, la langue et la taille du groupe. Si vous avez du mal à vous asseoir au sol, prévenez-nous afin que nous consultions le lieu.", "## Confirmez le rendez-vous et les conditions", "Le tableau reprend les fiches actuelles. Certains itinéraires aboutissent à un repère du quartier ; suivez votre confirmation pour le rendez-vous exact. Consultez les tarifs et l’annulation sur chaque page."],
      },
      "zh-tw": {
        title: "京都茶道體驗怎麼選：先比較內容與條件",
        standfirst: "比較目前刊登的京都茶道選項，確認人數、語言、服裝與交通。",
        body: ["## 確認包含項目", "不能僅因照片出現和服，就假設包含租借或穿著服務。請查看所選活動的說明。", "## 配合同行者的條件", "請確認年齡、人數及語言。若不方便坐在地板上，請先告知，以便向會場確認安排。", "## 確認集合地點與預訂條件", "下表連動目前刊登資訊。有些交通路線只到附近地標，實際集合地點請依確認信指示。價格與取消條件請查看各頁面。"],
      },
    },
  },

  {
    slug: "booking-a-maiko-evening",
    date: "2026-08-20",
    minutes: 6,
    experiences: ["evening-with-geiko"],
    img: "/images/geiko-conversation.jpg",
    alt: "Guests laughing with a maiko over dinner in a private Kyoto room",
    copy: {
      en: {
        title: "How a maiko evening in Kyoto is actually arranged",
        standfirst:
          "Kyoto's teahouses do not take walk-ins, and the reason is older and more practical than mystique.",
        body: [
          "## What does a private maiko or geiko dinner cost for two?",
          "The Evening plan for two guests is ¥161,000 in the regular season or ¥179,000 in peak season, including tax, as published in November 2026. These are totals for the pair. The two-hour private experience includes a seasonal Kyoto meal, a geiko or maiko, dance, parlour games and an interpreter. Live shamisen or a second performer is available on the higher-priced plans.",
          "Send your date and party size to check availability. We confirm the price and booking terms before sending a payment link. The date is booked once you pay through that link.",
          { type: "link", text: "Check the current rates, seasonal dates and options before requesting your evening:", label: "Private geiko or maiko dinner in Kyoto", href: "/en/kyoto/evening-with-geiko/" },
          "The phrase you will read online is ichigen-san okotowari — no first-time guests. It gets translated as exclusivity, which makes it sound like a velvet rope. It is closer to a credit system.",
          "## Why introduction came first",
          "A teahouse in Kyoto's hanamachi does not present a bill at the end of the evening. It bills later, having also paid the geiko, the maiko, the kitchen and the musicians on your behalf. That only works if the house knows who is good for it. For three centuries the answer was introduction: someone the house already trusted vouched for you, and their trust extended to cover you.",
          "It was never about keeping people out for its own sake. It was about who carries the risk.",
          "## What that means for a visitor today",
          "It means you cannot simply turn up, and it means the date is not yours until the house says it is. When you send a request, the house has to check whether a geiko or maiko is free that evening — one host on The Evening, two on the Two Performers plan, plus a jikata for live shamisen if you have added one — and they are working artists with their own schedules, not staff on a rota. The house also decides who comes: we pass on a preference for a geiko or a maiko, but cannot promise it. That is the whole reason a maiko evening is booked on request rather than instantly confirmed.",
          "It also means the answer is sometimes no. A date we cannot hold is a date we tell you about, rather than quietly substituting something else.",
          "The sequence is the same every time. You send a request, which costs nothing. Within 24 hours we reply with whether the room is free, the price for your party and the conditions — that reply is not yet a booking. It becomes one when you accept by paying through the link we send, and the cancellation terms start from that moment. The house then secures your geiko or maiko.",
          "## What the evening is actually like",
          "Two hours, a private room for a party of two to forty, seasonal Kyoto cooking, and conversation with your host. The dance happens about halfway through and is performed close enough that you can hear the fabric move — to recorded music on The Evening, to live shamisen on the plans with a jikata. Then come the ozashiki games, which are simple, competitive and usually where the room relaxes.",
          "The part most guests do not expect is how ordinary the conversation is. Geiko and maiko are trained to host, which mostly means being interested in you. With an interpreter carrying both directions, that works exactly as it should.",
          "## Practical notes",
          "Requests close at 5:00 pm Japan time the day before, but 10 to 14 days ahead is the comfortable window: short-notice dates depend on a geiko or maiko being free, and the house places its formal request no later than 14 days before your date. Spring and autumn fill first. Pricing is per group rather than per person, set by party size (the table is on the experience page), so a party of four costs less each than a party of two; live shamisen or a second performer is a flat supplement whatever the size of the party. Tell us about allergies and children's ages when you request the date, not on the evening.",
        ],
      },
      ja: {
        title: "京都のお座敷は、どう手配されているのか",
        standfirst: "一見さんお断りは格式の話ではなく、もっと古くて実務的な理由があります。",
        body: [
          "「一見さんお断り」は、海外では exclusivity と訳されがちです。ロープで仕切られた場所のように聞こえますが、実態は与信の仕組みに近いものです。",
          "## なぜ紹介が前提だったのか",
          "花街のお茶屋は、その場でお勘定を出しません。芸妓・舞妓、料理、地方への支払いをいったん立て替えたうえで、後から請求します。これは、相手が誰かを店が知っていて初めて成り立ちます。三百年のあいだ、その答えが紹介でした。すでに信用のある人が身元を引き受け、その信用が客にも及ぶという形です。",
          "人を締め出すこと自体が目的だったわけではありません。誰がリスクを負うか、という話です。",
          "## いまの訪問者にとっての意味",
          "飛び込みでは入れない、ということです。そして日程は、店が「取れます」と言うまで確定しません。ご希望の日にちをいただいたら、受け入れ先がその晩に芸妓または舞妓を押さえられるかを確認します。基本の「お座敷」プランは1名、「出演者2名」プランは2名、生三味線を付けた場合は地方さんも加わります。相手はシフトで動く従業員ではなく、自分の予定を持った芸の人です。誰が来るかは受け入れ先が決めます。芸妓か舞妓かのご希望はお取り次ぎしますが、確約はできません。お座敷をリクエスト予約にしている理由は、ここにあります。",
          "したがって、お断りすることもあります。押さえられない日は、黙って別のものに差し替えず、そのままお伝えします。",
          "流れはいつも同じです。まずリクエストをお送りください(費用はかかりません)。24時間以内に、お部屋の空き・人数に応じた料金・条件をご返信しますが、この時点ではまだ予約は成立していません。お送りする決済リンクからお支払いいただいた時点で予約が確定し、キャンセル規定もそこから適用されます。そのうえで受け入れ先が芸妓または舞妓を手配します。",
          "## 当日の実際",
          "二時間、2〜40名で貸し切るお座敷、季節の京料理、そして会話です。舞は中ほどで、衣擦れが聞こえる距離で披露されます。「お座敷」プランは音源、地方さんが付くプランは生三味線です。そのあとのお座敷遊びは単純で、勝ち負けがあり、たいていここで座が和みます。",
          "多くのお客様が意外に思われるのは、会話がごく普通だということです。芸妓・舞妓はもてなしの訓練を受けており、それは要するに相手に関心を持つということです。通訳が双方向で入れば、そのまま機能します。",
          "## 実務的なこと",
          "前日の17時(日本時間)まで受け付けますが、直前は芸妓・舞妓の空き次第で、受け入れ先の正式な手配は遅くとも14日前に行われるため、10〜14日前が安心です。春と秋から先に埋まります。料金は1名あたりではなく人数ごとのグループ単位(料金表は体験ページに掲載)なので、4名なら1人あたりの負担は2名のときより下がります。生三味線や2人目の出演者は、人数にかかわらず定額の追加です。アレルギーやお子様の年齢は当日ではなく、ご依頼の時点でお知らせください。",
        ],
      },
    },
  },
  {
    slug: "sumo-morning-practice-etiquette",
    date: "2026-08-06",
    minutes: 5,
    experiences: ["sumo-morning-practice"],
    img: "/images/exp-sumo.jpg",
    alt: "Sumo wrestlers training in the ring of a Tokyo stable",
    copy: {
      en: {
        title: "What actually happens at sumo morning practice",
        standfirst:
          "Keiko is not a performance, and knowing the shape of it changes what you see.",
        body: [
          "A sumo stable is a house where wrestlers live, eat and train under one roof and a strict hierarchy. Morning practice — keiko — is the part of that life a visitor can sit in on, and it starts early because the rest of the day is built around it.",
          "## The order of the morning",
          "The lowest-ranked wrestlers are in the ring first, often before six. They sweep the dohyo, warm up and train hardest while the senior wrestlers are still sleeping or eating. As the morning goes on, rank rises. By the time the highest-ranked man steps in, the juniors have been at it for two hours and the room has quietly reorganised itself around him.",
          "If you watch only the last half hour you see the best bouts. If you watch the whole thing you see the society.",
          "## The drills, and why they look repetitive",
          "Shiko — the lifting and stamping of each leg — looks ceremonial and is in fact the foundation of everything: balance, hip strength, the ability to stay low. Suriashi is a sliding walk that never lifts the feet. Butsukari-geiko is the one that looks brutal: one wrestler drives into another's chest, over and over, while being pushed back.",
          "None of this is arranged for visitors. It would happen identically with the room empty.",
          "## How to behave",
          "Silence during training is not a suggestion. Your guide will translate in a whisper and will tell you when it is fine to speak. Sit as instructed; cushions are provided but you will be on tatami for up to ninety minutes, and legs do complain. No flash. Dress modestly.",
          "If the schedule allows, there is usually a short greeting afterwards. It is genuinely short — they have a day to get on with.",
          "## When it is not possible",
          "Practice follows the tournament calendar. During a basho and while stables travel, visits stop. That is not availability we can negotiate, which is why some weeks simply have no dates.",
        ],
      },
      ja: {
        title: "相撲の朝稽古で、実際に起きていること",
        standfirst: "稽古は見世物ではありません。その形を知っておくと、見えるものが変わります。",
        body: [
          "相撲部屋は、力士がひとつ屋根の下で寝起きし、食べ、厳しい序列の中で稽古する家です。朝稽古は、その暮らしの中で外の人間が同席できる唯一の部分で、一日全体がそこを軸に組まれているため早朝に始まります。",
          "## 朝の順序",
          "最初に土俵に上がるのは番付の低い力士で、六時前のこともあります。土俵を掃き、体を温め、上位の力士がまだ寝ているか食べている間にいちばん激しく稽古します。朝が進むにつれて番付が上がっていき、いちばん上の力士が土俵に入る頃には、若い衆は二時間動き続けており、部屋はその人を中心に静かに組み替わっています。",
          "最後の三十分だけ見れば、いちばん良い取組が見られます。全部見れば、この社会が見えます。",
          "## 稽古が同じことの繰り返しに見える理由",
          "四股——片脚ずつ上げて踏み下ろす——は儀式のように見えますが、実際にはすべての土台です。均衡、腰の強さ、低く構え続ける力。摺り足は足を上げずに滑るように進む歩き方です。ぶつかり稽古は荒っぽく見えるやつで、ひとりが相手の胸に何度も何度も当たっていき、押し返されます。",
          "どれも見学者のために整えられたものではありません。部屋が空でもまったく同じことが起きています。",
          "## 振る舞い方",
          "稽古中の静粛は「お願い」ではありません。ガイドは小声で通訳し、話してよい時を伝えます。指示された場所に座ってください。座布団はありますが、最大九十分ほど畳の上ですので、脚は文句を言います。フラッシュは不可、露出の少ない服装で。",
          "日程が許せば、稽古後に短いご挨拶があることが多いです。本当に短いものです。力士にはこれから一日があります。",
          "## 見学できない時",
          "稽古は本場所の日程に従います。場所中と巡業で部屋が留守の間、見学は止まります。これは交渉で動く空き状況ではないため、日程がまったく無い週があります。",
        ],
      },
    },
  },
  {
    slug: "why-edomae-sushi-tastes-different",
    date: "2026-07-23",
    minutes: 5,
    experiences: ["sushi-masterclass", "kyoto-sushi-class"],
    img: "/images/exp-sushi.jpg",
    alt: "Quiet hinoki-wood omakase sushi counter",
    copy: {
      en: {
        title: "Why Edo-mae sushi tastes different from the sushi you know",
        standfirst:
          "The techniques that define it were invented to solve a refrigeration problem, and survived because they taste better.",
        body: [
          "Edo-mae means \"in front of Edo\" — fish from the bay the city sat on. In the early nineteenth century that fish had to last a day without ice, in a hot, crowded city, sold from a stall to someone eating standing up.",
          "## Four answers to one problem",
          "Curing in salt draws water out and firms the flesh. A vinegar bath after it does the same and adds acidity. Marinating in soy — zuke — both preserves and seasons, which is why lean tuna is often darker and deeper-flavoured than you expect. Searing the skin over a flame kills surface bacteria and renders fat.",
          "Refrigeration arrived and none of these disappeared, because a chef who tried serving the same fish raw found it flatter.",
          "## The rice is doing more work than you think",
          "Shari is seasoned with vinegar, salt and sometimes sugar, and it is served at roughly body temperature. That is deliberate: warm rice against cool fish changes how the fat reads on the tongue. Cold rice mutes it.",
          "The shaping matters for the same reason. A nigiri should hold together between the counter and your mouth and then fall apart immediately. Press too hard and you get a brick. This is the part that takes people years and the part you will spend most of a masterclass on.",
          "## What to do at the counter",
          "Eat each piece when it is put down, not when you have finished talking. If it is already seasoned — and at a good counter most of it is — do not add soy. Fingers are fine.",
          "Ask questions. A chef who has closed his shop to teach six people is not being interrupted; he is being met halfway.",
        ],
      },
      ja: {
        title: "江戸前寿司の味が、知っている寿司と違う理由",
        standfirst: "江戸前を定義する技は冷蔵の問題を解くために生まれ、そのほうが旨いから残りました。",
        body: [
          "江戸前とは「江戸の前」、つまり街の面した湾で獲れた魚のことです。十九世紀初め、その魚は氷なしで一日もたせる必要がありました。暑く、人の多い街で、屋台から、立ったまま食べる人に売られていたのです。",
          "## ひとつの問題に、四つの答え",
          "塩で締めると水分が抜けて身が締まります。その後の酢洗いも同じ働きをし、酸味を加えます。醤油に漬ける——漬け——は保存と味付けを兼ねており、赤身が思ったより色が濃く味が深い理由はここにあります。皮目を炙ると表面の菌が死に、脂が溶けます。",
          "冷蔵庫が来ても、このどれも消えませんでした。同じ魚を生で出してみた職人は、味が平板になることに気づいたからです。",
          "## シャリは思っているより仕事をしている",
          "シャリは酢と塩、時に砂糖で味を付け、ほぼ人肌で出されます。これは意図的なもので、温かい飯と冷たい魚が合わさると、脂の舌への乗り方が変わります。冷たい飯はそれを鈍らせます。",
          "握りの形が大事なのも同じ理由です。握りは付け台から口までは崩れず、口に入った瞬間にほどけなければなりません。強く握れば塊になります。ここが人が何年もかける部分で、マスタークラスの大半をここに使うことになります。",
          "## 付け台での作法",
          "出された一貫は、話が終わってからではなく、出された時に食べてください。すでに味が付いている場合——良い店ではほとんどがそうです——醤油は足さないでください。手で食べて構いません。",
          "質問してください。六人に教えるために店を閉めた職人は、邪魔をされているのではありません。歩み寄られているのです。",
        ],
      },
    },
  },
  {
    slug: "when-to-visit-seasons",
    date: "2026-09-10",
    minutes: 6,
    experiences: ["kimono-higashiyama-walk", "kimono-photo-walk", "tea-ceremony-with-master", "evening-with-geiko"],
    img: "/images/city-kyoto.jpg",
    alt: "Lantern-lined Yasaka-dori street at dawn with the Yasaka pagoda",
    copy: {
      en: {
        title: "When to come: the honest version of Japan's seasons",
        standfirst: "Cherry blossom and autumn leaves are real, brief, and crowded. Here is what each part of the year actually offers.",
        body: [
          "Most first-time visitors book around two weeks a year. That is understandable, and it is also why those two weeks cost more, book out earlier and involve more elbows. The rest of the calendar is not a compromise.",
          "## Late March to mid-April",
          "Blossom. It is as good as the photographs and it lasts about ten days in any one place, with the date sliding a week or two either way. Kyoto's maiko evenings and kimono walks fill first. If these weeks are your only option, book the moment your flights are confirmed and treat the exact blossom timing as luck.",
          "## May to June",
          "Fresh green, warm days, and the crowds thin out after Golden Week ends in early May. Tea ceremony is at its most beautiful: the garden path is wet, the moss is at its brightest, the utensils change for the season. June brings the rainy season, which is gentler than it sounds and photographs well under a paper umbrella.",
          "## July to August",
          "Hot and humid, honestly. Morning experiences — sumo practice, an early sushi session — are the ones to book. Evening events come into their own; a maiko banquet starts at seven and the room is cool. Festival season means some venues change their hours.",
          "## Mid-October to late November",
          "The other famous window. Autumn colour arrives later than people expect — Kyoto peaks in the last two weeks of November — and lasts longer than blossom. High-season rates apply for the geiko evening from October. Kimono walks at lantern hour are at their best; the light goes early and the lanterns come on while the maples are still lit.",
          "## December to February",
          "Underrated. Cold, clear, quiet. Craft experiences that happen indoors — the forge, the sushi counter, the tea room, the nail studio — are unaffected, and you will have masters' attention that spring visitors do not get. Kimono are lined and warm. The New Year holidays close many venues from about 28 December to 4 January, so plan around them.",
          "## What we would do",
          "If you can choose, we would come in late May, early June, or late November. If you cannot, come when you can: every experience we sell works in every month, and we will tell you plainly if a specific date does not.",
        ],
      },
      ja: {
        title: "いつ来るべきか:日本の季節の正直な話",
        standfirst: "桜と紅葉は本物で、短く、混みます。一年のそれぞれの時期に、実際に何があるかをお伝えします。",
        body: [
          "初めて来る方の多くが、一年のうち二週間ほどに予約を集中させます。もっともなことですが、そのせいでその二週間は高く、早く埋まり、人混みが増えます。残りの月は妥協ではありません。",
          "## 三月下旬から四月中旬",
          "桜です。写真の通りで、一か所ではおよそ十日間、時期は前後に一、二週間ずれます。京都のお座敷と着物散策はここから埋まります。この時期しか選べないなら、航空券が確定した瞬間に予約し、桜の時期はご縁だと思ってください。",
          "## 五月から六月",
          "新緑、温かい日、そして五月初めのゴールデンウィークが終わると人が減ります。茶道がいちばん美しい季節です。露地は濡れ、苔は最も鮮やかで、道具は季節のものに変わります。六月は梅雨ですが、聞くほど厳しくなく、和傘の下ではよく写ります。",
          "## 七月から八月",
          "正直に言えば、暑くて蒸します。朝の体験——相撲の朝稽古、早い時間の寿司——を選んでください。夜の催しが本領を発揮します。お座敷は七時に始まり、部屋は涼しい。祭りの季節は、時間を変える受け入れ先があります。",
          "## 十月中旬から十一月下旬",
          "もう一つの有名な時期です。紅葉は思うより遅く来ます。京都のピークは十一月最後の二週間で、桜より長く持ちます。お座敷は十月から繁忙期料金です。灯りの頃の着物散策はここが最高で、日が早く落ち、楓がまだ照らされているうちに灯りがともります。",
          "## 十二月から二月",
          "過小評価されています。寒く、澄んで、静か。屋内で行う体験——鍛冶場、寿司の付け台、茶室、ネイルサロン——は影響を受けず、春の客には得られない師の注意を独り占めできます。着物は袷で暖かい。年末年始はおおむね十二月二十八日から一月四日まで多くの受け入れ先が閉まるので、避けて計画してください。",
          "## 私たちなら",
          "選べるなら、五月下旬、六月上旬、十一月下旬に来ます。選べないなら、来られる時に来てください。私たちが扱う体験はどの月でも成り立ちます。特定の日が難しい場合は、はっきりお伝えします。",
        ],
      },
    },
  },
  {
    slug: "tatami-rooms-what-to-know",
    date: "2026-09-02",
    minutes: 4,
    experiences: ["tea-ceremony-with-master", "evening-with-geiko", "kimono-higashiyama-walk", "sumo-morning-practice"],
    img: "/images/craft-hands.jpg",
    alt: "Tea ceremony host placing a tea bowl on tatami before seated guests",
    copy: {
      en: {
        title: "Tatami rooms: shoes, socks, sitting and the things nobody tells you",
        standfirst: "Half our experiences happen on a tatami floor. None of the etiquette is difficult, but knowing it beforehand lets you stop thinking about it.",
        body: [
          "A tatami room is a room floored with woven rush mats. The mats are soft, they mark easily, and they are cleaned by hand, which explains most of the rules that follow.",
          "## Shoes",
          "They come off at the step up into the room, never on the mat itself. You will see a step or a change in floor level: that is the line. Turn your shoes to face outward when you leave them; your guide will do it for you if you forget, and nobody will mind.",
          "## Socks",
          "Bare feet on tatami are considered a little unclean, so socks are the norm. White ones are appreciated at the tea room and are the one thing worth packing on purpose. Tights are fine. A hole in the toe is the only genuinely embarrassing outcome, and a spare pair in your bag prevents it.",
          "## Sitting",
          "Seiza — kneeling with your weight on your heels — is the formal position and it hurts everyone within about ten minutes, Japanese guests included. You will be invited to sit however is comfortable. Cross-legged is fine for men; women usually sit with legs to one side. Low stools and cushions are available at every venue we work with; ask, or your guide will.",
          "## Doorways and edges",
          "Do not step on the cloth border of a mat or the wooden sill of a sliding door. Both are structural and both are a little bit sacred. Step over them.",
          "## Bags and coats",
          "Off the mat if possible — on the step, or on a tray if one is offered. Large bags are best left at the entrance.",
          "## The one thing to actually remember",
          "Your guide has done this hundreds of times and will quietly cue everything above as it comes. The purpose of knowing it is not to perform correctly; it is so that you can watch the room instead of your feet.",
        ],
      },
      ja: {
        title: "畳の部屋:靴、靴下、座り方、そして誰も教えてくれないこと",
        standfirst: "私たちの体験の半分は畳の上で行われます。作法はどれも難しくありませんが、事前に知っておけば、その場で考えずに済みます。",
        body: [
          "畳の部屋とは、藺草を織った敷物を床に敷いた部屋です。畳は柔らかく、跡が付きやすく、手で掃除します。これで、この先の決まりの大半に説明がつきます。",
          "## 靴",
          "部屋へ上がる段で脱ぎます。畳の上では決して脱ぎません。段差か床の高さの変わり目があり、そこが境目です。脱いだ靴は外向きに揃えます。忘れてもガイドが直しますし、誰も気にしません。",
          "## 靴下",
          "畳に素足は少し不作法とされるため、靴下が通常です。茶室では白い靴下が喜ばれ、これは意識して荷物に入れる価値のある唯一のものです。タイツで構いません。本当に恥ずかしい結果はつま先の穴だけで、鞄に予備を一足入れておけば防げます。",
          "## 座り方",
          "正座——踵の上に体重を乗せて膝をつく——が正式な座り方で、十分ほどで誰でも痛くなります。日本人のお客様も同じです。楽な座り方でどうぞ、と勧められます。男性はあぐらで構いません。女性はたいてい脚を横に流します。私たちが組む受け入れ先には必ず低い椅子や座布団があります。お尋ねいただくか、ガイドが頼みます。",
          "## 敷居と縁",
          "畳の縁や、襖・障子の敷居は踏まないでください。どちらも構造上大切で、少し神聖なものです。またいでください。",
          "## 鞄と上着",
          "できれば畳の外へ。上がり口か、盆が差し出されればその上に。大きな鞄は入口に置くのがいちばんです。",
          "## 本当に憶えておくべき一つのこと",
          "ガイドは何百回もこれをしており、上のすべてをその場で静かに合図します。知っておく目的は正しく振る舞うためではなく、足元ではなく部屋を見ていられるようにするためです。",
        ],
      },
    },
  },
  {
    slug: "what-a-private-experience-costs",
    date: "2026-08-28",
    minutes: 5,
    // Written around the placeholder catalog (a ¥45,000 sushi session for two,
    // "two to six" guests). Re-tag with "evening-with-geiko" once the copy is
    // rewritten around the geiko evening's own numbers.
    experiences: ["sushi-masterclass", "katana-forge-visit", "anime-nail-art-session"],
    img: "/images/exp-kimono.jpg",
    alt: "Woman in a red kimono beside a koi pond in a Japanese garden",
    copy: {
      en: {
        title: "Why a private experience costs what it does",
        standfirst: "A two-hour session for two people at ¥45,000 looks expensive next to a ¥8,000 group class. Here is where the money goes.",
        body: [
          "We publish one price and include everything, so it is fair to ask what is in it. This is the honest breakdown for a typical private masterclass.",
          "## The master's time, at the master's rate",
          "A sushi chef who closes his counter for a morning is not teaching in his spare time; he is giving up a service. The same is true of a swordsmith who stops forging, or a tea master who prepares a room, a scroll and sweets for four guests. The largest share of every price is that person's time, paid at what their work is actually worth rather than at a tourism rate.",
          "## The interpreter guide",
          "Every booking includes a guide who is briefed on the specific craft, travels to the venue, and stays with you throughout. Guides are paid per session, and a good one is the difference between watching and understanding. This is the second largest cost and the one we would never remove to make a price look better.",
          "## Small numbers",
          "A group class spreads the master's fee across twelve or twenty people. Ours spread it across two to six. That is the whole design — the master can correct your hands because there are only six pairs of them — and it is also, arithmetically, most of the difference in price.",
          "## Materials and the room",
          "Fish for a sushi session is bought that morning. Silk kimono are cleaned after each wearing. Tea sweets are made for the day. These are real costs and they are included, because a price that grows on the day is a price we would not want to be quoted ourselves.",
          "## What is not in the price",
          "Transport. Every experience is meet-on-site, and we say so on every page. Optional extras — a second performer at the geiko evening, shipping a piece home — are listed with their cost before you book.",
          "## Where the difference actually shows",
          "It shows in the question you get to ask. In a class of twenty, you watch. In a room of four, you ask why the rice is warm, and the person who has spent forty years on that answer gives it to you.",
        ],
      },
      ja: {
        title: "貸切の体験は、なぜこの価格なのか",
        standfirst: "二人で二時間 ¥45,000 は、¥8,000 の団体クラスの横に置くと高く見えます。お金がどこへ行くのかをお話しします。",
        body: [
          "私たちは価格を一つだけ表示し、すべてを含めています。ですから、その中身を尋ねられるのは当然です。典型的な貸切マスタークラスの、正直な内訳です。",
          "## 師の時間を、師の相場で",
          "午前中に付け台を閉める寿司職人は、余った時間で教えているのではありません。営業を一回手放しています。鍛錬を止める刀匠も、四人の客のために部屋と掛物と菓子を整える茶道家も同じです。どの価格でも最も大きな部分はその人の時間で、観光向けの相場ではなく、その仕事が実際に値するだけの額を払っています。",
          "## 通訳ガイド",
          "すべてのご予約に、その技について事前に共有を受け、会場まで出向き、最後までご一緒するガイドが含まれます。ガイドには一回ごとに報酬があり、良いガイドは「見る」と「分かる」の差そのものです。二番目に大きな費用で、価格を安く見せるために外すことは決してしません。",
          "## 少人数であること",
          "団体クラスは師の報酬を十二人や二十人で割ります。私たちは二人から六人で割ります。これが設計のすべてで——手が六組しかないから師が手を取って直せる——、算数の上でも価格差のほとんどがここです。",
          "## 材料と部屋",
          "寿司の魚はその朝に仕入れます。絹の着物は着るたびに手入れします。茶菓子はその日のために作られます。実際にかかる費用で、含めています。当日になって膨らむ価格は、私たち自身が提示されたくない価格だからです。",
          "## 価格に含まれないもの",
          "移動です。すべての体験は現地集合で、どのページにもそう書いています。任意の追加——お座敷での芸妓・舞妓の追加、作品の海外発送——は、お申し込み前に費用とともに記載しています。",
          "## 差が実際に現れる場所",
          "尋ねられる質問に現れます。二十人のクラスでは見ます。四人の部屋では、なぜ飯が温かいのかを尋ね、その答えに四十年をかけた人がそれをくれます。",
        ],
      },
    },
  },
];

export const articlesFor = (lang: Lang): Article[] => {
  const listed = new Set(catalogFor(lang).experiences.map((e) => e.slug));
  return ARTICLES
    .filter((a) => a.copy[lang] && a.experiences.some((slug) => listed.has(slug)))
    .map((a) => ({ ...a, alt: a.copy[lang]!.alt ?? a.alt, cta: a.copy[lang]!.cta ?? a.cta, editorial: a.copy[lang]!.editorial ?? a.editorial }))
    .sort((a, b) => b.date.localeCompare(a.date));
};

export const articleBySlug = (slug: string, lang: Lang): Article | undefined =>
  articlesFor(lang).find((a) => a.slug === slug);

/** Articles tagged with an experience, newest first. */
export const articlesForExperience = (experience: string, lang: Lang, limit = 2): Article[] =>
  articlesFor(lang).filter((a) => a.experiences.includes(experience)).slice(0, limit);

export const latestArticles = (lang: Lang, limit = 3): Article[] => articlesFor(lang).slice(0, limit);

/** Articles for a listing page. A city or category page shows the articles
 *  attached to any experience in that city or category, newest first. The
 *  "experiences" page shows everything. */
export function articlesForCollection(
  collection: string,
  lang: Lang,
  lookup: (slug: string) => { city: string; category: string } | undefined,
  limit = 3,
): Article[] {
  const all = articlesFor(lang);
  if (collection === "experiences") return all.slice(0, limit);
  return all
    .filter((a) => a.experiences.some((slug) => {
      const e = lookup(slug);
      return e !== undefined && (e.city === collection || e.category === collection);
    }))
    .slice(0, limit);
}

const DATE_LOCALE: Record<Lang, string> = { en: "en-GB", es: "es-ES", ja: "ja-JP", fr: "fr-FR", "zh-tw": "zh-TW" };
// Formatted in UTC: the dates are plain calendar days, and letting the
// browser shift them by its own offset made the server and client disagree.
export const articleDate = (iso: string, lang: Lang) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(DATE_LOCALE[lang], { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
