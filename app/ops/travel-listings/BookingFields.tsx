'use client'
import {read,patch,summarize,problems,type Fields,type Table,type Rules} from './bookingRules'
type Props={f:Fields;en:boolean;update:(f:Fields)=>void}
export function BookingSummary({f,en}:{f:Fields;en:boolean}){
 const b=read(f)
 return <div style={{overflowWrap:'anywhere'}}>{summarize(b,en).map((s,i)=><p key={i}>{s}</p>)}</div>
}
export function BookingFields({f,en,update}:Props){
 const t=(a:string,b:string)=>en?b:a
 const b=read(f)
 const set=(change:Partial<Rules>)=>{const next={...b,...change};update(change.rates?patch(next):{bookingRules:JSON.stringify(next)})}
 const grid={display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,148px),1fr))',gap:12,alignItems:'end'}
 const buttons={display:'flex',flexWrap:'wrap' as const,alignItems:'center',justifyContent:'space-between',gap:8}
 const kinds={fixed:t('固定料金','Fixed'),free:t('無料','Free'),quote:t('個別見積もり','Quote'),from:t('最低価格〜','From')}
 const units={person:t('1名あたり','Per guest'),group:t('1組あたり','Per group')}
 const yn={yes:t('あり','Yes'),no:t('なし','No')}
 const controls=(x:Fields,edit:(a:Fields)=>void)=>(k:string,ja:string,eg:string,type:string|Fields='text',hint='')=>{
  const label=t(ja,eg)
  const props={value:x[k]||'',onChange:(e:{target:{value:string}})=>{
   const v=e.target.value
   edit({[k]:v,...(k==='kind'&&['quote','free'].includes(v)?{amount:v==='free'?'0':''}:{}),...(k==='basis'&&v!=='day'?{at:''}:{}),...(k==='quantity'&&v==='no'?{limit:''}:{})})
  }}
  return <label style={{minWidth:0,margin:0}}>{label}{typeof type==='object'?<select {...props}>{Object.entries(type).map(([v,s])=><option key={v} value={v}>{s}</option>)}</select>:<input {...props} type={type} style={{minWidth:0,width:'100%',boxSizing:'border-box'}} min={type==='number'?0:undefined} max={k==='percent'?100:undefined} maxLength={k==='name'?80:k==='condition'?1000:400} placeholder={hint}/>}</label>
 }
 const common=controls(b as unknown as Fields,x=>set(x))
 function rows(key:Table,label:string,initial:Fields){
  const data=b[key]
  const save=(items:Fields[])=>set({[key]:items})
  return <section style={{marginBlock:20}}><h3>{label}</h3>
  {data.map((x,i)=>{
   const edit=(u:Fields)=>save(data.map((v,j)=>j===i?{...v,...u}:v))
   const c=controls(x,edit)
   const plan=key==='rates'
   return <div className="le-box" key={i}>
   <div style={buttons}><b>{label} {i+1}</b>{(!plan||data.length>1)&&<button type="button" onClick={()=>save(data.filter((_,j)=>j!==i))}>{t('削除','Remove')}</button>}</div>
   {(plan||key==='extras')&&<>
    {c('name',plan?'区分・プラン名':'オプション名',plan?'Plan / rate':'Option')}
    <div style={grid}>{c('kind','料金方式','Pricing',kinds)}
    {!['quote','free'].includes(x.kind)&&c('amount','税込金額（円）','Price (JPY)','number')}
    {c('unit','料金単位','Unit',plan?units:{...units,item:t('1点あたり','Per item')})}</div>
    {plan?<details open={!!(x.ageMin||x.ageMax||x.min||x.max||x.season)}><summary style={{cursor:'pointer',paddingBlock:10}}>{t('年齢・人数・適用条件','Age, party size and conditions')}</summary>
     <div style={grid}>{c('ageMin','年齢下限','Min age','number')}{c('ageMax','年齢上限','Max age','number')}{c('min','人数下限','Min guests','number')}{c('max','人数上限','Max guests','number')}</div>
     {c('season','適用条件・期間','Conditions or season')}</details>:<>
     <div style={grid}>{c('required','選択区分','Requirement',{no:t('任意','Optional'),yes:t('必須','Required')})}{c('quantity','数量指定','Choose quantity',yn)}{x.quantity==='yes'&&c('limit','数量上限','Max quantity','number')}</div>
     {c('condition','対象プラン・条件','Applies to')}</>}
   </>}
   {key==='slots'&&<>
   <div style={{...buttons,justifyContent:'flex-start',marginBlock:10}}>{(en?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:[...'日月火水木金土']).map((day,j)=>{
    const on=x.days.includes(String(j))
    return <button key={j} type="button" aria-pressed={on} style={{minWidth:38,minHeight:40,padding:6,border:'1px solid #76857f',borderRadius:8,background:on?'#15493f':'white',color:on?'white':'#16312a'}} onClick={()=>edit({days:on?x.days.replace(String(j),''):[...x.days,String(j)].sort().join('')})}>{day}</button>
   })}</div>
   {c('times','開始時刻（複数はカンマ区切り）','Start times, comma separated','text','09:00, 13:30')}</>}
   {(key==='closures'||key==='slots')&&<div style={grid}>{c('date',key==='slots'?'開始日・指定日（通常は空欄）':'休業日・開始日','Start or specific date','text','YYYY-MM-DD')}{c('end','終了日（期間指定時）','End date for range','text','YYYY-MM-DD')}</div>}
   {key==='fees'&&<>
   <div style={grid}>{c('basis','適用基準','Basis',{day:t('日前から','Days before'),hour:t('時間前から','Hours before'),booked:t('予約確定後','After booking'),noshow:t('無断不参加','No show')})}
   {['day','hour'].includes(x.basis)&&c('before',x.basis==='day'?'日数（当日は0）':'時間数',x.basis==='day'?'Days (0 = same day)':'Hours','number')}
   {x.basis==='day'&&c('at','適用開始時刻','From (JST)','time')}{c('percent','取消料率（%）','Fee (%)','number')}</div>
   {c('condition','団体・対象月などの条件','Group or seasonal conditions')}</>}
   </div>
  })}
  {data.length<150&&<button type="button" className="le-add" onClick={()=>save([...data,initial])}>{en?'Add '+label:label+'を追加'}</button>}</section>
 }
 const errors=problems(b,en)
 return <>
 {b.notice&&<p role="note" style={{borderLeft:'3px solid #ba8129',padding:12,background:'#fff8e9',color:'#594018'}}>{b.notice} <button type="button" onClick={()=>set({notice:''})}>{t('確認済みにする','Mark reviewed')}</button></p>}
 {rows('rates',t('料金プラン','Rate'),{name:'',unit:'person',kind:'fixed',amount:''})}
 {rows('extras',t('オプション','Option'),{name:'',unit:'group',kind:'fixed',amount:'',required:'no',quantity:'no'})}
 <h3>{t('開催日時・休業日','Availability')}</h3>
 <p>{t('日本時間。日付は2027-04-01、毎年の指定は04-01と入力します。曜日は開催日を選択してください。','Japan time. Use 2027-04-01 or 04-01 for annual dates. Select operating days.')}</p>
 {rows('slots',t('開催枠','Time slot'),{days:'0123456',times:''})}
 {rows('closures',t('休業日・除外日','Blackout'),{date:''})}
 <div className="le-box"><h3>{t('予約の受付条件','Booking window')}</h3>
 <div style={grid}>{common('minimum','最少催行人数（合計）','Minimum to operate','number')}{common('advance','何か月先まで','Months ahead','number')}{common('first','受付対象の初日','First available day','date')}</div>
 <div style={grid}>{common('deadline','予約締切の基準','Deadline',{manual:t('個別・補足欄を参照','See notes'),day:t('開催日の何日前','Days before'),hour:t('開始の何時間前','Hours before')})}
 {b.deadline!=='manual'&&common('lead',b.deadline==='day'?'何日前（当日は0）':'何時間前',b.deadline==='day'?'Days before':'Hours before','number')}
 {b.deadline==='day'&&common('time','締切時刻','Time (JST)','time')}</div></div>
 {rows('fees',t('キャンセル料','Cancellation fee'),{basis:'day',before:'',percent:''})}
 <div className="le-box"><h3>{t('予約方式','Booking method')}</h3>
 {common('mode','受付方法','Method',{request:t('リクエスト制','Request'),instant:t('即時予約','Instant'),external:t('外部予約連携','External booking'),...(b.mode==='check'?{check:t('要確認','To confirm')}:{})})}
 {b.mode==='external'&&<>{common('provider','サービス名','Provider','text','Bókun')}{common('url','予約ページURL','Booking URL','url','https://')}{common('reference','外部商品ID（任意）','Product ID (optional)')}</>}
 {b.mode!=='request'&&<p>{t('受付の切替は運営が在庫・接続を確認した後に行います。保存だけでは切り替わりません。','Activation requires inventory and connection checks by our team.')}</p>}</div>
 {errors.length>0&&<p role="status">{errors.join(' / ')}</p>}
 </>
}
