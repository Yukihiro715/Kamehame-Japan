import {test} from "node:test"
import assert from "node:assert/strict"
import ts from "typescript"
import {readFileSync} from "node:fs"
const code=["booking-window","venue-quote"].map(x=>readFileSync("lib/"+x+".ts","utf8").replace(/^import .*$/gm,"")).join("\n")
const {validateSelection,availableTimes,feeStart}=Function("exports",ts.transpile(code,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS})+";return exports") .call(null,{})

const now=Date.parse("2027-01-01T10:00:00+09:00")
const b={rates:[{kind:"fixed",unit:"person",amount:"5000"},{kind:"free",unit:"person",ageMax:"5"}],extras:[{kind:"fixed",unit:"group",required:"yes",amount:"2000"},{kind:"fixed",unit:"item",quantity:"yes",amount:"100",limit:"3"}],deadline:"hour",lead:"2",slots:[{days:"0123456",times:"11:00, 14:30"}],closures:[{date:"12-30",end:"12-31"}],fees:[{basis:"day",before:"1",percent:"50",at:"15:00"}]}
test("shared venue selection validates guest counts, closed days, cutoff, required and limited options",()=>{
 const run=(counts,extra,time="14:30")=>validateSelection(b,3,1,4,"2027-01-01",JSON.stringify({counts,extra,time}),now)
 assert.equal(run([2,1],[1,2]).total,12200)
 assert.equal(run([2,1],[0,2]),null)
 assert.equal(run([2,1],[1,4]),null)
 assert.equal(run([2,1],[1,2],"11:00"),null)
 assert.equal(run([1,1],[1,2]),null)
 assert.deepEqual(availableTimes(b,"2027-12-31",now),[])
 assert.deepEqual(availableTimes(b,"2027-02-29",now),[])
 assert.equal(feeStart(b,"2027-01-01","14:30"),"2026-12-31 15:00")
 b.rates=[{kind:"fixed",unit:"group",amount:"112500",min:"2",max:"4"}]
 b.extras=[{kind:"from",required:"yes",amount:"135000",unit:"group"}]
 assert.equal(run([3],[1]).total,247500)
 assert.equal(run([3],[1]).from,true)
 b.extras[0].kind="quote"
 assert.equal(run([3],[1]).total,null)
})
