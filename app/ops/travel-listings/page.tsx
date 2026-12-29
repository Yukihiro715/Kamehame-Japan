"use client"
import {usePortal} from "@/components/portal/shell"
import News from "./News"
import Travel from "./Travel"
async function api(action:string,args:object={}){
 const res=await fetch("/api/creator-office",{method:"POST",headers:{"Content-Type":"application/json","x-kh-portal":"1"},body:JSON.stringify({...args,action})})
 if(!res.ok)throw Error(res.status===409?"原稿が更新されています。一覧から開き直してください。":res.status===400?"入力内容と公開URLを確認してください。":"施設の利用状態と通信状況を確認し、一覧を更新してください。")
 return res.json()
}
export default function Page(){
 const {me}=usePortal()
 return !me.demo&&me.roles?.includes("ops_admin")?<><News api={api}/><Travel ops api={api}/></>:<p>運営管理者のみ閲覧できます。</p>
}
