// Run after node build.mjs. Use a fresh Chrome profile so the user's history stays untouched.
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'

async function exercise(){
 const check=(ok,name)=>{if(!ok)throw Error(name)}
 const all=sel=>Array.from(document.querySelectorAll(sel))
 const last=()=>data.history.at(-1)
 try{
  const sample=trainingWeeks([
   {i:0,day:'2026-12-28'},{i:0,day:'2026-12-28'},
   {i:0,day:'2026-12-27'},{i:0,day:'2026-12-20'},
   {i:2,day:'2027-01-03'}
  ],[[0,2],[3],[0],[2],[1]],{'2027-01-02':35000},new Date(2027,0,3))
  check(sample[0].counts.join()==='3,0,1,1,0','year boundary, deduplication and partial sudoku')
  check(sample[1].counts.join()==='1,0,1,0,0','prior period')
  records()
  check(all('.radarLabel').length===5&&!$('#axes circle[stroke]'),'empty radar')
  modal.close()
  let now=100
  performance.now=()=>now
  play.hidden=false
  data.history=[{day:day(),i:0,result:'5×5 正序单色　旧成绩'}]
  for(const n of [5,6,5]){
   data.grid=n
   schulte()
   const buttons=all('.square').sort((a,b)=>a.textContent-b.textContent)
   buttons[1].click()
   now+=5000
   buttons.forEach(b=>b.click())
   check(last().metrics.errors===1&&last().metrics.ms===5000,'grid metrics')
   check($('.comparison').textContent.includes('上次')===(data.history.length===4),'grid grouping')
  }
  current=1
  const interval=window.setInterval
  let tick
  window.setInterval=f=>{tick=f}
  stroop(false)
  $('.answers button').click()
  now+=60001;tick()
  window.setInterval=interval
  check(last().mode==='点击'&&last().metrics.score+last().metrics.errors===1,'stroop')
  current=2
  const d=newPuzzle(0)
  sudoku(d)
  now+=2150
  const tiles=all('.tile'),pad=all('.pad button')
  d.givens.forEach((v,i)=>{if(!v){tiles[i].click();pad[d.sol[i]-1].click()}})
  check(last().mode==='简单'&&last().metrics.ms===2150,'sudoku')
  current=3
  let spoken=[]
  const timeout=window.setTimeout
  window.setTimeout=(f,n)=>n===350?f():0
  Object.defineProperty(window,'speechSynthesis',{value:{cancel(){spoken=[]},speak(u){spoken.push(u.text);u.onend()}}})
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  auditory()
  for(let i=0;i<12;i++){
   if(i===0)all('#play button').find(b=>b.textContent==='重听').click()
   for(const key of spoken.reverse())window.dispatchEvent(new KeyboardEvent('keydown',{key}))
   $('#play .primary').click()
  }
  window.setTimeout=timeout
  const hearing=last().metrics
  check(hearing.first===11&&hearing.score===12&&hearing.lengths[0].replays===1&&hearing.highest===7,'replay and difficulty')
  current=4
  const store=Storage.prototype.setItem
  Storage.prototype.setItem=()=>{throw Error('storage unavailable')}
  visual()
  for(let i=0;i<20;i++){
   const motion=$('.motion')
   now+=motion?900:2000
   if(motion)all('#play .pick')[+motion.className.at(-1)].click()
   else all('.digit').sort((a,b)=>b.textContent-a.textContent).forEach(b=>b.click())
   now+=8000
   $('#play .primary').click()
  }
  check(last().metrics.times.join()==='20000,9000'&&last().metrics.correct.join()==='10,10','visual timing')
  check($('#saveWarning')&&$('#play .comparison')&&data.history.length===8,'unsaved result')
  Storage.prototype.setItem=store
  $('#saveWarning button').click()
  check(!$('#saveWarning')&&JSON.parse(localStorage.getItem(key)).history.length===8,'retry once')
  records()
  $('.activity').open=true
  check(all('.trained').length===5&&$('#entries').textContent.includes('旧成绩'),'week and legacy')
  $('details.record').open=true
  await new Promise(resolve=>timeout(resolve,40))
  check($('details.record .comparison')&&modal.scrollWidth<=modal.clientWidth,'details')
  $('.dimension').click()
  check(all('.record').length===7,'dimension filter')
  check(all('.radarLabel b').every(b=>b.textContent==='1'),'daily deduplication')
  check(all('#weekDetails details').length===4,'same mode grouping')
  $('#weekDetails .weekDay').click()
  check($('#dateInfo').textContent.startsWith(day()),'date drilldown')
  modal.close()
  const earlier=trainingWeeks([],[[0]],{})[1].dates[0]
  data.history.push({...last(),day:earlier,metrics:{correct:[5,9],times:[30000,4000]}})
  records()
  all('.radarLabel')[4].click()
  const panel=$('#weekDetails details')
  panel.open=true
  check(panel.textContent.includes('50%')&&panel.textContent.includes('100%'),'two-week accuracy')
  check(panel.textContent.includes('3.0 秒')&&panel.textContent.includes('0.9 秒'),'per-type speed')
  all('.weekDay').at(-1).click()
  check($('#dateInfo').textContent.startsWith(earlier)&&all('.record').length===1,'prior period drilldown')
  $('.filters button').click()
  check(all('.record').length===9&&!$('#weekDetails details'),'reset')
  document.body.textContent='GROWTH_PASS'
 }catch(e){document.body.textContent='GROWTH_FAIL '+e.stack}
}
const dir=mkdtempSync(join(tmpdir(),'mindflow-'))
try{
 const path=join(dir,'test.html')
 const html=readFileSync('dist/脑序-Mind-Flow.html','utf8')
 writeFileSync(path,html.replace('</body>',()=>'<script>('+exercise+')()</script></body>'))
 const chrome=process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'chromium')
 for(const width of [390,1280]){
  const output=execFileSync(chrome,['--headless','--disable-gpu','--no-first-run','--user-data-dir='+join(dir,String(width)),'--window-size='+width+',840','--virtual-time-budget=1500','--dump-dom',pathToFileURL(path).href],{encoding:'utf8',maxBuffer:24000000,timeout:30000})
  if(!output.includes('<body>GROWTH_PASS</body>'))throw Error(output.slice(-480))
  console.log(width,'PASS')
 }
}finally{rmSync(dir,{recursive:true,force:true})}
