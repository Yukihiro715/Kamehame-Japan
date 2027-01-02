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
    details:"Photos are illustrative. Vehicle, campsite and views may vary.",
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
    details:"写真はイメージです。車両・施設・眺望は確約できません。",
    quote:"グループごとのお見積もり",process:"メールで運転条件やご希望を伺い、空き状況を確認して総額とキャンセル条件をお送りします。相談時の予約確定・決済はありません。",cta:"見積もりを依頼する",age:"運転者の年齢",licence:"免許の発行国・地域",note:"任意・お子様の年齢、免許の種類、ご希望など。証明書番号は不要です。"
  },
  es:{
    title:"El monte Fuji en autocaravana",intro:"Recoge la autocaravana en Tokio y pasa dos noches en los Cinco Lagos del Fuji. Desayuna junto al agua y disfruta de un baño termal después de visitar el lago Motosu.",
    duration:"3 días y 2 noches",mode:"Conduces tú",route:"Ida y vuelta desde Tokio",photos:["Camping junto al monte Fuji","Autocaravana al anochecer","Mañana junto al lago","Bosque cerca del Fuji","Lago Kawaguchi"],
    sample:"Itinerario de ejemplo",days:[
      ["De Tokio a los Cinco Lagos","Aprende a preparar las camas y conectar la electricidad. Compra la cena y llega al camping antes del cierre de recepción."],
      ["Lago Motosu y aguas termales","Si está despejado, disfruta de las vistas del Fuji desde la orilla. Visita las cascadas de Shiraito o relájate en un onsen antes de volver."],
      ["Del lago Kawaguchi a Tokio","Si el tráfico lo permite, pasea junto al lago. Reserva tiempo para repostar y devolver el vehículo en Tokio."]],
    details:"Fotos ilustrativas. El vehículo, el camping y las vistas pueden variar.",
    quote:"Presupuesto para tu grupo",process:"Por correo confirmaremos los requisitos para conducir y la disponibilidad antes de enviarte el total y las condiciones de cancelación. La consulta no implica reserva ni pago.",cta:"Pedir presupuesto",age:"Edad del conductor",licence:"País o región de expedición del permiso",note:"Opcional · Edades de los niños, tipo de permiso y preferencias. Omite números de documentos."
  },
  fr:{
    title:"Le mont Fuji en camping-car",intro:"Partez de Tokyo pour deux nuits dans la région des cinq lacs du Fuji. Prenez le petit déjeuner au bord de l’eau et profitez d’un bain thermal après le lac Motosu.",
    duration:"3 jours et 2 nuits",mode:"Vous conduisez",route:"Départ et retour à Tokyo",photos:["Camping face au mont Fuji","Camping-car au crépuscule","Matin au bord du lac","Forêt au pied du Fuji","Lac Kawaguchi"],
    sample:"Exemple de parcours",days:[
      ["De Tokyo aux cinq lacs","Découvrez les couchages et les branchements électriques. Faites les courses pour le dîner et rejoignez le camping avant la fermeture de l’accueil."],
      ["Lac Motosu et sources chaudes","Par temps clair, admirez le Fuji depuis la rive. Passez par les chutes de Shiraito ou détendez-vous dans un onsen avant de rentrer au camping."],
      ["Du lac Kawaguchi à Tokyo","Si la circulation le permet, promenez-vous au bord du lac. Prévoyez le temps de faire le plein et de rendre le véhicule à Tokyo."]],
    details:"Photos indicatives. Véhicule, emplacement et vue peuvent varier.",
    quote:"Un devis pour votre groupe",process:"Nous vérifierons par e-mail votre permis et les disponibilités avant de vous adresser le total et les conditions d’annulation. Aucun paiement ni réservation à ce stade.",cta:"Demander un devis",age:"Âge du conducteur",licence:"Pays ou région de délivrance du permis",note:"Facultatif · Âge des enfants, type de permis, préférences. Sans numéro de document."
  },
  "zh-tw":{
    title:"富士山露營車自駕之旅",intro:"從東京取車，在富士五湖住兩晚。早晨在湖邊吃早餐，開車前往本栖湖，回營地前再泡個溫泉。",
    duration:"三天兩夜",mode:"自行駕駛",route:"東京往返",photos:["可眺望富士山的湖畔營地","傍晚的露營車","湖畔早晨","富士山麓的森林","河口湖"],
    sample:"參考行程",days:[
      ["從東京前往富士五湖","取車時了解床鋪與電源的使用方式，沿途採買晚餐食材，在報到時間結束前抵達營地。"],
      ["本栖湖與溫泉","天氣晴朗時，可一邊喝咖啡一邊欣賞湖對面的富士山。下午到白絲瀑布散步或泡溫泉，再返回營地。"],
      ["從河口湖返回東京","收拾裝備後，視交通情況沿湖散步，預留加油與回東京還車的時間。"]],
    details:"照片僅供參考，車型、營地及景觀依實際情況而定。",
    quote:"專屬行程報價",process:"我們會以電子郵件確認駕駛資格與需求，查詢空位後提供總價及取消條款。詢價不代表預訂成功，無須付款。",cta:"索取報價",age:"駕駛人年齡",licence:"駕照核發國家或地區",note:"選填・兒童年齡、駕照類型及其他需求。請勿提供證件號碼。"
  },
  ko:{
    title:"캠핑카로 떠나는 후지산 여행",intro:"도쿄에서 캠핑카를 인수하고 후지 5호 지역에서 이틀 밤을 보내세요. 호숫가에서 아침을 먹고 모토스호로 드라이브한 뒤 온천에 들러 보세요.",
    duration:"2박 3일",mode:"직접 운전",route:"도쿄 왕복",photos:["후지산이 보이는 호숫가 캠핑장","해 질 무렵의 캠핑카","호숫가의 아침","후지산 근처의 숲","가와구치호"],
    sample:"추천 일정",days:[
      ["도쿄에서 후지 5호로","침대와 전원 사용법을 익히고 저녁 장을 본 뒤 접수 마감 전에 캠핑장에 도착합니다."],
      ["모토스호와 온천","맑은 날에는 호수 건너 후지산을 보며 커피를 즐겨 보세요. 시라이토 폭포를 산책하거나 온천에 들렀다가 캠핑장으로 돌아옵니다."],
      ["가와구치호에서 도쿄로","교통 상황에 따라 호숫가를 산책한 뒤 주유와 반납 시간을 고려해 도쿄로 돌아옵니다."]],
    details:"사진은 예시이며 차량, 캠핑장과 전망은 달라질 수 있습니다.",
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

type TravelGuide = {
  stay: string; base: string; timing: [string,string,string]; extras: [string,string,string];
  budget: string; costs: [string,string[],string,string[]]; faq: string; questions:[string,string][];
};
export const travelGuide: Record<Lang,TravelGuide> = {
  ja:{
    stay:"湖畔で過ごす、ふたつの夜",base:"おすすめは同じキャンプ場に2連泊。2日目の朝、テントを片付けて次の宿に急ぐ必要はありません。車で出かけて戻れる区画を優先し、ご希望に合わせて湖への近さや電源の有無を確認します。",
    timing:["午前に出発・午後に設営","朝は湖畔・午後は自由に","午前に撤収・夕方までに返却"],
    extras:["初日は明るいうちに駐車して、寝具を広げてみましょう。日が暮れたら、ランタンの灯りで夕食を。","湖を眺めながら温かいカレー麺を味わうのもおすすめ。晴れたら散策を長めに、雨なら温泉でゆっくり過ごせます。","立ち寄り先は一か所に絞るのがおすすめです。渋滞が予想される日は、朝食のあと早めに東京へ出発します。"],
    budget:"旅行費用の内訳",costs:["お見積もりで確認",["車両3日分とキャンプ場2泊分","寝具、調理用品、テーブル・椅子の有無と追加料金","補償内容、免責額、休業補償の条件"],"現地で別途お支払い",["燃料代、高速道路料金、駐車料金","食材、飲み物、薪などの消耗品","温泉や観光施設の利用料"]],
    faq:"よくあるご質問",questions:[
      ["日本での運転に必要な書類は？","免許の発行国・地域、運転者の年齢、免許の種類をお知らせください。日本で有効な書類と貸出条件を確認します。相談時に免許証や旅券の番号・画像は必要ありません。"],
      ["子ども連れや3名以上でも利用できますか？","お子様の年齢と全員の人数をお知らせください。乗車定員と就寝定員は異なる場合があります。ベッドの配置、チャイルドシート、荷物を置くスペースも確認してご提案します。"],
      ["車内にトイレやシャワーはありますか？","車種によって異なります。キャンプ場の共用設備も含めてご案内します。車内トイレや暖房、電源が必須の場合は、ご相談時にお知らせください。"],
      ["富士山が見える区画を指定できますか？","眺望のご希望は伺えますが、天候や区画の割り当てによっては見えないことがあります。雨の日は温泉や屋内の立ち寄り先を組み合わせられます。"],
      ["いつ予約が確定しますか？","ご相談後に車両と2泊分の空きを調べ、受取・返却場所、総額、支払い方法、荒天時やキャンセル時の条件をお送りします。フォーム送信だけでは予約は確定しません。"]]},
  en:{
    stay:"Two nights, one campsite",base:"We suggest staying at the same campsite both nights. Take your time over breakfast on day two, then drive out without having to find a new place to stay. We’ll check re-entry rules, lakeside access and power hookups for your dates.",
    timing:["Morning pickup · Afternoon setup","A lakeside morning · A flexible afternoon","Morning departure · Return by evening"],
    extras:["Park before dark and try out the sleeping layout. When the light fades, settle in for dinner by lantern light.","Pack a cup of curry noodles for a warm lakeside lunch. On a clear day, linger on the trail. If it rains, spend longer at the hot spring.","Plan for one stop on the way back. If the roads look busy, leave soon after breakfast."],
    budget:"What to budget for",costs:["In your itemised quote",["Three days of van rental and two nights at a campsite","Availability and cost of bedding, cookware, tables and chairs","Insurance options, excess and vehicle downtime charges"],"Pay as you go",["Fuel, tolls and parking","Groceries, drinks and firewood","Hot springs and attraction tickets"]],
    faq:"Frequently asked questions",questions:[
      ["What do I need to drive in Japan?","Tell us your age, licence type and where it was issued. We’ll check the documents valid in Japan and the rental company’s conditions. Please leave licence and passport numbers or scans out of your enquiry."],
      ["Can we bring children or travel with more than two people?","Send the total number of travellers and children’s ages. A van may have more seats than beds. We’ll check the sleeping layout, child seats and room for your bags."],
      ["Does the van have a toilet or shower?","This depends on the vehicle. We’ll explain which facilities are in the van and which are shared at the campsite. Mention any must-haves such as heating, a toilet on board or a power hookup."],
      ["Can we reserve a pitch with a view of Fuji?","We can request a view, but pitch allocation and weather affect visibility. An onsen or an indoor stop makes a good rainy-day alternative."],
      ["When is my booking confirmed?","We check the van and both nights, then email the pickup and return locations, total, payment instructions and cancellation terms, including weather closures. Sending the form does not reserve a van or pitch."]]},
  es:{
    stay:"Dos noches en el mismo camping",base:"Nuestra propuesta es dormir ambas noches en el mismo camping. Así podrás desayunar sin prisas el segundo día. Consultaremos las normas de reentrada, el acceso al lago y las tomas de corriente.",
    timing:["Recogida por la mañana · Llegada por la tarde","Mañana en el lago · Tarde libre","Salida por la mañana · Devolución por la tarde"],
    extras:["Aparca antes de que oscurezca y prepara las camas. Al caer la noche, cena a la luz de una lámpara.","Prueba unos fideos calientes al curry junto al lago. Si llueve, aprovecha para pasar más tiempo en el onsen.","Elige una sola parada de regreso. Si se prevé tráfico, sal después de desayunar."],
    budget:"Gastos del viaje",costs:["En el presupuesto",["Alquiler de tres días y dos noches de camping","Disponibilidad y coste de ropa de cama, menaje, mesa y sillas","Cobertura, franquicia y cargos por inmovilización"],"Gastos por tu cuenta",["Combustible, peajes y aparcamiento","Comida, bebidas y leña","Baños termales y entradas"]],
    faq:"Preguntas frecuentes",questions:[
      ["¿Qué documentos necesito para conducir?","Indica tu edad, el tipo de permiso y dónde se expidió. Comprobaremos qué documentos son válidos en Japón y las condiciones del alquiler. No envíes números ni fotos de documentos."],
      ["¿Podemos viajar con niños o en un grupo de más de dos?","Indica el total de viajeros y las edades de los niños. Comprobaremos las plazas para dormir, las sillas infantiles y el espacio para el equipaje."],
      ["¿Hay baño y ducha en el vehículo?","Depende del modelo. Te indicaremos qué servicios son compartidos en el camping. Avísanos si necesitas calefacción, aseo a bordo o conexión eléctrica."],
      ["¿Se garantiza una vista del Fuji?","Podemos solicitarla, pero depende de la parcela y del tiempo. Si llueve, puedes visitar un onsen o un lugar cubierto."],
      ["¿Cuándo se confirma la reserva?","Tras comprobar la disponibilidad, te enviaremos los puntos de recogida y devolución, el total y las condiciones de pago y cancelación, incluidos cierres por mal tiempo. La consulta no reserva plazas."]]},
  fr:{
    stay:"Deux nuits au même endroit",base:"Nous conseillons de passer les deux nuits dans le même camping pour profiter tranquillement du deuxième matin. Nous vérifierons les horaires de retour, l’accès au lac et les branchements électriques.",
    timing:["Prise en charge le matin · Installation l’après-midi","Matin au lac · Après-midi libre","Départ le matin · Retour en fin de journée"],
    extras:["Garez-vous avant la nuit et préparez les couchages. Le soir, dînez à la lumière d’une lanterne.","Essayez les nouilles chaudes au curry au bord du lac. En cas de pluie, prolongez votre pause à l’onsen.","Prévoyez un seul arrêt sur le retour. Si la circulation s’annonce dense, partez dès la fin du petit déjeuner."],
    budget:"Budget du voyage",costs:["Sur le devis détaillé",["Trois jours de location et deux nuits au camping","Disponibilité et tarif de la literie, des ustensiles, de la table et des chaises","Assurance, franchise et frais d’immobilisation"],"À régler sur place",["Carburant, péages et stationnement","Courses, boissons et bois de chauffage","Bains thermaux et visites"]],
    faq:"Questions fréquentes",questions:[
      ["Quels documents faut-il pour conduire au Japon ?","Précisez votre âge, le type de permis et son lieu de délivrance. Nous vérifierons les documents valables au Japon et les conditions du loueur. N’envoyez ni numéro ni copie de document."],
      ["Peut-on voyager avec des enfants ou à plus de deux ?","Indiquez le nombre de voyageurs et l’âge des enfants. Nous vérifierons les couchages, les sièges enfants et la place pour les bagages."],
      ["Y a-t-il une douche et des toilettes à bord ?","Cela dépend du modèle. Nous préciserons les équipements partagés au camping. Signalez tout besoin de chauffage, de toilettes à bord ou de branchement électrique."],
      ["Peut-on garantir une vue sur le Fuji ?","Nous pouvons en faire la demande. La vue dépend de l’emplacement et de la météo. En cas de pluie, optez pour un onsen ou une visite en intérieur."],
      ["Quand la réservation est-elle confirmée ?","Après vérification des disponibilités, vous recevrez les lieux de départ et de retour, le prix total, les modalités de paiement et les conditions d’annulation, y compris en cas de fermeture météo. La demande seule ne réserve rien."]]},
  ko:{
    stay:"한 캠핑장에서 보내는 두 밤",base:"둘째 날 아침을 여유롭게 보내려면 한 캠핑장에서 연박하는 일정을 추천합니다. 차량 재입장 가능 여부와 호수 접근성, 전기 사용 조건을 확인해 드립니다.",
    timing:["오전 인수 · 오후 입실","오전 호숫가 산책 · 오후 자유 일정","오전 출발 · 저녁까지 반납"],
    extras:["해가 지기 전에 주차하고 잠자리를 준비하세요. 저녁에는 랜턴을 켜고 식사를 즐겨 보세요.","호숫가에서 따뜻한 카레 컵라면을 즐겨 보세요. 비가 오면 온천에 조금 더 머물러도 좋습니다.","돌아가는 길에는 한 곳만 들르는 것을 추천합니다. 정체가 예상되면 아침 식사 후 일찍 출발하세요."],
    budget:"여행 비용 안내",costs:["견적에서 확인할 항목",["차량 3일 대여 및 캠핑장 2박","침구, 조리 도구, 테이블과 의자 대여 가능 여부 및 비용","보험 보장 범위, 자기부담금 및 휴차 보상료"],"현지 별도 결제",["연료비, 통행료, 주차비","식재료, 음료, 장작","온천 이용료 및 관광지 입장료"]],
    faq:"자주 묻는 질문",questions:[
      ["운전에 필요한 서류는 무엇인가요?","운전자 나이와 면허 종류, 발급 국가 또는 지역을 알려주세요. 일본에서 유효한 서류와 대여 조건을 확인합니다. 여권이나 면허증 번호와 사진은 보내지 마세요."],
      ["아이와 함께 또는 3명 이상도 가능한가요?","전체 인원과 아이 나이를 알려주세요. 승차 인원과 취침 인원이 다를 수 있어 침대 배치, 카시트, 짐 공간을 확인합니다."],
      ["차 안에 화장실과 샤워 시설이 있나요?","차종에 따라 다릅니다. 캠핑장의 공용 시설도 함께 안내합니다. 난방, 차량 내 화장실, 전기가 꼭 필요하다면 알려주세요."],
      ["후지산이 보이는 자리를 예약할 수 있나요?","요청할 수 있지만 배정과 날씨에 따라 달라집니다. 비가 올 때는 온천이나 실내 관광지를 추천합니다."],
      ["예약은 언제 확정되나요?","차량과 캠핑장 확인 후 인수 및 반납 장소, 총액, 결제 방법과 악천후 시 취소 규정을 안내합니다. 문의만으로 예약되지는 않습니다."]]},
  "zh-tw":{
    stay:"兩晚住在同一個營地",base:"建議在同一個營地連住兩晚，第二天早上就能悠閒吃早餐再出發。我們會確認車輛再次入場的規定、前往湖畔的便利性及供電設備。",
    timing:["上午取車・下午抵達營地","上午遊湖・下午自由活動","上午離營・傍晚前還車"],
    extras:["趁天亮停好車，先試著鋪好床。入夜後，點起露營燈享用晚餐。","在湖畔享用一碗熱騰騰的咖哩泡麵。晴天可以多走一段步道，下雨則適合悠閒泡湯。","回程建議只安排一個景點。若預計塞車，早餐後就提早出發。"],
    budget:"旅行費用明細",costs:["報價時逐項確認",["三天租車費及兩晚營位費","寢具、廚具、桌椅的供應與租金","保險範圍、自負額及停駛營業損失補償"],"當地另付",["油費、過路費及停車費","食材、飲料和木柴","溫泉及景點門票"]],
    faq:"常見問題",questions:[
      ["在日本開車需要哪些文件？","請告知駕駛人年齡、駕照種類及核發地。我們會確認在日本有效的文件與租車條件。詢價時請勿提供證件號碼或照片。"],
      ["能帶小孩或三人以上同行嗎？","請告知總人數與兒童年齡。座位數和床位數可能不同，我們會確認床鋪配置、兒童安全座椅及行李空間。"],
      ["車內有廁所和淋浴設備嗎？","依車型而異。我們也會說明營地的共用設施。若需要暖氣、車內廁所或電源，請事先告知。"],
      ["能指定看得到富士山的營位嗎？","可以提出需求，但視野取決於營位分配和天氣。雨天可改為泡湯或參觀室內景點。"],
      ["何時確認預訂？","確認車輛及營位後，我們會提供取還車地點、總價、付款方式與取消條款，包括天候不佳導致休營的情況。送出詢問並不代表已完成預訂。"]]}
};
