import type { Category, Experience } from "./catalog";
import type { Lang } from "./i18n";

export function kohgenCategory(lang: Lang): Category {
  const labels = {
    en: { slug: "incense", title: "Incense", tag: "Traditional", mark: "香", img: "/images/kohgen-ueno-incense-room.webp", lead: "Explore Japan’s incense culture through hands-on workshops." },
    ja: ["お香", "伝統", "日本のお香文化を、香りを調合する体験で楽しみましょう。"],
    es: ["Incienso", "Tradición", "Descubre la cultura japonesa del incienso en talleres prácticos."],
    fr: ["Encens", "Tradition", "Découvrez la culture japonaise de l’encens lors d’ateliers pratiques."],
    "zh-tw": ["香文化", "傳統", "透過親手製香體驗探索日本香文化。"],
    ko: ["향 체험", "전통", "직접 향을 만드는 체험을 통해 일본의 향 문화를 만나 보세요."],
  } as const;
  if (lang === "en") return { ...labels.en };
  const [title, tag, lead] = labels[lang];
  return { ...labels.en, title, tag, lead };
}

const copy = {
  "ja": [
    "上野・香源で楽しむ日本のお香体験",
    "東京・上野桜木",
    "1937年創業のお香専門店、香源の上野店で、香原料を調合したり、香木の香りを聞き分けたり。初めての方もお一人から参加できます。",
    "お香づくり",
    "お線香は白檀や沈香などの天然香料だけで調合するか、約24種類のオイルから選んで作れます。",
    "匂い袋づくり",
    "着物や帯の生地を使った袋に、好みの香りを詰めて2つ作ります。",
    "練香づくり",
    "季節のレシピや戦国武将にちなんだ香りを選び、沈香をベースに練り合わせます。",
    "香木の焚き比べ",
    "「源氏香」の楽しみ方で、伽羅を含む5つの香木の違いを聞き分けます。",
    "一般9,625円、学生（小学生〜高校生）8,250円。未就学児は事前にご相談ください。",
    "確認用ページです。現在は予約を受け付けていません。",
    "水〜日曜16時開始。先約がある場合は同じ講座での相席となることがあります。",
    "英語（一部翻訳機を使用）",
    "予約・無料キャンセルは体験日の3日前の16:00（日本時間）まで。以降のキャンセル料は100％です。",
    "講座と材料費",
    "香炉・香立",
    "色とりどりの紐と手作りの匂い袋",
    "乳鉢で香原料を混ぜる様子",
    "机に香原料と乳鉢が並ぶ教室",
    "一般9,625円、学生（小学生〜高校生）8,250円。未就学児は事前にご相談ください。",
    "1〜8名",
    "約60〜90分",
    "分",
    "香源 上野店で選んだ講座を体験",
    "講座終了",
    "小学生以上（未就学児は要相談）"
  ],
  "en": [
    "Japanese Incense Workshop at Kohgen in Ueno",
    "Ueno Sakuragi, Tokyo",
    "Blend your own incense or learn to distinguish fragrant woods at Kohgen, an incense specialist founded in 1937. The Ueno shop welcomes beginners and solo visitors.",
    "Incense making",
    "Make incense sticks using only natural ingredients such as sandalwood and agarwood, or choose from about 24 scented oils.",
    "Scented sachets",
    "Fill two pouches made from kimono or obi fabric with a blend of your own.",
    "Kneaded incense",
    "Knead an agarwood blend using a seasonal recipe or one inspired by a Japanese warlord.",
    "Aromatic wood comparison",
    "Compare five woods including kyara in an exercise inspired by the traditional Genji-kō scent game.",
    "Standard ¥9,625. Elementary through high school students ¥8,250. Please ask in advance about preschool children.",
    "Preview only. Bookings are closed.",
    "Wednesday to Sunday at 4 pm. You may join a group already booked for the same workshop.",
    "English, sometimes with a translation device",
    "Book or cancel free of charge by 4 pm Japan time three days before your visit. A 100% cancellation fee applies after that.",
    "Instruction and materials",
    "Incense burners and holders",
    "Handmade sachets and colourful cords",
    "Blending aromatics in a mortar",
    "Workshop table with incense ingredients and a mortar",
    "Standard ¥9,625. Elementary through high school students ¥8,250. Please ask in advance about preschool children.",
    "1–8 guests",
    "60–90 min",
    " min",
    "Join your chosen workshop at Kohgen Ueno",
    "Workshop ends",
    "Elementary school and up. Ask about younger children."
  ],
  "es": [
    "Taller de incienso japonés en Kohgen, Ueno",
    "Ueno Sakuragi, Tokio",
    "Crea tu propia mezcla o aprende a distinguir maderas aromáticas en la tienda de Ueno de Kohgen, especialista en incienso desde 1937. Puedes venir sin experiencia y en solitario.",
    "Elaboración de incienso",
    "Para las varillas, usa solo ingredientes naturales como sándalo y madera de agar o elige entre unos 24 aceites.",
    "Saquitos aromáticos",
    "Rellena dos saquitos de tela de kimono u obi con tu propia mezcla.",
    "Incienso amasado",
    "Amasa madera de agar con una receta de temporada o inspirada en un señor feudal japonés.",
    "Comparación de maderas",
    "Distingue cinco maderas, incluida la kyara, siguiendo el juego de aromas Genji-kō.",
    "General ¥9,625. De primaria a bachillerato ¥8,250. Consulta antes si vienes con niños de preescolar.",
    "Vista previa. Reservas cerradas.",
    "De miércoles a domingo a las 16:00. Puedes compartir el taller con otro grupo.",
    "Inglés, a veces con traductor electrónico",
    "Reserva y cancelación gratuita hasta las 16:00 de Japón tres días antes. Después se cobra el 100 %.",
    "Clase y materiales",
    "Quemador y soporte de incienso",
    "Saquitos y cordones de colores",
    "Mezcla de aromas en mortero",
    "Mesa con ingredientes y mortero",
    "General ¥9,625. De primaria a bachillerato ¥8,250. Consulta antes si vienes con niños de preescolar.",
    "1–8 personas",
    "60–90 min",
    " min",
    "Taller elegido en Kohgen Ueno",
    "Fin del taller",
    "Desde primaria. Consultar para preescolar."
  ],
  "fr": [
    "Atelier d’encens japonais chez Kohgen à Ueno",
    "Ueno Sakuragi, Tokyo",
    "Composez un parfum ou apprenez à distinguer les bois odorants chez Kohgen, spécialiste de l’encens depuis 1937. La boutique d’Ueno accueille les débutants et les personnes seules.",
    "Fabrication d’encens",
    "Pour les bâtonnets, utilisez uniquement des ingrédients naturels comme le santal et le bois d’agar ou choisissez parmi environ 24 huiles.",
    "Sachets parfumés",
    "Garnissez deux sachets en tissu de kimono ou d’obi avec votre mélange.",
    "Encens pétri",
    "Pétrissez une pâte de bois d’agar selon une recette de saison ou inspirée d’un seigneur japonais.",
    "Bois odorants",
    "Comparez cinq bois dont le kyara selon le jeu olfactif du Genji-kō.",
    "Tarif normal 9 625 ¥. Du primaire au lycée 8 250 ¥. Nous consulter pour les enfants en maternelle.",
    "Aperçu. Réservations fermées.",
    "Du mercredi au dimanche à 16 h. Vous pourrez partager le même atelier avec un autre groupe.",
    "Anglais avec traducteur électronique si besoin",
    "Réservation et annulation gratuite jusqu’à 16 h au Japon trois jours avant la séance. Ensuite, frais de 100 %.",
    "Cours et matériel",
    "Brûle-encens et porte-encens",
    "Sachets parfumés et cordons colorés",
    "Mélange des aromates au mortier",
    "Table avec ingrédients et mortier",
    "Tarif normal 9 625 ¥. Du primaire au lycée 8 250 ¥. Nous consulter pour les enfants en maternelle.",
    "1 à 8 personnes",
    "60 à 90 min",
    " min",
    "Atelier choisi chez Kohgen Ueno",
    "Fin de l’atelier",
    "Dès le primaire. Sur demande pour les plus jeunes."
  ],
  "zh-tw": [
    "上野香源・日本製香體驗",
    "東京・上野櫻木",
    "在創立於1937年的香源上野店，親手調配香氣，或細辨香木的差異。初學者與獨自旅行的旅客都能參加。",
    "製香",
    "製作線香可只用白檀、沉香等天然香料，也可從約24種香氛油中挑選調配。",
    "製作香包",
    "用和服或腰帶布料製成的小袋，裝入自己調配的香料，做成兩個香包。",
    "製作練香",
    "以沉香為基底，選擇季節配方或以戰國武將為靈感的香氣揉製。",
    "品聞香木",
    "以源氏香的玩法比較包含伽羅在內的五種香木。",
    "一般每人9,625日圓，國小至高中生每人8,250日圓。學齡前兒童請事先洽詢。",
    "此為預覽頁面，尚未開放預約。",
    "週三至週日16:00開始，可能與其他旅客一起參加相同課程。",
    "英語，部分使用翻譯機",
    "預約及免費取消期限為體驗日前3天日本時間16:00，逾時取消收取全額費用。",
    "課程與材料",
    "香爐與香座",
    "彩色繫繩和手作香包",
    "在研缽裡調和香料",
    "教室桌上的香料與研缽",
    "一般每人9,625日圓，國小至高中生每人8,250日圓。學齡前兒童請事先洽詢。",
    "1至8人",
    "約60至90分鐘",
    "分鐘",
    "於香源上野店體驗所選課程",
    "課程結束",
    "國小以上（學齡前請先洽詢）"
  ],
  "ko": [
    "우에노 고겐에서 즐기는 일본 향 체험",
    "도쿄 우에노사쿠라기",
    "1937년에 문을 연 향 전문점 고겐의 우에노점에서 나만의 향을 조합하거나 향목의 차이를 느껴 보세요. 처음이거나 혼자여도 참여할 수 있습니다.",
    "향 만들기",
    "선향은 백단과 침향 등 천연 향료만으로 만들거나 약 24종의 오일 중에서 골라 조향할 수 있습니다.",
    "향주머니 만들기",
    "기모노나 오비 원단으로 만든 주머니 두 개에 직접 배합한 향을 담습니다.",
    "반죽 향 만들기",
    "침향을 바탕으로 계절별 조합이나 전국시대 무장에게서 영감을 받은 향을 반죽합니다.",
    "향목 비교",
    "겐지코 놀이 방식으로 가라를 포함한 향목 다섯 가지를 비교합니다.",
    "일반 9,625엔, 초등학생부터 고등학생까지 8,250엔입니다. 미취학 아동은 사전에 문의해 주세요.",
    "미리보기 페이지로 현재 예약은 받지 않습니다.",
    "수요일부터 일요일까지 16시에 시작합니다. 같은 강좌의 다른 참가자와 함께할 수 있습니다.",
    "영어, 일부 번역기 사용",
    "예약 및 무료 취소는 체험 3일 전 일본 시간 16시까지입니다. 이후 취소 수수료는 100%입니다.",
    "강습 및 재료비",
    "향로 및 향꽂이",
    "색색의 끈과 손수 만든 향주머니",
    "절구에 향 재료를 섞는 모습",
    "향 재료와 절구가 놓인 강의실",
    "일반 9,625엔, 초등학생부터 고등학생까지 8,250엔입니다. 미취학 아동은 사전에 문의해 주세요.",
    "1~8명",
    "약 60~90분",
    "분",
    "고겐 우에노점에서 선택한 강좌 체험",
    "강좌 종료",
    "초등학생 이상 (미취학 아동은 문의)"
  ]
} as const;

