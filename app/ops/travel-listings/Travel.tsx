'use client'
import {useEffect,useState} from 'react'
import './travel.css'
type Fields=Record<string,string>
type Row={id:string;host:number;facility:string;email:string;title:string;stage:string;url?:string;enabled:number}
type Detail={fields:Fields;revision:number;stage:string;note:string;published?:Fields;url?:string}
type Result=Detail & {mail?:string;items:Row[];more:boolean;rows:{id:number;facility:string;email:string;enabled:number}[]}
type Props={api:(action:string,args?:object)=>Promise<unknown>;ops?:boolean;en?:boolean;changed?:(dirty:boolean)=>void;back?:()=>void}
const labels=[
 ['title','体験・プラン名','Experience or plan name',100],
 ['area','エリア','Area',120],
 ['description','体験内容・含まれるもの','Description and inclusions',2500],
 ['price','税込料金・単位・子ども料金','Price incl. tax, unit and child rates',800],
 ['schedule','開催日時・所要時間・予約締切','Schedule, duration and booking deadline',800],
 ['capacity','参加人数・年齢制限','Group size and age limits',300],
 ['languages','対応言語','Languages',300],
 ['access','集合場所・アクセス','Meeting point and directions',800],
 ['cancellation','キャンセル条件','Cancellation policy',800],
 ['photos','掲載許可のある写真の共有リンク','Links to photos cleared for publication',1200],
 ['remarks','運営への連絡事項（非公開）','Private notes to our team',1000],
] as const
export default function Travel({api,ops=false,en=false,changed,back}:Props){
 const t=(ja:string,eng:string)=>en?eng:ja
 const status:Fields={draft:t('下書き','Draft'),confirm:t('施設確認待ち','Venue confirmation needed'),review:t('審査中','In review'),returned:t('要修正','Changes requested'),approved:t('承認済み・公開準備中','Approved, awaiting publication'),live:t('公開中','Published')}
 const [rows,setRows]=useState<Row[]>([]),[accounts,setAccounts]=useState<Result['rows']>([])
 const [selected,select]=useState(0),[row,setRow]=useState<Row>(),[item,setItem]=useState<Detail>()
 const [fields,setFields]=useState<Fields>({}),[note,setNote]=useState(''),[url,setUrl]=useState('')
 const [busy,setBusy]=useState(false),[msg,message]=useState(''),[dirty,setDirty]=useState(false)
 const [offset,page]=useState(0),[more,setMore]=useState(false)
 const call=async(action:string,args={})=>await api(action,args) as Result
 function change(value:boolean){setDirty(value);changed?.(value)}
 function leave(){return !dirty||confirm(t('保存せずに戻りますか？','Discard unsaved changes?'))}
 async function run(fn:()=>Promise<void>){
  if(busy)return
  setBusy(true);message('')
  try{await fn()}catch(e){message((e as Error).message)}finally{setBusy(false)}
 }
 async function list(cursor=0){
  const r=await call('travelList',{cursor})
  setRows(r.items);page(cursor);setMore(r.more)
 }
 async function refresh(){
  await list()
  if(!ops)return
  let cursor=0
  const all:Result['rows']=[]
  for(;;){
   const {rows}=await call('hostAccounts',{cursor})
   all.push(...rows.filter(x=>x.enabled))
   if(rows.length<100)break
   cursor=rows[rows.length-1].id
  }
  setAccounts(all)
 }
 useEffect(()=>{void run(refresh)},[])
 function open(r:Row,d:Detail){
  setRow(r);setItem(d);setFields(d.fields);setNote('');setUrl('');change(false);message('')
  window.scrollTo(0,0)
 }
 function create(){
  const h=accounts.find(x=>x.id===selected)
  open({host:selected,id:crypto.randomUUID(),title:'',facility:h?.facility||'',email:h?.email||'',enabled:1,stage:'draft'},{stage:'draft',revision:0,note:'',fields:{}})
 }
 async function write(action:string){
  if(!row||!item)return
  if(action==='travelSubmit'&&!confirm(ops?'この原稿を施設確認待ちにして、'+row.email+' に確認メールを送信しますか？':t('この内容を確認し、掲載審査を申請しますか？','Confirm this content and submit for review?')))return
  if(action==='travelApprove'&&!confirm('施設が確認したこの版を承認しますか？ 公開サイトへの反映は別途必要です。'))return
  await run(async()=>{
   const result=await call(action,{host:row.host,entry:row.id,revision:item.revision,fields,note,url})
   change(false);setRow(undefined);setItem(undefined)
   await list()
   if(result.stage==='confirm')message(result.mail==='sent'?'施設確認待ちにしました。確認メールの送信を受け付けました。':'施設確認待ちで保存しましたが、メールを送信できませんでした。詳細から再送してください。')
   else message(status[result.stage]+t('として保存しました。',' · Saved.'))
   window.scrollTo(0,0)
  })
 }
 const locked=!ops&&item?.stage==='review'
 const ready=!!fields.title?.trim()&&(ops||!!(fields.area?.trim()&&fields.description?.trim()&&fields.price?.trim()))
 return <div className="kh-travel hsetup">
  <h1>{ops?'無料掲載の代理入稿・公開審査':t('旅行者向けの無料掲載','Free travel listings')}</h1>
  <p>{ops?'「施設確認待ちにしてメールを送信」を押すと、登録担当者に原稿の確認用リンクが届きます。下書き保存では送信されません。承認後に多言語ページを制作・公開し、公開URLを記録します。':' '}{!ops&&t('KAMEHAME JAPANで旅行者に販売する体験を登録します。掲載無料、予約成立時の手数料は20%です。インフルエンサー募集の契約は不要です。','List experiences for travelers on KAMEHAME JAPAN. Listings are free with a 20% commission on confirmed bookings. No creator plan required.')}</p>
  <fieldset disabled={busy}>
  {!row||!item?<section className="panel">
   {ops&&<label>代理入稿する施設<select value={selected} onChange={e=>select(Number(e.target.value))}><option value={0}>施設を選択</option>{accounts.map(a=><option key={a.id} value={a.id}>{a.facility}（{a.email}）</option>)}</select></label>}
   <div className="kt-actions"><button className="hprimary" disabled={ops&&!selected} onClick={create}>{ops?'代理で新規登録':t('＋ 体験を登録','＋ New listing')}</button>
    <button onClick={()=>run(refresh)}>{t('更新','Refresh')}</button>{back&&<button onClick={back}>{t('施設管理に戻る','Dashboard')}</button>}</div>
   {!rows.length&&!busy&&!msg&&<p>{t('登録された体験はありません。','No listings yet.')}</p>}
   {rows.map(r=><article key={r.id}>
    {ops&&<p>{r.facility} · {r.email}</p>}
    <strong>{r.title}</strong><p>{status[r.stage]} {r.url&&r.stage!=='live'&&t('（旧版を公開中）','(Previous version live)')}</p>
    <button disabled={!r.enabled} onClick={()=>run(async()=>open(r,await call('travelGet',{host:r.host,entry:r.id})))}>{!r.enabled?'利用停止中':r.stage==='confirm'&&!ops?t('内容を確認','Review details'):t('詳細・編集','View / edit')}</button>
   </article>)}
   {offset>0&&<button onClick={()=>run(()=>list(offset-50))}>{t('前へ','Previous')}</button>}
   {more&&<button onClick={()=>run(()=>list(offset+50))}>{t('次へ','Next')}</button>}
  </section>:<section className="panel">
   <button onClick={()=>{if(leave()){change(false);setRow(undefined);message('');void run(()=>list(offset))}}}>{t('一覧に戻る','Back to list')}</button>
   <h2>{row.facility} {status[item.stage]}</h2>{ops&&<p>{row.email}</p>}
   {item.note&&<p role="alert">{t('修正依頼','Changes requested')}　{item.note}</p>}
   {item.url&&<details><summary>{t('公開中の版を確認','Published version')}</summary><a href={item.url} target="_blank" rel="noreferrer">{item.url}</a>{labels.map(([key,ja,eng])=><p key={key}>{t(ja,eng)}　{item.published?.[key]}</p>)}</details>}
   {locked?<p>{t('運営が審査しています。','Our team is reviewing your listing.')}</p>:<p>{t('＊は審査申請に必要です。下書きは体験名だけで保存できます。','＊ Required for review. A title is enough to save a draft.')}</p>}
   {labels.map(([key,ja,eng,max],i)=>{
    const input={readOnly:locked,maxLength:max,value:fields[key]||'',onChange:(e:{target:{value:string}})=>{setFields({...fields,[key]:e.target.value});change(true)}}
    return <label key={key}>{t(ja,eng)}{i<4?' ＊':''}{i<2?<input {...input}/>:<textarea rows={i===2?6:3} {...input}/>}</label>
   })}
   {!locked&&<div className="kt-actions">
    <button disabled={!fields.title?.trim()||!dirty} onClick={()=>write('travelSave')}>{t('下書き保存','Save draft')}</button>
    <button className="hprimary" disabled={!ready||(!dirty&&['confirm','approved','live'].includes(item.stage))} onClick={()=>write('travelSubmit')}>{ops?'施設確認待ちにしてメールを送信':t('内容を確認して審査申請','Confirm and submit')}</button>
   </div>}
   {ops&&item.stage==='confirm'&&<button disabled={dirty} onClick={()=>{
     if(!confirm(row.email+' に保存済みの原稿の確認リンクを再送しますか？'))return
     void run(async()=>{const r=await call('travelMail',{entry:row.id,host:row.host,revision:item.revision});message(r.mail==='sent'?'確認メールの再送を受け付けました。':'再送できませんでした。登録先と送信設定をご確認ください。')})
   }}>確認メールを再送</button>}
   {ops&&item.stage==='review'&&<article><h2>公開審査</h2>{dirty&&<p>編集後は施設の再確認が必要です。</p>}
    <label>差し戻し理由<textarea maxLength={600} value={note} onChange={e=>setNote(e.target.value)}/></label>
    <div className="kt-actions"><button disabled={dirty||!note.trim()} onClick={()=>write('travelReturn')}>修正を依頼</button><button disabled={dirty} className="hprimary" onClick={()=>write('travelApprove')}>掲載を承認</button></div></article>}
   {ops&&item.stage==='approved'&&<article><label>公開作業後に商品ページのURLを入力<input type="url" value={url} onChange={e=>setUrl(e.target.value)}/></label><button disabled={dirty||!url} onClick={()=>write('travelPublish')}>公開済みとして記録</button></article>}
  </section>}
  </fieldset><p role="status">{busy?t('処理中…','Working…'):msg}</p>
 </div>
}
