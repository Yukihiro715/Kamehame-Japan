/** Public wording shared by the form and the server-side consent record. */
export const SUPPLIER_POLICY_VERSION = "2026-12-22-v4";
export const SUPPLIER_PRICE_NOTE = "掲載は無料です。予約手数料はKAMEHAME JAPANの掲載価格（税込）の20％、貴社の受取額は残りの80％です。例えば、掲載価格が10,000円なら、手数料は2,000円、受取額は8,000円です。ホテル・ガイド等への紹介料は当社が負担します。掲載価格は一般価格と異なる場合があり、公開前に貴社と合意のうえ決定します。";
export const SUPPLIER_SCOPE_NOTE = "対応対象はKAMEHAME JAPAN経由のお問い合わせ・予約です。受入可否の確認、体験の提供、当日の安全管理は事業者様にお願いします。通訳・送迎や特別な対応は個別に条件を確認します。";
export const SUPPLIER_STATUSES = { pending: "受付済み", reviewing: "審査中", needs_info: "追加確認", approved: "掲載準備可", rejected: "見送り" } as const;
export type SupplierStatus = keyof typeof SUPPLIER_STATUSES;