// Course details and access: https://okoh.co.jp/kouza and https://okoh.co.jp/shop/ueno
// Direct-booking discounts, payment and cancellation terms do not apply here.
const guide = {
  "ja": {
    "intro": "お線香は白檀や沈香などの天然香料だけで調合するか、約24種類のオイルから選んで作れます。 英語の講義では、日本のお香の歴史を学びます。",
    "questions": [
      {
        "q": "お香は初めてです。一人でも参加できますか？",
        "a": "はい。1名から参加でき、上野店は1回8名までです。スタッフが香原料の特徴から順に説明します。他の参加者と同席することがあります。"
      },
      {
        "q": "どの講座を選べばいいですか？",
        "a": "自宅で焚くならお香づくり、火を使わずに楽しむなら匂い袋がおすすめです。歴史に興味がある方は練香、香りの違いに集中したい方は香木の焚き比べをお選びください。"
      },
      {
        "q": "家族や友人と別々の講座を選べますか？",
        "a": "同じ予約では全員が同じ講座を受けます。別の講座をご希望の場合は、開始時刻が異なる回に分けてください。英語の回は16時開始のため、別日での参加になります。"
      },
      {
        "q": "日本語が話せなくても大丈夫ですか？",
        "a": "上野店の16時の回は英語で進みます。説明の一部に翻訳機を使うことがあります。"
      },
      {
        "q": "何時に終わりますか？",
        "a": "16時開始で、匂い袋・練香・焚き比べは17時頃、お香づくりは2027年1月6日以降は17時30分頃が目安です。それ以前のお香づくりは約60分です。作業の進み具合で延びることがあります。"
      },
      {
        "q": "匂い袋は何個作れますか？",
        "a": "着物や帯の生地を使った袋で2つ作れます。1つは自分用、もう1つは贈り物にもできます。"
      },
      {
        "q": "子どもも参加できますか？",
        "a": "一般9,625円、学生（小学生〜高校生）8,250円。未就学児は事前にご相談ください。"
      },
      {
        "q": "最寄り駅はどこですか？",
        "a": "東京メトロ千代田線・根津駅1番出口から徒歩約5分です。JR上野駅公園口からは上野公園を通って約16分、日暮里駅からは約12分です。専用駐車場はありません。"
      },
      {
        "q": "料金に何が含まれますか？",
        "a": "1名につき選んだ1講座の受講料と材料費を含みます。ご自宅で使う香炉や香立は含まれませんが、店内でお買い求めいただけます。"
      }
    ]
  },
  "en": {
    "intro": "Make incense sticks using only natural ingredients such as sandalwood and agarwood, or choose from about 24 scented oils. The English talk focuses on the history of incense in Japan.",
    "questions": [
      {
        "q": "Can I join alone with no experience?",
        "a": "Yes. The Ueno shop welcomes one to eight guests per session. Staff introduce the ingredients first. You may share the session with other guests."
      },
      {
        "q": "Which workshop should I choose?",
        "a": "Make incense to burn at home or sachets for a scent without a flame. Try kneaded incense for a taste of history, or compare fragrant woods if you prefer to focus on listening to scents."
      },
      {
        "q": "Can friends choose different workshops in the same session?",
        "a": "Everyone on one booking takes the same course. Different courses require separate sessions. Since the English session starts at 4 pm, choose different dates for two courses in English."
      },
      {
        "q": "Do I need to speak Japanese?",
        "a": "No. The 4 pm session in Ueno is in English. Staff may use a translation device for parts of the explanation."
      },
      {
        "q": "What time will we finish?",
        "a": "From a 4 pm start, sachets, kneaded incense and wood comparison finish around 5 pm. Incense making ends around 5:30 pm from January 6, 2027, and around 5 pm before then. Allow extra time to finish your work."
      },
      {
        "q": "How many sachets will I make?",
        "a": "You will fill two pouches made from kimono or obi fabric. Keep both or give one as a gift."
      },
      {
        "q": "Can children take part?",
        "a": "Standard ¥9,625. Elementary through high school students ¥8,250. Please ask in advance about preschool children."
      },
      {
        "q": "Which station is closest?",
        "a": "Allow about 5 minutes on foot from Exit 1 of Nezu Station on the Chiyoda Line, 16 minutes through Ueno Park from JR Ueno Station’s Park Exit, or 12 minutes from Nippori Station. There is no dedicated parking."
      },
      {
        "q": "What does the price cover?",
        "a": "The price includes one workshop and materials per guest. Incense burners and holders for use at home are not included, but can be purchased in the shop."
      }
    ]
  },
  "fr": {
    "intro": "Pour les bâtonnets, utilisez uniquement des ingrédients naturels comme le santal et le bois d’agar ou choisissez parmi environ 24 huiles. L’exposé en anglais porte sur l’histoire de l’encens au Japon.",
    "questions": [
      {
        "q": "Puis-je venir seul sans expérience ?",
        "a": "Oui. La boutique d’Ueno accueille de 1 à 8 personnes par séance. L’équipe présente d’abord les ingrédients. D’autres participants peuvent se joindre à vous."
      },
      {
        "q": "Quel atelier choisir ?",
        "a": "Choisissez l’encens à brûler chez vous ou les sachets pour un parfum sans flamme. L’encens pétri plaira aux amateurs d’histoire et la comparaison des bois permet d’affiner son odorat."
      },
      {
        "q": "Peut-on choisir des ateliers différents entre amis ?",
        "a": "Un même groupe suit un seul atelier. Il faut des séances distinctes pour des choix différents. La séance en anglais étant à 16 h, prévoyez des dates différentes."
      },
      {
        "q": "Faut-il parler japonais ?",
        "a": "Non. La séance de 16 h à Ueno se déroule en anglais, parfois avec un appareil de traduction."
      },
      {
        "q": "À quelle heure finit la séance ?",
        "a": "À partir de 16 h, les sachets, l’encens pétri et les bois se terminent vers 17 h. La fabrication d’encens finit vers 17 h 30 à compter du 6 janvier 2027 et vers 17 h avant cette date. Prévoyez une marge."
      },
      {
        "q": "Combien de sachets vais-je créer ?",
        "a": "Vous garnirez deux sachets en tissu de kimono ou d’obi. Vous pourrez en offrir un."
      },
      {
        "q": "Les enfants peuvent-ils participer ?",
        "a": "Tarif normal 9 625 ¥. Du primaire au lycée 8 250 ¥. Nous consulter pour les enfants en maternelle."
      },
      {
        "q": "Quelle est la station la plus proche ?",
        "a": "Comptez 5 min à pied depuis la sortie 1 de Nezu (ligne Chiyoda), 16 min par le parc depuis la sortie Parc de JR Ueno ou 12 min depuis Nippori. Pas de parking réservé."
      },
      {
        "q": "Que comprend le tarif ?",
        "a": "Un atelier et les matières premières par personne. Le brûle-encens et le porte-encens ne sont pas inclus, mais sont disponibles à l’achat en boutique."
      }
    ]
  },
  "es": {
    "intro": "Para las varillas, usa solo ingredientes naturales como sándalo y madera de agar o elige entre unos 24 aceites. La charla en inglés se centra en la historia del incienso en Japón.",
    "questions": [
      {
        "q": "¿Puedo ir sin compañía ni experiencia?",
        "a": "Sí. En Ueno participan de 1 a 8 personas por sesión. El equipo explica los ingredientes desde el principio. Puedes compartir la sesión con otros visitantes."
      },
      {
        "q": "¿Qué taller me conviene?",
        "a": "Elige incienso para quemar en casa o saquitos para disfrutar del aroma sin fuego. El incienso amasado es ideal si te interesa la historia, y la comparación de maderas te permite afinar el olfato."
      },
      {
        "q": "¿Podemos elegir talleres distintos en el mismo grupo?",
        "a": "Todos los integrantes de una reserva hacen el mismo taller. Para elegir cursos distintos se necesitan sesiones separadas. La sesión en inglés es a las 16 h, por lo que se requieren fechas diferentes."
      },
      {
        "q": "¿Tengo que hablar japonés?",
        "a": "No. La sesión de las 16 h en Ueno se imparte en inglés, a veces con ayuda de un traductor electrónico."
      },
      {
        "q": "¿A qué hora termina el taller?",
        "a": "Los saquitos, el incienso amasado y las maderas empiezan a las 16 h y terminan hacia las 17 h. La elaboración de incienso termina hacia las 17:30 a partir del 6 de enero de 2027 y hacia las 17 h antes de esa fecha. Deja algo de margen."
      },
      {
        "q": "¿Cuántos saquitos haré?",
        "a": "Prepararás dos saquitos de tela de kimono u obi. Puedes guardar uno y regalar el otro."
      },
      {
        "q": "¿Pueden participar los niños?",
        "a": "General ¥9,625. De primaria a bachillerato ¥8,250. Consulta antes si vienes con niños de preescolar."
      },
      {
        "q": "¿Cuál es la estación más cercana?",
        "a": "A pie son unos 5 minutos desde la salida 1 de Nezu (línea Chiyoda), 16 desde la salida del parque de JR Ueno atravesando el parque o 12 desde Nippori. No hay aparcamiento propio."
      },
      {
        "q": "¿Qué incluye el precio?",
        "a": "Un taller y sus materiales por persona. No incluye quemadores ni soportes para incienso, pero se pueden comprar en la tienda."
      }
    ]
  },
  "ko": {
    "intro": "선향은 백단과 침향 등 천연 향료만으로 만들거나 약 24종의 오일 중에서 골라 조향할 수 있습니다. 영어 강의에서는 일본 향의 역사를 배웁니다.",
    "questions": [
      {
        "q": "초보자도 혼자 참가할 수 있나요?",
        "a": "네. 우에노점은 한 회에 1~8명이 참가합니다. 직원이 재료부터 설명하며 다른 팀과 함께할 수 있습니다."
      },
      {
        "q": "어떤 강좌를 선택할까요?",
        "a": "집에서 피우려면 향 만들기, 불 없이 즐기려면 향주머니를 추천합니다. 역사에 관심이 있다면 반죽 향, 향의 차이에 집중하려면 향목 비교가 좋습니다."
      },
      {
        "q": "일행이 다른 강좌를 선택할 수 있나요?",
        "a": "한 예약의 참가자는 모두 같은 강좌를 듣습니다. 다른 강좌는 별도 시간에 예약해야 합니다. 영어 강좌는 오후 4시에 시작하므로 다른 날짜를 선택하세요."
      },
      {
        "q": "일본어를 못해도 되나요?",
        "a": "네. 우에노점 오후 4시 강좌는 영어로 진행하며 일부 설명에는 번역기를 사용합니다."
      },
      {
        "q": "몇 시에 끝나나요?",
        "a": "오후 4시에 시작해 향주머니, 반죽 향, 향목 비교는 5시경 끝납니다. 향 만들기는 2027년 1월 6일부터 5시 30분경, 그전에는 5시경 끝납니다. 진행에 따라 더 걸릴 수 있습니다."
      },
      {
        "q": "향주머니는 몇 개 만드나요?",
        "a": "기모노나 오비 원단으로 만든 주머니 2개를 채웁니다. 하나는 선물로도 좋습니다."
      },
      {
        "q": "어린이도 참여할 수 있나요?",
        "a": "일반 9,625엔, 초등학생부터 고등학생까지 8,250엔입니다. 미취학 아동은 사전에 문의해 주세요."
      },
      {
        "q": "가장 가까운 역은 어디인가요?",
        "a": "지요다선 네즈역 1번 출구에서 도보 약 5분, JR 우에노역 공원 출구에서 공원을 지나 약 16분, 닛포리역에서 약 12분입니다. 전용 주차장은 없습니다."
      },
      {
        "q": "요금에는 무엇이 포함되나요?",
        "a": "1인당 강좌 하나와 재료비가 포함됩니다. 향로와 향꽂이는 포함되지 않지만 매장에서 구매하실 수 있습니다."
      }
    ]
  },
  "zh-tw": {
    "intro": "製作線香可只用白檀、沉香等天然香料，也可從約24種香氛油中挑選調配。 英語講座只介紹日本香文化的歷史。",
    "questions": [
      {
        "q": "沒有經驗也可以一個人參加嗎？",
        "a": "可以。上野店每場1至8人，工作人員會從認識香料開始介紹。可能與其他旅客一起上課。"
      },
      {
        "q": "哪種課程適合我？",
        "a": "想在家點香可選製香，喜歡無火香氣可選香包。喜愛歷史可體驗練香，想專心分辨香氣則適合品聞香木。"
      },
      {
        "q": "同行者可以選不同課程嗎？",
        "a": "同一筆預約的所有人都要上同一堂課。不同課程需分開預約不同場次，英語場次為下午4點，因此需選擇不同日期。"
      },
      {
        "q": "不會日文也能參加嗎？",
        "a": "可以。上野店下午4點的課程以英語授課，部分說明可能使用翻譯機。"
      },
      {
        "q": "幾點結束？",
        "a": "下午4點開始，香包、練香及品聞香木約下午5點結束。製香自2027年1月6日起約下午5點半結束，之前約下午5點結束。請預留一些時間。"
      },
      {
        "q": "可以製作幾個香包？",
        "a": "可以用和服或腰帶布料製成的小袋完成兩個香包，適合自用或送禮。"
      },
      {
        "q": "兒童可以參加嗎？",
        "a": "一般每人9,625日圓，國小至高中生每人8,250日圓。學齡前兒童請事先洽詢。"
      },
      {
        "q": "最近的車站在哪裡？",
        "a": "從千代田線根津站1號出口步行約5分鐘，從JR上野站公園口穿過公園約16分鐘，從日暮里站約12分鐘。店內沒有專用停車場。"
      },
      {
        "q": "費用包含什麼？",
        "a": "每人一堂課及所需材料，不包含香爐或香座，但可在店內購買。"
      }
    ]
  }
};

