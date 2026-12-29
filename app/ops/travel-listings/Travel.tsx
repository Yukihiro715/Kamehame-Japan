'use client'
import {useEffect,useState} from 'react'
import './travel.css'
import {empty} from './bookingRules'
import ListingEditor,{ListingPreview} from './ListingEditor'
type Fields=Record<string,string>
type Row={paused?:number;photo?:string;id:string;host:number;facility:string;email:string;title:string;stage:string;url?:string;enabled:number}
type Detail={design?:string;paused?:number;history?:{rev:number;title:string;created:number}[];fields:Fields;revision:number;stage:string;note:string;published?:Fields;url?:string}
type Result=Detail & {mail?:string;items:Row[];more:boolean;rows:{id:number;facility:string;email:string;enabled:number}[]}
type Props={initial?:string;api:(action:string,args?:object)=>Promise<unknown>;ops?:boolean;en?:boolean;changed?:(dirty:boolean)=>void;back?:()=>void}
export default function Travel({initial,api,ops=false,en=false,changed,back}:Props){
 const t=(ja:string,eng:string)=>en?eng:ja
 const status:Fields={draft:t('下書き','Draft'),confirm:t('施設確認待ち','Venue confirmation needed'),review:t('審査中','In review'),returned:t('要修正','Changes requested'),approved:t('承認済み・公開準備中','Approved, awaiting publication'),live:t('公開中','Published')}
 const [rows,setRows]=useState<Row[]>([]),[accounts,setAccounts]=useState<Result['rows']>([])
 const [selected,select]=useState(0),[row,setRow]=useState<Row>(),[item,setItem]=useState<Detail>()
 const [layout,setLayout]=useState<string[]>([])
 const [fields,setFields]=useState<Fields>({}),[note,setNote]=useState(''),[url,setUrl]=useState('')
 const [busy,setBusy]=useState(false),[msg,message]=useState(''),[dirty,setDirty]=useState(false)
 const [offset,page]=useState(0),[more,setMore]=useState(false)
 type Audit={checks?:{title:string;stage:string;missing:string[];errors:string[];notes:string}[];count:number;live:number;drafts:number;invalid:number;missing:number;review:number;rates:number;extras:number;slots:number;fees:number;deadline:number;method:number;children:number;free:number;attention:{title:string;reason:string}[]}
 const [audit,report]=useState<Audit>()
 const inspect=async()=>report(await api('travelRulesAudit') as Audit)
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
 async function refresh(direct=false){
  if(direct&&initial&&!ops){
   const d=await call('travelGet',{entry:initial})
   open({host:0,id:initial,facility:'',email:'',title:d.fields.title,stage:d.stage,enabled:1},d)
   return
  }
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
  const id=location.hash.slice(1)
  if(direct&&id){
   let cursor=0
   for(;;){
    const result=await call('travelList',{cursor})
    const r=result.items.find(i=>i.id===id)
    if(r){open(r,await call('travelGet',{entry:id,host:r.host}));break}
    if(!result.more)break
    cursor+=50
   }
  }
 }
 useEffect(()=>{void run(()=>refresh(true))},[])
 function open(r:Row,d:Detail){
  setRow(r);setItem(d);setFields(d.fields);setNote('');setUrl(d.url||'https://kamehame-japan.com/ja/experiences/venue-'+r.id+'/');setLayout((d.design||'standard:wide:story').split(':'));change(false);message('')
  window.scrollTo(0,0)
 }
 const [reuse,choose]=useState(''),[copyKeys,keys]=useState<string[]>([])
 const bundles=[
  [t('対応言語','Languages'),'languages'],
  [t('エリア・集合場所・バリアフリー','Area, meeting point and access'),'area','access','barrierFree'],
  [t('開催日時・予約締切','Schedule and deadline'),'schedule','cutoff'],
  [t('キャンセル条件','Cancellation policy'),'cancellation'],
  [t('予約の流れ','Booking process'),'bookingFlow'],
  [t('ジャンル・参加条件','Category and eligibility'),'category','capacity'],
 ]
 async function reuseListing(r:Row){
  const d=await call('travelGet',{host:r.host,entry:r.id})
  const base=d.published||d.fields
  const values=Object.fromEntries(bundles.filter(([,key])=>copyKeys.includes(key)).flatMap(([, ...props])=>props.filter(k=>base[k]).map(k=>[k,base[k]])))
  if(d.fields.bookingRules&&(copyKeys.includes('schedule')||copyKeys.includes('cancellation'))){
   const b=JSON.parse(d.fields.bookingRules),n=empty({})
   for(const key of copyKeys.includes('schedule')?['slots','closures','first','advance','deadline','lead','time'] as const:[])Object.assign(n,{[key]:b[key]})
   if(copyKeys.includes('cancellation'))n.fees=b.fees
   values.bookingRules=JSON.stringify(n)
  }
  if(!Object.keys(values).length)throw Error(t('選択した項目は未入力です。','No values to copy.'))
  open({...r,title:'',stage:'draft',id:crypto.randomUUID(),url:undefined},{stage:'draft',revision:0,note:'',fields:values})
  change(true);choose('')
 }
 function create(){
  const h=accounts.find(x=>x.id===selected)
  open({host:selected,id:crypto.randomUUID(),title:'',facility:h?.facility||'',email:h?.email||'',enabled:1,stage:'draft'},{stage:'draft',revision:0,note:'',fields:{}})
 }
 async function write(action:string,restore?:number){
  if(!row||!item)return
  if(ops&&action==='travelSubmit'&&row.email.startsWith('pending:')){message('先に施設アカウントで担当者メールを登録してください。');return}
  if(action==='travelSubmit'&&!confirm(ops?'この原稿を施設確認待ちにして、'+row.email+' に確認メールを送信しますか？':t('この内容を確認し、掲載審査を申請しますか？','Confirm this content and submit for review?')))return
  if(action==='travelApprove'&&!confirm('施設が確認したこの版を承認しますか？ 次にデザインを選んで公開できます。'))return
  await run(async()=>{
   const result=await call(action,{host:row.host,entry:row.id,revision:item.revision,fields:action==='travelSave'||action==='travelSubmit'?fields:undefined,note,url,design:layout.join(":"),restore})
   change(false);setRow(undefined);setItem(undefined)
   await list()
   if(result.stage==='confirm'&&action==='travelSubmit')message(result.mail==='sent'?'施設確認待ちにしました。確認メールの送信を受け付けました。':'施設確認待ちで保存しましたが、メールを送信できませんでした。詳細から再送してください。')
   else message(status[result.stage]+t('として保存しました。',' · Saved.'))
   window.scrollTo(0,0)
  })
 }
 const locked=!ops&&item?.stage==='review'

 return <div className="kh-travel hsetup">
  <h1>{row&&!ops?t('旅行者向け無料掲載','Travel listing'):ops?'無料掲載の代理入稿・公開審査':t('旅行者向けの無料掲載','Free travel listings')}</h1>
  {!row&&<p>{ops?'「施設確認待ちにしてメールを送信」を押すと、登録担当者に原稿の確認用リンクが届きます。下書き保存では送信されません。承認後にデザインを選択して公開します。':' '}{!ops&&t('KAMEHAME JAPANで旅行者に販売する体験を登録します。掲載無料、予約成立時の手数料は20%です。インフルエンサー募集の契約は不要です。','List experiences for travelers on KAMEHAME JAPAN. Listings are free with a 20% commission on confirmed bookings. No creator plan required.')}</p>}
  <fieldset disabled={busy}>
  {!row||!item?<section className="panel">
   {ops&&<details style={{marginBlock:12}}><summary style={{cursor:'pointer'}}>料金・予約条件の登録状況</summary>
    <button type="button" onClick={()=>run(inspect)}>登録状況を確認</button>
    {audit&&<><p>全{audit.count}件（公開中 {audit.live}件、下書き {audit.drafts}件）　未移行 {audit.missing}件　形式エラー {audit.invalid}件</p>
    <p>料金 {audit.rates}件（年齢別 {audit.children}件、無料区分あり {audit.free}件）／オプション {audit.extras}件／開催枠 {audit.slots}件／締切 {audit.deadline}件／取消料 {audit.fees}件／予約方式 {audit.method}件</p>
    {audit.checks&&<details><summary style={{cursor:'pointer'}}>原稿の点検 {audit.checks.length}件（基本項目の不足 {audit.checks.filter(r=>r.missing.length).length}件・条件の要確認 {audit.checks.filter(r=>r.errors.length).length}件）</summary>
     {audit.checks.map((r,i)=><p key={i}><b>{r.stage==='live'?'公開中':'編集中'} · {r.title}</b><br/>{[r.missing.length?'不足 '+r.missing.join('、'):'',...r.errors,r.notes].filter(Boolean).join(' ／ ')||'入力チェック済み'}</p>)}
    </details>}
    {audit.missing>0&&<><p>未移行の編集用原稿だけに新しい項目を追加します。公開内容・予約の受付・担当者・送信状態は変更しません。</p>
    <button type="button" disabled={!!audit.invalid} onClick={()=>run(async()=>{
     const result=await api('travelRulesApply') as {updated:number;conflicts:number}
     await inspect();await list();message(result.updated+'件を移行しました。競合 '+result.conflicts+'件。')
    })}>未移行の{audit.missing}件に予約項目を反映</button></>}
    <details><summary style={{cursor:'pointer'}}>確認事項あり {audit.review}件</summary>{audit.attention.map((a,i)=><p key={i}><b>{a.title}</b><br/>{a.reason}</p>)}</details></>}
   </details>}
   {ops&&<label>代理入稿する施設<select value={selected} onChange={e=>select(Number(e.target.value))}><option value={0}>施設を選択</option>{accounts.map(a=><option key={a.id} value={a.id}>{a.facility}（{a.email.startsWith('pending:')?'連絡先未設定':a.email}）</option>)}</select></label>}
   <div className="kt-actions"><button className="hprimary" disabled={ops&&!selected} onClick={create}>{ops?'代理で新規登録':t('＋ 体験を登録','＋ New listing')}</button>
    <button onClick={()=>run(refresh)}>{t('更新','Refresh')}</button>{back&&<button onClick={back}>{t('施設管理に戻る','Dashboard')}</button>}</div>
   {!rows.length&&!busy&&!msg&&<p>{t('登録された体験はありません。','No listings yet.')}</p>}
   {rows.map(r=><article key={r.id}>
    {ops&&<p>{r.facility} · {r.email.startsWith('pending:')?'連絡先未設定':r.email}</p>}
    {r.photo&&<img src={r.photo} alt="" width={84} height={64} style={{objectFit:'cover',borderRadius:10}}/>}<strong>{r.title}</strong><p>{r.paused?'公開停止中':status[r.stage]} {r.url&&!r.paused&&r.stage!=='live'&&t('（旧版を公開中）','(Previous version live)')}</p>
    <button disabled={!r.enabled} onClick={()=>run(async()=>open(r,await call('travelGet',{host:r.host,entry:r.id})))}>{!r.enabled?'利用停止中':r.stage==='confirm'&&!ops?t('内容を確認','Review details'):t('詳細・編集','View / edit')}</button>
    {!!r.enabled&&<button aria-expanded={reuse===r.id} onClick={()=>{choose(reuse===r.id?'':r.id);keys(['languages'])}}>{t('共通項目を使って新規登録','Reuse details')}</button>}
    {reuse===r.id&&<div style={{width:'100%',paddingBlock:12}}>
     <p>{t('引き継ぐ項目を選んでください。公開中の版があればそちらを使用します。料金・写真は引き継がず、元の体験も変わりません。','Choose details from the published version if available. Prices and photos stay separate. The original stays unchanged.')}</p>
     {bundles.map(([label,key])=><label key={key} style={{display:'flex',alignItems:'center',gap:10,minHeight:44}}><input type="checkbox" style={{width:20,height:20,minHeight:20,margin:0}} checked={copyKeys.includes(key)} onChange={e=>keys(e.target.checked?[...copyKeys,key]:copyKeys.filter(k=>k!==key))}/>{label}</label>)}
     <button className="hprimary" disabled={!copyKeys.length} onClick={()=>run(()=>reuseListing(r))}>{t('選んだ項目で作成','Create with selected details')}</button>
    </div>}
   </article>)}
   {offset>0&&<button onClick={()=>run(()=>list(offset-50))}>{t('前へ','Previous')}</button>}
   {more&&<button onClick={()=>run(()=>list(offset+50))}>{t('次へ','Next')}</button>}
  </section>:<section className="le-shell">
   {ops&&<p><b>{row.facility}</b>　{row.email.startsWith('pending:')?'連絡先未設定':row.email}</p>}
   {item.note&&<p role="alert">{t('修正依頼','Changes requested')}　{item.note}</p>}
   {item.url&&<details><summary>{t('公開中の版を確認','Published version')}</summary><a href={item.url} target="_blank" rel="noreferrer">{item.url}</a>{item.published&&<ListingPreview f={item.published} t={t}/>}</details>}
   {locked&&<p>{t('運営が審査しています。','In review')}</p>}
   <ListingEditor f={fields} update={patch=>{setFields(old=>({...old,...patch}));change(true)}} locked={locked} en={en} ops={ops} stage={item.stage} dirty={dirty} exit={()=>{if(leave()){change(false);setRow(undefined);message('');void run(()=>list(offset))}}} save={()=>write('travelSave')} submit={()=>write('travelSubmit')}/>
   {ops&&item.stage==='confirm'&&<button disabled={dirty} onClick={()=>{
     if(!confirm(row.email+' に保存済みの原稿の確認リンクを再送しますか？'))return
     void run(async()=>{const r=await call('travelMail',{entry:row.id,host:row.host,revision:item.revision});message(r.mail==='sent'?'確認メールの再送を受け付けました。':'再送できませんでした。登録先と送信設定をご確認ください。')})
   }}>確認メールを再送</button>}
   {ops&&item.stage==='review'&&<article><h2>公開審査</h2>{dirty&&<p>編集後は施設の再確認が必要です。</p>}
    <label>差し戻し理由<textarea maxLength={600} value={note} onChange={e=>setNote(e.target.value)}/></label>
    <div className="kt-actions"><button disabled={dirty||!note.trim()} onClick={()=>write('travelReturn')}>修正を依頼</button><button disabled={dirty} className="hprimary" onClick={()=>write('travelApprove')}>掲載を承認</button></div></article>}
   {ops&&(item.url||item.stage==='approved')&&<article>
    <h2>体験詳細のデザイン</h2>
    {[[['standard','スタンダード'],['food','料理・飲食'],['premium','プレミアム'],['outdoor','アウトドア'],['custom','オーダーメイド']],[['wide','横長のメイン写真'],['grid','タイル表示']],[['story','紹介 → プラン → 条件'],['plan','プラン → 条件 → 紹介'],['terms','条件 → 紹介 → プラン']]].map((options,i)=><label key={i}>{['テンプレート','写真配置','セクション順'][i]}<select value={layout[i]} onChange={e=>setLayout(layout.map((x,n)=>n===i?e.target.value:x))}>{options.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label>)}
    <p>{url}</p>
    <button disabled={dirty} className="hprimary" onClick={()=>confirm('この設定を旅行者向けページに反映しますか？')&&write(item.url?'travelDesign':'travelPublish')}>{item.url?'デザインを適用':'登録して公開'}</button>
    {!!item.history?.length&&<><h3>公開履歴</h3>{item.history.map(h=><p key={h.rev}>{h.rev?'第'+h.rev+'版':'移行時の版'} · {h.title} <button disabled={dirty||item.stage!=='live'} onClick={()=>confirm('この版の内容とデザインに戻しますか？')&&write('travelRestore',h.rev)}>復元</button></p>)}</>}
   </article>}
  </section>}
  </fieldset><p role="status">{busy?t('処理中…','Working…'):msg}</p>
 </div>
}
