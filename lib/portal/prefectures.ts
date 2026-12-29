/** Partner portal: the prefecture each catalogue city belongs to, with a
 *  centre point for the experience map when a product has no exact pin.
 *  Ordered north to south so filters read like a map of Japan. */
export interface PrefectureInfo { ja: string; en: string; lat: number; lng: number }

export const CITY_PREFECTURE: Record<string, PrefectureInfo> = {
  hakuba: { ja: "長野県", en: "Nagano", lat: 36.698, lng: 137.862 },
  kanazawa: { ja: "石川県", en: "Ishikawa", lat: 36.578, lng: 136.648 },
  tokyo: { ja: "東京都", en: "Tokyo", lat: 35.681, lng: 139.767 },
  nagoya: { ja: "愛知県", en: "Aichi", lat: 35.170, lng: 136.882 },
  kyoto: { ja: "京都府", en: "Kyoto", lat: 35.011, lng: 135.768 },
  shiga: { ja: "滋賀県", en: "Shiga", lat: 35.004, lng: 135.868 },
  niigata: { ja: "新潟県", en: "Niigata", lat: 37.902, lng: 139.023 },
  tokushima: { ja: "徳島県", en: "Tokushima", lat: 34.066, lng: 134.559 },
  osaka: { ja: "大阪府", en: "Osaka", lat: 34.702, lng: 135.495 },
  himeji: { ja: "兵庫県", en: "Hyogo", lat: 34.826, lng: 134.690 },
  hiroshima: { ja: "広島県", en: "Hiroshima", lat: 34.397, lng: 132.459 },
  yamaguchi: { ja: "山口県", en: "Yamaguchi", lat: 34.186, lng: 131.471 },
  matsuyama: { ja: "愛媛県", en: "Ehime", lat: 33.839, lng: 132.766 },
  saijo: { ja: "愛媛県", en: "Ehime", lat: 33.913, lng: 133.187 },
  yakushima: { ja: "鹿児島県", en: "Kagoshima", lat: 30.355, lng: 130.520 },
  okinawa: { ja: "沖縄県", en: "Okinawa", lat: 26.212, lng: 127.681 },
};

const ORDER = Object.keys(CITY_PREFECTURE);

/** The prefecture label for a city; unknown cities fall back to the given area text. */
export function prefectureOf(city: string, fallback: { ja: string; en: string }): PrefectureInfo {
  return CITY_PREFECTURE[city] ?? { ...fallback, lat: 36.2, lng: 138.25 };
}

/** Prefecture keys (the city slug of the first city in each) in north-to-south order. */
export function prefectureOrder(a: string, b: string) {
  const ia = ORDER.indexOf(a), ib = ORDER.indexOf(b);
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
}