export const kohgenDetails = {
  "ja": {
    "estimate": "料金を試算する",
    "cutoff": "3日前の16:00（日本時間）",
    "mapNote": "根津駅1番出口から徒歩約5分です。地図は最寄り駅を示しています。集合場所の詳細は予約確定後にお知らせします。",
    "days": "水曜〜日曜",
    "welcome": "日本のお香の歴史",
    "intro": "英語の講義では、日本のお香の歴史を学びます。",
    "session": "選んだ講座を体験",
    "practice": "制作講座では、香りを比べて好みの配合を探ります。焚き比べでは、伽羅を含む5つの香木の違いを聞き分けます。",
    "finish": "講座ごとの終了時刻",
    "length": "匂い袋・練香・焚き比べは約60分。お香づくりは約60〜90分です。",
    "stations": [
      "根津駅 1番出口",
      "JR上野駅 公園口",
      "日暮里駅",
      "鶯谷駅"
    ],
    "hotel": "現在地・ホテルから根津駅までの経路を調べる",
    "scheduleNote": "体験当日の流れは目安です。講座や制作の進み具合により終了時刻が前後します。",
    "lead": "4つの講座から、参加者全員で同じ講座を1つお選びください。 一般9,625円、学生（小学生〜高校生）8,250円。未就学児は事前にご相談ください。",
    "studentLabel": "うち小学生〜高校生",
    "shapesAlt": "箱に並べたさまざまな形のお香"
  },
  "en": {
    "estimate": "Estimate price",
    "cutoff": "4 pm JST, three days before",
    "mapNote": "The map shows Nezu Station. Walk about 5 minutes from Exit 1. Exact meeting details follow confirmation.",
    "days": "Wednesday to Sunday",
    "welcome": "The history of incense in Japan",
    "intro": "The English talk focuses on the history of incense in Japan.",
    "session": "Try your chosen workshop",
    "practice": "Compare scents and blend your own ingredients, or explore five fragrant woods including kyara in the comparison session.",
    "finish": "Finishing times",
    "length": "Sachets, kneaded incense and wood comparison take about 60 minutes. Incense making takes 60–90 minutes.",
    "stations": [
      "Nezu Station, Exit 1",
      "JR Ueno Station, Park Exit",
      "Nippori Station",
      "Uguisudani Station"
    ],
    "hotel": "Directions from your hotel or current location to Nezu Station",
    "scheduleNote": "The schedule is approximate. Allow extra time to finish your work.",
    "lead": "Choose one of the four workshops for your entire party. Standard ¥9,625. Elementary through high school students ¥8,250. Please ask in advance about preschool children.",
    "studentLabel": "Of these, elementary to high school students",
    "shapesAlt": "Boxes of incense in different shapes"
  },
  "es": {
    "estimate": "Calcular precio",
    "cutoff": "Tres días antes a las 16:00 de Japón",
    "mapNote": "El mapa indica la estación de Nezu. Desde la salida 1 hay unos 5 minutos a pie. El punto de encuentro se comunica al confirmar.",
    "days": "De miércoles a domingo",
    "welcome": "Historia del incienso en Japón",
    "intro": "La charla en inglés se centra en la historia del incienso en Japón.",
    "session": "Taller elegido",
    "practice": "Compara aromas para elaborar tu mezcla o descubre cinco maderas, incluida la kyara, en el taller de comparación.",
    "finish": "Fin del taller",
    "length": "Saquitos, incienso amasado y maderas duran unos 60 minutos. Elaborar incienso lleva de 60 a 90 minutos.",
    "stations": [
      "Nezu, salida 1",
      "JR Ueno, salida del parque",
      "Estación de Nippori",
      "Estación de Uguisudani"
    ],
    "hotel": "Ruta desde el hotel o tu ubicación hasta Nezu",
    "scheduleNote": "El horario es orientativo y puede variar según el ritmo del grupo.",
    "lead": "Elige uno de los cuatro talleres para todo el grupo. General ¥9,625. De primaria a bachillerato ¥8,250. Consulta antes si vienes con niños de preescolar.",
    "studentLabel": "Estudiantes de primaria a bachillerato del grupo",
    "shapesAlt": "Cajas con incienso de distintas formas"
  },
  "fr": {
    "estimate": "Estimer le tarif",
    "cutoff": "Trois jours avant à 16 h au Japon",
    "mapNote": "La carte indique la station Nezu, à environ 5 min à pied de la boutique par la sortie 1. Le lieu précis est communiqué après confirmation.",
    "days": "Du mercredi au dimanche",
    "welcome": "Histoire de l’encens au Japon",
    "intro": "L’exposé en anglais porte sur l’histoire de l’encens au Japon.",
    "session": "Atelier choisi",
    "practice": "Composez votre mélange ou, pour l’atelier des bois, comparez cinq essences dont le kyara.",
    "finish": "Fin de séance",
    "length": "Comptez environ 60 min pour les sachets, l’encens pétri ou les bois et 60 à 90 min pour la fabrication d’encens.",
    "stations": [
      "Nezu, sortie 1",
      "JR Ueno, sortie Parc",
      "Gare de Nippori",
      "Gare d’Uguisudani"
    ],
    "hotel": "Itinéraire depuis votre hôtel ou votre position vers Nezu",
    "scheduleNote": "Les horaires sont indicatifs et varient selon votre rythme.",
    "lead": "Choisissez un seul atelier parmi les quatre pour tout le groupe. Tarif normal 9 625 ¥. Du primaire au lycée 8 250 ¥. Nous consulter pour les enfants en maternelle.",
    "studentLabel": "Dont élèves du primaire au lycée",
    "shapesAlt": "Boîtes d’encens de formes variées"
  },
  "ko": {
    "estimate": "예상 금액 보기",
    "cutoff": "3일 전 일본 시간 16시",
    "mapNote": "지도는 네즈역입니다. 1번 출구에서 도보 약 5분이며 정확한 장소는 예약 확정 후 안내합니다.",
    "days": "수요일~일요일",
    "welcome": "일본 향의 역사",
    "intro": "영어 강의에서는 일본 향의 역사를 배웁니다.",
    "session": "선택한 강좌 체험",
    "practice": "향을 비교하며 재료를 배합하거나 향목 비교 강좌에서 가라를 포함한 다섯 가지 향을 구별합니다.",
    "finish": "강좌 종료",
    "length": "향주머니, 반죽 향, 향목 비교는 약 60분, 향 만들기는 약 60~90분입니다.",
    "stations": [
      "네즈역 1번 출구",
      "JR 우에노역 공원 출구",
      "닛포리역",
      "우구이스다니역"
    ],
    "hotel": "호텔 또는 현재 위치에서 네즈역까지 길 찾기",
    "scheduleNote": "강좌와 진행 속도에 따라 종료 시각이 달라질 수 있습니다.",
    "lead": "일행 모두 같은 강좌 하나를 선택하세요. 일반 9,625엔, 초등학생부터 고등학생까지 8,250엔입니다. 미취학 아동은 사전에 문의해 주세요.",
    "studentLabel": "전체 인원 중 초·중·고등학생",
    "shapesAlt": "여러 모양의 향이 담긴 상자"
  },
  "zh-tw": {
    "estimate": "試算費用",
    "cutoff": "體驗日前3天日本時間16:00",
    "mapNote": "地圖標示根津站，從1號出口步行約5分鐘。確切集合地點將於預約確認後通知。",
    "days": "週三至週日",
    "welcome": "日本香文化的歷史",
    "intro": "英語講座只介紹日本香文化的歷史。",
    "session": "體驗所選課程",
    "practice": "製作課程可比較並調配香料，品聞香木則會分辨包括伽羅在內的五種香氣。",
    "finish": "課程結束",
    "length": "香包、練香與品聞香木約60分鐘，製香約60至90分鐘。",
    "stations": [
      "根津站1號出口",
      "JR上野站公園口",
      "日暮里站",
      "鶯谷站"
    ],
    "hotel": "查詢從飯店或目前位置前往根津站的路線",
    "scheduleNote": "時間僅供參考，結束時間視課程及進度而定。",
    "lead": "請全體同行者從四種課程中共同選擇一種。 一般每人9,625日圓，國小至高中生每人8,250日圓。學齡前兒童請事先洽詢。",
    "studentLabel": "其中國小至高中生人數",
    "shapesAlt": "盒內各種造型的香"
  }
};

