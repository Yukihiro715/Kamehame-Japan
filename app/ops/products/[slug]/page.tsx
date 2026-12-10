import { GuideProductDetail } from "@/components/portal/ops/guide-products";
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return <GuideProductDetail key={slug} slug={slug}/>}
