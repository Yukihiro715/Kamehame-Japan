export type Confirmation={entry:string;title:string;revision:number;contact:{email:string;facility:string}}
const escape=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
export function listingNotice(c:Confirmation,attempt='initial'){
 const url='https://admin.kamehame-japan.com/?entry='+encodeURIComponent(c.entry)
 const greeting=c.contact.facility+' ご担当者様'
 const title='「'+c.title+'」'
 const intro='KAMEHAME JAPANで掲載原稿を作成しました。料金や体験内容をご確認いただき、必要に応じて修正のうえ「内容を確認して審査申請」を押してください。'
 const note='このメールを受け取ったアドレスでログインしてください。初めての方はGoogleログインまたは初回登録をご利用ください。原稿は審査後に公開準備を進めます。'
 const footer='KAMEHAME JAPAN ｜ 株式会社プロセント'
 return {to:c.contact.email,subject:'【KAMEHAME JAPAN】掲載内容のご確認をお願いします '+title.replace(/[\r\n\t]/g,' '),
 idempotencyKey:'listing-'+c.entry+'-'+c.revision+'-'+attempt,
 text:[greeting,title,intro,'掲載内容を確認する\n'+url,note,footer].join('\n\n'),
 html:'<div style="font:15px/1.8 sans-serif;color:#24231f;max-width:560px;margin:auto;padding:20px"><b>KAMEHAME JAPAN</b><p>'+escape(greeting)+'</p><h2 style="font-size:20px">'+escape(title)+'</h2><p>'+intro+'</p><p style="margin:26px 0"><a href="'+url+'" style="display:inline-block;padding:13px 22px;background:#c13d10;color:white;font-weight:bold;text-decoration:none;border-radius:8px">掲載内容を確認する</a></p><p>'+note+'</p><a href="'+url+'" style="overflow-wrap:anywhere">'+url+'</a><p>'+footer+'</p></div>'}
}