const publicCopy = {
  ja: { shop: "香源上野店の店内", request: "空き状況を問い合わせる", reply: "施設に空き状況を確認し、料金とお支払い方法をご案内します。", notes: "未就学のお子様の年齢など（該当する場合）", flow: [
    { title: "希望日時・講座・人数を送る", body: "この時点で予約・決済は成立しません。" },
    { title: "施設に空き状況を確認", body: "施設からの回答後、料金とお支払い方法をご案内します。" },
    { title: "事前カード決済・予約確定", body: "お受け入れ可能と確認できた後、事前カード決済をご案内し、予約確定をお知らせします。" }
  ] },
  en: { shop: "Inside the Kohgen Ueno store", request: "Request availability", reply: "We check availability with the venue, then send the price and payment instructions.", notes: "Ages of preschool children, if applicable", flow: [
    { title: "Send your preferred date, workshop and party size", body: "No booking or payment is made at this stage." },
    { title: "We check with the venue", body: "Once the venue responds, we send the price and payment instructions." },
    { title: "Pay by card in advance and receive confirmation", body: "After the venue confirms availability, we arrange advance card payment and send your booking confirmation." }
  ] },
  es: { shop: "Interior de la tienda Kohgen de Ueno", request: "Consultar disponibilidad", reply: "Consultamos la disponibilidad con el establecimiento y te enviamos el precio y las instrucciones de pago.", notes: "Edad de los niños de preescolar, si corresponde", flow: [
    { title: "Envía tu fecha, taller y número de personas", body: "Todavía no se reserva ni se cobra nada." },
    { title: "Consultamos al establecimiento", body: "Tras su respuesta, te enviamos el precio y las instrucciones de pago." },
    { title: "Paga con tarjeta por adelantado y recibe la confirmación", body: "Tras comprobar la disponibilidad, gestionamos el pago anticipado y confirmamos tu reserva." }
  ] },
  fr: { shop: "Intérieur de la boutique Kohgen à Ueno", request: "Demander les disponibilités", reply: "Nous vérifions les disponibilités auprès de la boutique puis vous transmettons le prix et les modalités de paiement.", notes: "Âge des enfants en maternelle, le cas échéant", flow: [
    { title: "Indiquez la date, l’atelier et le nombre de personnes", body: "Aucune réservation ni aucun paiement à ce stade." },
    { title: "Nous consultons la boutique", body: "Après sa réponse, nous vous envoyons le prix et les modalités de paiement." },
    { title: "Payez par carte à l’avance et recevez la confirmation", body: "Une fois la disponibilité confirmée, nous organisons le paiement anticipé et confirmons votre réservation." }
  ] },
  "zh-tw": { shop: "香源上野店內部", request: "詢問空檔", reply: "我們向店家確認空檔後，提供費用與付款方式。", notes: "如有學齡前兒童，請告知年齡", flow: [
    { title: "送出希望日期、課程及人數", body: "此階段尚未完成預約或付款。" },
    { title: "向店家確認空檔", body: "收到店家回覆後，我們提供費用與付款方式。" },
    { title: "事先刷卡付款並取得預約確認", body: "確認店家可接待後，安排事先刷卡付款並通知預約確認。" }
  ] },
  ko: { shop: "고겐 우에노점 내부", request: "예약 가능 여부 문의", reply: "매장에 예약 가능 여부를 확인한 후 요금과 결제 방법을 안내합니다.", notes: "미취학 아동이 있다면 나이를 알려 주세요.", flow: [
    { title: "희망 날짜, 강좌, 인원을 보내 주세요", body: "이 단계에서는 예약이나 결제가 확정되지 않습니다." },
    { title: "매장에 예약 가능 여부 확인", body: "매장의 회신 후 요금과 결제 방법을 안내합니다." },
    { title: "사전 카드 결제 후 예약 확인", body: "매장의 예약 가능 여부가 확인되면 사전 카드 결제를 안내하고 예약 확정 내용을 보내 드립니다." }
  ] }
};

