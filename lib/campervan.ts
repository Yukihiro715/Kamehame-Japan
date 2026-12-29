import type { Lang } from "./i18n";

type Trip = {
  title:string; intro:string; duration:string; mode:string; route:string;
  photos:string[]; sample:string; days:[string,string][]; details:string;
  quote:string; process:string; cta:string; age:string; licence:string; note:string;
};

export const campervan:Record<Lang, Trip> = {
  en:{
    title:"Mt. Fuji by campervan",intro:"Pick up your campervan in Tokyo and spend two nights in the Fuji Five Lakes area. Wake up near the water, take a slow drive to Lake Motosu and stop for an onsen on the way back to camp.",
    duration:"3 days, 2 nights",mode:"Self-drive",route:"Tokyo round trip",
    photos:["Lakeside camping below Mt. Fuji","Campervan at dusk","A morning by the lake","Forest near Mt. Fuji","Lake Kawaguchi"],
    sample:"A sample itinerary",days:[
      ["Tokyo to the Fuji Five Lakes","Learn how to set up the beds and use the power supply at the rental depot. Pick up dinner supplies and reach camp before check-in closes."],
      ["Lake Motosu and an onsen","Start with coffee and a view of the lake. If the sky clears, look for Fuji across the water. Choose a walk at Shiraito Falls or a hot spring before returning to camp."],
      ["Lake Kawaguchi to Tokyo","Pack up and take a lakeside stroll if traffic allows. Allow time to refuel and return the van to the Tokyo depot."]],
    details:"Photos are illustrative. Vehicle, campsite and views may vary. We’ll itemise the rental, two nights at a campsite, equipment and cover. Fuel, tolls, parking, meals and baths are extra.",
    quote:"A quote for your group",process:"We’ll email you to confirm your driving documents, check availability and send the total and cancellation terms. No booking or payment at this stage.",
    cta:"Request a quote",age:"Driver’s age",licence:"Licence issuing country or region",note:"Optional · Children’s ages, licence type or preferences. Please omit document numbers."
  },
  ja:{
    title:"キャンピングカーで巡る富士山と富士五湖",intro:"東京で車を受け取り、富士五湖で2泊。湖畔での朝ごはん、本栖湖へのドライブ、帰り道の温泉まで、ご自身のペースで楽しめる旅です。",
    duration:"2泊3日",mode:"ご自身で運転",route:"東京発着",photos:["富士山を望む湖畔のキャンプ場","夕暮れのキャンピングカー","湖畔で過ごす朝","富士山麓の森","河口湖"],
    sample:"モデルコース",days:[
      ["東京から富士五湖へ","営業所でベッドの設営や電源の使い方を確認。途中で夕食の食材を買い、受付終了までに余裕を持ってキャンプ場へ。"],
      ["本栖湖と日帰り温泉","湖畔でコーヒーを飲み、晴れたら湖越しの富士山を眺めます。午後は白糸の滝の散策や温泉を楽しみ、キャンプ場へ戻ります。"],
      ["河口湖を散策して東京へ","撤収後、道路状況に余裕があれば河口湖を散策。給油と返却時間を考慮して東京の営業所へ戻ります。"]],
    details:"写真はイメージです。車両・施設・眺望は確約できません。車両、2泊分の区画、用品、補償の内訳は見積もり時にご案内します。燃料、高速代、駐車料、食費、入浴料は別途です。",
    quote:"グループごとのお見積もり",process:"メールで運転条件やご希望を伺い、空き状況を確認して総額とキャンセル条件をお送りします。相談時の予約確定・決済はありません。",cta:"見積もりを依頼する",age:"運転者の年齢",licence:"免許の発行国・地域",note:"任意・お子様の年齢、免許の種類、ご希望など。証明書番号は不要です。"
  },
  es:{
    title:"El monte Fuji en autocaravana",intro:"Recoge la autocaravana en Tokio y pasa dos noches en los Cinco Lagos del Fuji. Desayuna junto al agua y disfruta de un baño termal después de visitar el lago Motosu.",
    duration:"3 días y 2 noches",mode:"Conduces tú",route:"Ida y vuelta desde Tokio",photos:["Camping junto al monte Fuji","Autocaravana al anochecer","Mañana junto al lago","Bosque cerca del Fuji","Lago Kawaguchi"],
    sample:"Itinerario de ejemplo",days:[
      ["De Tokio a los Cinco Lagos","Aprende a preparar las camas y conectar la electricidad. Compra la cena y llega al camping antes del cierre de recepción."],
      ["Lago Motosu y aguas termales","Si está despejado, disfruta de las vistas del Fuji desde la orilla. Visita las cascadas de Shiraito o relájate en un onsen antes de volver."],
      ["Del lago Kawaguchi a Tokio","Si el tráfico lo permite, pasea junto al lago. Reserva tiempo para repostar y devolver el vehículo en Tokio."]],
    details:"Fotos ilustrativas. El vehículo, el camping y las vistas pueden variar. El presupuesto detalla alquiler, parcela para dos noches, equipo y cobertura. Combustible, peajes, aparcamiento, comidas y baños aparte.",
    quote:"Presupuesto para tu grupo",process:"Por correo confirmaremos los requisitos para conducir y la disponibilidad antes de enviarte el total y las condiciones de cancelación. La consulta no implica reserva ni pago.",cta:"Pedir presupuesto",age:"Edad del conductor",licence:"País o región de expedición del permiso",note:"Opcional · Edades de los niños, tipo de permiso y preferencias. Omite números de documentos."
  },
  fr:{
    title:"Le mont Fuji en camping-car",intro:"Partez de Tokyo pour deux nuits dans la région des cinq lacs du Fuji. Prenez le petit déjeuner au bord de l’eau et profitez d’un bain thermal après le lac Motosu.",
    duration:"3 jours et 2 nuits",mode:"Vous conduisez",route:"Départ et retour à Tokyo",photos:["Camping face au mont Fuji","Camping-car au crépuscule","Matin au bord du lac","Forêt au pied du Fuji","Lac Kawaguchi"],
    sample:"Exemple de parcours",days:[
      ["De Tokyo aux cinq lacs","Découvrez les couchages et les branchements électriques. Faites les courses pour le dîner et rejoignez le camping avant la fermeture de l’accueil."],
      ["Lac Motosu et sources chaudes","Par temps clair, admirez le Fuji depuis la rive. Passez par les chutes de Shiraito ou détendez-vous dans un onsen avant de rentrer au camping."],
      ["Du lac Kawaguchi à Tokyo","Si la circulation le permet, promenez-vous au bord du lac. Prévoyez le temps de faire le plein et de rendre le véhicule à Tokyo."]],
    details:"Photos indicatives. Véhicule, emplacement et vue peuvent varier. Le devis détaille la location, les deux nuits, le matériel et les garanties. Carburant, péages, stationnement, repas et bains en supplément.",
    quote:"Un devis pour votre groupe",process:"Nous vérifierons par e-mail votre permis et les disponibilités avant de vous adresser le total et les conditions d’annulation. Aucun paiement ni réservation à ce stade.",cta:"Demander un devis",age:"Âge du conducteur",licence:"Pays ou région de délivrance du permis",note:"Facultatif · Âge des enfants, type de permis, préférences. Sans numéro de document."
  },
  "zh-tw":{
    title:"富士山露營車自駕之旅",intro:"從東京取車，在富士五湖住兩晚。早晨在湖邊吃早餐，開車前往本栖湖，回營地前再泡個溫泉。",
    duration:"三天兩夜",mode:"自行駕駛",route:"東京往返",photos:["可眺望富士山的湖畔營地","傍晚的露營車","湖畔早晨","富士山麓的森林","河口湖"],
    sample:"參考行程",days:[
      ["從東京前往富士五湖","取車時了解床鋪與電源的使用方式，沿途採買晚餐食材，在報到時間結束前抵達營地。"],
      ["本栖湖與溫泉","天氣晴朗時，可一邊喝咖啡一邊欣賞湖對面的富士山。下午到白絲瀑布散步或泡溫泉，再返回營地。"],
      ["從河口湖返回東京","收拾裝備後，視交通情況沿湖散步，預留加油與回東京還車的時間。"]],
    details:"照片僅供參考，車型、營地及景觀依實際情況而定。報價將列明租車、兩晚營位、裝備及保障內容。油費、過路費、停車費、餐費及溫泉費另計。",
    quote:"專屬行程報價",process:"我們會以電子郵件確認駕駛資格與需求，查詢空位後提供總價及取消條款。詢價不代表預訂成功，無須付款。",cta:"索取報價",age:"駕駛人年齡",licence:"駕照核發國家或地區",note:"選填・兒童年齡、駕照類型及其他需求。請勿提供證件號碼。"
  },
  ko:{
    title:"캠핑카로 떠나는 후지산 여행",intro:"도쿄에서 캠핑카를 인수하고 후지 5호 지역에서 이틀 밤을 보내세요. 호숫가에서 아침을 먹고 모토스호로 드라이브한 뒤 온천에 들러 보세요.",
    duration:"2박 3일",mode:"직접 운전",route:"도쿄 왕복",photos:["후지산이 보이는 호숫가 캠핑장","해 질 무렵의 캠핑카","호숫가의 아침","후지산 근처의 숲","가와구치호"],
    sample:"추천 일정",days:[
      ["도쿄에서 후지 5호로","침대와 전원 사용법을 익히고 저녁 장을 본 뒤 접수 마감 전에 캠핑장에 도착합니다."],
      ["모토스호와 온천","맑은 날에는 호수 건너 후지산을 보며 커피를 즐겨 보세요. 시라이토 폭포를 산책하거나 온천에 들렀다가 캠핑장으로 돌아옵니다."],
      ["가와구치호에서 도쿄로","교통 상황에 따라 호숫가를 산책한 뒤 주유와 반납 시간을 고려해 도쿄로 돌아옵니다."]],
    details:"사진은 예시이며 차량, 캠핑장과 전망은 달라질 수 있습니다. 차량 대여, 2박 사이트, 장비와 보장 내역을 견적에 명시합니다. 연료비, 통행료, 주차비, 식사와 온천은 별도입니다.",
    quote:"일행별 맞춤 견적",process:"이메일로 운전 자격과 요청 사항을 확인하고 예약 가능 여부를 조회한 뒤 총액과 취소 규정을 안내합니다. 문의 단계에서 예약이나 결제는 진행되지 않습니다.",cta:"견적 요청",age:"운전자 나이",licence:"면허 발급 국가 또는 지역",note:"선택 사항 · 어린이 나이, 면허 종류, 요청 사항. 증명서 번호는 적지 마세요."
  }
};

