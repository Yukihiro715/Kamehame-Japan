export type Pair={q:string;a:string}
// Existing imports use a blank line between pairs. Explicit Q/A markers
// allow multi-paragraph answers and incomplete drafts to round-trip.
export function pairs(value=''):Pair[]{
 if(!value.trim())return []
 const marked=/^Q\. [^\n]*\nA\.(?: |$)/m.test(value)&&value.startsWith('Q. ')
 return value.replaceAll('\r','').split(marked?/\n\n(?=Q\. [^\n]*\nA\.(?: |$))/m:/\n[ \t]*\n+/).map(block=>{
  const [head,...body]=block.split('\n')
  return {q:marked?head.slice(3):head,a:marked?body.join('\n').replace(/^A\. ?/,''):body.join('\n')}
 })
}
export function pairText(items:Pair[]){
 return items.map(({q,a})=>'Q. '+q+'\nA. '+a).join('\n\n')
}
export function listEdit(text:string,start:number,end:number,ordered:boolean){
 const left=text.lastIndexOf('\n',start-1)+1
 const newline=text.indexOf('\n',Math.max(start,end-1))
 const right=newline<0?text.length:newline
 const lines=text.slice(left,right).split('\n')
 const remove=lines.every(line=>(ordered?/^\d+\. /:/^・/).test(line))
 const next=lines.map((line,i)=>(remove?'':ordered?(i+1)+'. ':'・')+line.replace(/^(?:・|[-•] |\d+\. )/,'')).join('\n')
 return {value:text.slice(0,left)+next+text.slice(right),cursor:left+next.length}
}