export function kohgenCalendar(): NonNullable<Experience["availability"]> {
  return {
    daily: false, closedWeekdays: [1, 2], startTimes: ["16:00"], defaultTime: "16:00",
    cutoffDays: 3, cutoffTime: "16:00",
    closed: Date.now() < Date.parse("2027-01-06T00:00:00+09:00") ? [{ from: "12-28", to: "01-05" }] : [],
  };
}

export function kohgenWorkshop(lang: Lang): Experience {
  const [title,area,tagline,n1,b1,n2,b2,n3,b3,n4,b4,,,availabilityNote,langTag,cancellation,materials,excluded,sachets,blending,room,galleryNote,group,duration,minutes,start,end,ages] = copy[lang];
  const courses = [
    ["incense", n1, b1, "60–90"], ["sachet", n2, b2, "60"],
    ["kneaded", n3, b3, "60"], ["woods", n4, b4, "60"],
  ] as const;
  const [selection, guidance, question, answer] = {
    ja: ["香りを作る、聞く", "初めてでも参加可能", "1回で4つの講座をすべて体験できますか？", "1回につき1講座です。希望の講座と日時をお知らせください。先約がある場合は、同じ講座でのご参加をご案内することがあります。"],
    en: ["Create or compare", "Beginners welcome", "Can I take all four courses in one session?", "Choose one course per session. If another group has booked first, the same course may be offered to everyone."],
    fr: ["Composer ou comparer", "Débutants bienvenus", "Puis-je suivre les quatre ateliers en une séance ?", "Vous choisissez un atelier par séance. Le premier groupe inscrit peut déterminer le thème commun."],
    es: ["Crear o comparar", "Para principiantes", "¿Puedo hacer los cuatro talleres en una sesión?", "Se elige un taller por sesión. Si ya hay una reserva, es posible que se ofrezca el mismo taller a todo el grupo."],
    ko: ["향 만들기와 비교", "초보자 환영", "한 번에 네 강좌를 모두 체험하나요?", "한 번에 한 강좌를 선택합니다. 먼저 예약한 분과 같은 강좌에 참여할 수 있습니다."],
    "zh-tw": ["調香或品香", "歡迎初學者", "一次可以參加四種課程嗎？", "每次選一種課程。如已有其他預約，可能需與其他旅客參加相同課程。"],
  }[lang];
  const info = kohgenDetails[lang];
  const photo = "/images/kohgen-ueno-incense-";
  return {
    slug: "kohgen-ueno-incense", city: "tokyo", category: "incense", status: "live", bookingType: "request",
    availability: kohgenCalendar(), cancellationTiers: [{ until: 3, rate: 0 }, { until: 0, rate: 100 }], cancellationCutoffTime: "16:00",
    flow: publicCopy[lang].flow, replyNote: publicCopy[lang].reply, notesHint: publicCopy[lang].notes, cta: { label: publicCopy[lang].request, lead: publicCopy[lang].reply },
    title, area, tagline, duration, group, ages, langTag, galleryNote,
    img: photo + "room.webp", alt: room,
    gallery: [
      { img: photo + "mortar.webp", alt: blending },
      { img: photo + "sachets.webp", alt: sachets },
      { img: photo + "shapes.webp", alt: info.shapesAlt },
      { img: photo + "shop.webp", alt: publicCopy[lang].shop },
    ],
    price: "¥9,625", priceUnit: "person", taxIncluded: true, partySize: { min: 1, max: 8, default: 1 },
    pricing: { planNoun: "plan", plans: courses.map(([id]) => ({ id, regular: 9625 })) },
    plansLead: info.lead,
    planText: Object.fromEntries(courses.map(([id,name,blurb,time]) => [id, { label: name, name, performers: time + minutes, blurb }])),
    overview: [guide[lang].intro, availabilityNote], whatYoullDo: courses.map(([,name]) => name),
    availabilityNote, cancellation,
    highlights: [
      { icon: "brush", title: selection, body: [n1,n2,n3,n4].join(" · ") },
      { icon: "group", title: guidance, body: group + " · " + duration },
      { icon: "chat", title: langTag, body: guide[lang].questions[3].a },
    ],
    faq: [guide[lang].questions[0], guide[lang].questions[1], { q: question, a: answer }, ...guide[lang].questions.slice(2)],
    map: { query: "Nezu Station, Tokyo, Japan", zoom: 15 }, mapNote: info.mapNote,
    scheduleNote: info.scheduleNote,
    schedule: [
      { time: "16:00", title: start, body: langTag },
      { time: "①", title: info.welcome, body: info.intro, img: photo + "room.webp" },
      { time: "②", title: info.session, body: info.practice, img: photo + "mortar.webp" },
      { time: "17:00–17:30", title: info.finish, body: info.length },
    ],
    itinerary: ["16:00 — " + start, "17:00–17:30 — " + end],
    goodToKnow: [availabilityNote,langTag], story: { heading: title, body: tagline },
    includedShort: materials, included: [materials], notIncluded: [excluded],
    interpreter: false, skipSiteFaq: true,
  };
}