export const rates = [211000, 237000, 269000] as const;
export const guide: Record<Lang, {
  photo: string; heading: string; unit: string; tiers: [string,string,string]; from: string; note: string
}> = {
  ja: {photo:"朝霧高原付近から望む富士山とキャンピングカー",heading:"料金の目安",unit:"大人2名・1台・2泊3日の合計",tiers:["通常の平日","週末を含む日程","繁忙期"],from:"〜",note:"日程・車種・空き状況により料金は変わります。"},
  en: {photo:"Campervan near the Asagiri Plateau with Mt. Fuji behind it",heading:"Guide prices",unit:"Total for 2 adults · 1 van · 3 days, 2 nights",tiers:["Weekdays","Includes a weekend","Peak season"],from:"From ",note:"Prices vary by date, vehicle and availability."},
  fr: {photo:"Camping-car face au mont Fuji près du plateau d’Asagiri",heading:"Tarifs indicatifs",unit:"Total pour 2 adultes · 1 véhicule · 3 jours et 2 nuits",tiers:["En semaine","Week-end inclus","Haute saison"],from:"Dès ",note:"Le prix dépend des dates, du véhicule et des disponibilités."},
  es: {photo:"Autocaravana junto al monte Fuji cerca de la meseta de Asagiri",heading:"Precios orientativos",unit:"Total para 2 adultos · 1 vehículo · 3 días y 2 noches",tiers:["Entre semana","Con fin de semana","Temporada alta"],from:"Desde ",note:"El precio depende de las fechas, el vehículo y la disponibilidad."},
  ko: {photo:"아사기리 고원 근처의 캠핑카와 후지산",heading:"예상 요금",unit:"성인 2명 · 차량 1대 · 2박 3일 총액",tiers:["일반 평일","주말 포함","성수기"],from:"부터",note:"날짜, 차종 및 예약 가능 여부에 따라 요금이 달라집니다."},
  "zh-tw": {photo:"朝霧高原附近的露營車與富士山",heading:"參考價格",unit:"成人 2 位・1 輛車・三天兩夜總價",tiers:["一般平日","含週末","旺季"],from:"起",note:"價格依日期、車型與供應情況而異。"}
};
