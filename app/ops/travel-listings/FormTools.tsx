'use client'
import {useLayoutEffect,useRef,useState} from 'react'
import {listEdit,pairs,pairText,type Pair} from '@/lib/venue-format'
import {List,ListOrdered} from 'lucide-react'

export function TextField({value,change,max,en,label,hint,required=false,rows=2}:{value:string;change:(v:string)=>void;max:number;en:boolean;label:string;hint:string;required?:boolean;rows?:number}){
 const ref=useRef<HTMLTextAreaElement>(null)
 const [notice,setNotice]=useState('')
 useLayoutEffect(()=>{
  const el=ref.current!
  const fit=()=>{el.style.height='auto';el.style.height=el.scrollHeight+4+'px'}
  fit();window.addEventListener('resize',fit);return()=>window.removeEventListener('resize',fit)
 },[value])
 function mark(ordered:boolean){
  const el=ref.current!
  const edit=listEdit(value,el.selectionStart,el.selectionEnd,ordered)
  if(edit.value.length>max){setNotice(en?'Character limit reached':'文字数の上限を超えます');return}
  change(edit.value);setNotice('')
  el.focus({preventScroll:true})
  requestAnimationFrame(()=>el.setSelectionRange(edit.cursor,edit.cursor))
 }
 return <div className="kh-text">
  <div className="kh-tools"><strong>{label}{required&&<i> *</i>}</strong>
   <div>{[false,true].map(o=><button type="button" key={String(o)} onMouseDown={e=>e.preventDefault()} onClick={()=>mark(o)}>{o?<ListOrdered/>:<List/>}{o?(en?'Number':'番号'):(en?'Bullets':'箇条書き')}</button>)}</div>
  </div>
  <textarea rows={rows} aria-label={label} aria-required={required} placeholder={hint} maxLength={max} ref={ref} value={value} onChange={e=>{setNotice('');change(e.target.value)}}/>
  <small className="kh-count">{notice} {value.length} / {max}</small>
 </div>
}

export function Questions({value,en,change}:{value:string;en:boolean;change:(s:string)=>void}){
 const rows=pairs(value)
 const [error,show]=useState('')
 function write(next:Pair[]){
  const text=pairText(next)
  if(text.length>4500){show(en?'Shorten the answers first.':'合計4,500文字以内にしてください。');return}
  show('');change(text)
 }
 function edit(i:number,key:'q'|'a',text:string){write(rows.map((row,j)=>j===i?{...row,[key]:text}:row))}
 return <div className="kh-faq">
  <h3>{en?'Frequently asked questions':'よくある質問'}</h3>
  {rows.map(({q,a},i)=><div key={i} className="kh-pair">
   <div><b>{en?'Question ':'質問 '}{i+1}</b><button type="button" onClick={()=>{if(!(q||a)||confirm(en?'Remove this pair?':'この質問と回答を削除しますか？'))write(rows.filter((_,j)=>j!==i))}}>{en?'Remove':'削除'}</button></div>
   <input aria-label={'Q'+(i+1)} value={q} placeholder={en?'Question':'例　雨の日も開催しますか？'} onChange={e=>edit(i,'q',e.target.value)}/>
   <label>{en?'Answer':'回答'}<textarea rows={2} aria-label={'A'+(i+1)} value={a} placeholder={en?'Answer':'例　小雨の場合は開催します。'} onChange={e=>edit(i,'a',e.target.value)}/></label>
  </div>)}
  <button type="button" onClick={()=>write([...rows,{q:'',a:''}])}>{en?'Add a question':'質問と回答を追加'}</button>
  <small className="kh-count">{error} {value.length} / 4500</small>
 </div>
}
