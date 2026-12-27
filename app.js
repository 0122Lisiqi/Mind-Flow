'use strict'
const goals=['专注力','记忆力','反应速度','逻辑推理','抑制控制']
const play=$('#play'),modal=$('#modal')
const key='mindflow.moon.1'
const day=()=>new Date().toLocaleDateString('sv-SE')
let data={autoGuide:true,guided:[],uiSound:true,gridSound:true,targets:[],history:[],less:matchMedia('(prefers-reduced-motion: reduce)').matches,board:null,rainbow:false,reverse:false,difficulty:0}
function loadProgress(){
 let stored
 try{stored=JSON.parse(localStorage.getItem(key))}catch{return}
 if(!stored||typeof stored!=='object'||Array.isArray(stored))return
 if(stored.history!=null&&!Array.isArray(stored.history))return
 Object.assign(data,stored)
 const count=data.history.length
 data.history=data.history.filter(x=>x.i!==0||/^5\s*[×xX]\s*5(?!\d)/.test(String(x.mode||x.result||'').trim()))
 const changed=Object.hasOwn(stored,'grid')||count!==data.history.length
 delete data.grid
 if(changed)save()
}
let hide
function notify(msg){$('#notice').textContent=msg;clearTimeout(hide);hide=setTimeout(()=>$('#notice').textContent='',3500)}
function save(){
 try{
  localStorage.setItem(key,JSON.stringify(data))
  $('#saveWarning')?.remove()
  return true
 }catch{
  if(!$('#saveWarning')){
   const warning=document.createElement('div')
   warning.id='saveWarning'
   warning.setAttribute('role','alert')
   warning.textContent='尚未保存到浏览器，关闭页面会丢失本次更改。'
   button('重试保存',()=>{if(save())notify('已保存到当前浏览器。')},'retry',warning)
   document.body.append(warning)
  }
  return false
 }
}
loadProgress()
stage.less(data.less)
const sequence=n=>Array.from({length:n},(_,i)=>i)
function shuffled(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}

// Game positions are persisted in history, daily plans and guide preferences.
const gameServices={
 $,play,data,button,row,screen,trainingPanel,resultActions,comparison,finish,
 sequence,shuffled,save,day,icon,clickTone,modeLabel,stopGuide,
 onCleanup(fn){cleanup=fn},
 next,isDaily:()=>daily,gameName:i=>names[i],goToGame
}
const games=Object.freeze([
 createSchulteGame(gameServices),
 createStroopGame(gameServices),
 createSudokuGame(gameServices),
 createAuditoryGame(gameServices),
 createVisualGame(gameServices)
])
const names=games.map(game=>game.name)

function icon(i){
 const dots=sequence(9).map(j=>'<circle cx="'+(9+18*(j%3))+'" cy="'+(9+18*Math.floor(j/3))+'" r="2" fill="currentColor"/>').join('')
 let s=['<path d="M9 9H45V45H9ZM9 27H45M27 9V45"/>'+dots,
 '<circle cx="27" cy="17" r="15"/><circle cx="17" cy="35" r="15"/><circle cx="37" cy="35" r="15"/><path d="M26 17L28 25L35 26L28 28L26 36L24 28L18 26L24 25Z" fill="currentColor"/>',
 '<path d="M6 6H48V48H6ZM6 20H48M6 34H48M20 6V48M34 6V48"/><circle cx="27" cy="27" r="2" fill="currentColor"/>',
 [3,10,19,27,16,41,23,34,19,10,3].map((v,j)=>'<path style="--i:'+j+'" d="M'+(j*5+2)+' '+(27-v/2)+'v'+v+'" stroke-width="2.3"/>').join(''),
 '<path d="M1 27Q27-6 53 27Q27 60 1 27ZM13 10Q27 2 41 10"/><circle cx="27" cy="27" r="14"/><path fill="currentColor" d="M27 15L29 25L38 27L29 29L27 39L25 29L16 27L25 25Z"/>'][i]
 return '<svg aria-hidden="true" viewBox="0 0 54 54" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round">'+s+'</svg>'
}
function button(text,fn,c='soft',container=play){
 const b=document.createElement('button');b.textContent=text;b.className=c;b.onclick=fn;container.append(b);return b
}
function row(parent=play){let r=document.createElement('div');r.className='row';parent.append(r);return r}
function show(title,body){
 modal.innerHTML='<button class="close" aria-label="关闭">×</button><h2 id="dialogTitle">'+title+'</h2>'+body
 modal.querySelector('.close').onclick=()=>modal.close()
 modal.showModal()
}
// Rotate at local midnight. Use the civil date to avoid timezone and DST offsets.
function plan(targets=data.targets,date=day()){
 const has=i=>targets.includes(i)
 if(!targets.length){
  const index=Date.parse(date+'T00:00:00Z')/86400000
  return [[0,1,3],[2,4,3],[0,3,4]][index%3]
 }
 const games=[]
 if(has(0)&&!has(3))games.push(0)
 if(has(1))games.push(3)
 if(has(3))games.push(2)
 if(has(4))games.push(4)
 else if(has(2))games.push(1)
 if(games.length===1)games.push([1,0,0,2,1][games[0]])
 // Keep the established order for the original three-target selection.
 if(has(0)&&has(1)&&has(2)&&targets.length===3)return [0,1,3]
 return games
}
function done(i){
 const today=day()
 return data.history.some(x=>x.day===today&&x.i===i)||i===2&&data.practice?.day===today&&data.practice.ms>=300000
}
function next(){return plan().find(i=>!done(i))}
const links=names.map((name,i)=>{
 const b=button('',()=>enter(i,false),'game',$('#list'))
 b.innerHTML='<i>0'+(i+1)+'</i>'+icon(i)+name
 stage.link(b,i);return b
})
function refresh(){
 let t=data.targets
 $('#targets').textContent=!t.length?'综合训练':t.length>3?t.length+' 项训练目标':t.map(i=>goals[i]).join(' · ')
 const p=plan(),n=p.filter(done).length
 const brief=$('#brief')
 $('#dailyInfo').classList.toggle('aligned',!t.length&&!n)
 if(n)brief.textContent='已完成 '+n+' / '+p.length+' 项'+(n<p.length?'　·　下一项 '+names[next()]:'　✦')
 else{
  const count=document.createElement('span')
  count.textContent=p.length+' 项训练　·　'
  brief.replaceChildren(count,'首项 '+names[p[0]])
 }
 $('#start strong').textContent=n===0?'开始训练':n<p.length?'继续训练':'今日已完成'
 links.forEach((b,i)=>{let d=done(i);b.classList.toggle('done',d);b.querySelector('i').textContent=d?'✦':'0'+(i+1)})
}
refresh()
function refreshHome(){if(!home.hidden&&!document.hidden)refresh()}
setInterval(refreshHome,30000)
document.addEventListener('visibilitychange',refreshHome)
addEventListener('pageshow',refreshHome)
$('#start').onclick=()=>next()==null?records():enter(next(),true)
$('#adjust').onclick=()=>{
 let a=[...data.targets]
 show('调整训练目标',`<section class="goal-options">
  <button id="balanced" class="pick"><strong>综合训练</strong><span>自动搭配今日训练项目</span></button>
  <div class="goal-or">或</div>
  <div id="specific">专项训练 <small>可多选</small></div>
  <div class="picks" role="group" aria-labelledby="specific"></div>
  <p id="preview" aria-live="polite"></p>
 </section>`)
 function update(){
 $('#balanced').setAttribute('aria-pressed',!a.length)
 modal.querySelectorAll('.picks .pick').forEach((b,j)=>b.setAttribute('aria-pressed',a.includes(j)))
 $('#preview').textContent=plan(a).map(i=>names[i]).join('　→　')
 }
 $('#balanced').onclick=()=>{a=[];update()}
 goals.forEach((v,j)=>button(v,()=>{a=a.includes(j)?a.filter(n=>n!==j):[...a,j];update()},'pick',modal.querySelector('.picks')))
 update();button('确认目标',()=>{data.targets=a;save();refresh();modal.close()},'primary',modal)
}
// Capture before navigation replaces the clicked control. A checkbox label forwards
// its click to the input, so handle the change only once.
for(const root of [home,modal,play]){
 root.addEventListener('click',e=>{
  const control=e.target.closest('button:enabled,summary')
  if(!control||control.classList.contains('ruleSpeaker'))return
  if(root===play){
   if(play.classList.contains('schulte')&&!control.classList.contains('square')&&data.gridSound)clickTone('menu')
  }else if(data.uiSound)clickTone('menu')
 },true)
}
modal.addEventListener('change',e=>{
 if(data.uiSound&&e.target.matches('select,#lessMotion'))clickTone('menu')
})
$('#settings').onclick=()=>{
 show('设置',`
  <p><label><input id="lessMotion" type="checkbox" ${data.less?'checked':''}> 减少动态效果</label></p>
  <p><label><input id="autoGuide" type="checkbox" ${data.autoGuide?'checked':''}> 首次进入每款训练时自动讲解玩法</label></p>
  <p><label><input id="uiSound" type="checkbox" ${data.uiSound?'checked':''}> 首页与菜单点击音效</label></p>
  <p><label><input id="gridSound" type="checkbox" ${data.gridSound?'checked':''}> 舒尔特方格点击音效</label></p>
  <p>训练记录与数独存档只保存在当前浏览器。清除站点数据会移除记录。</p>`)
 $('#autoGuide').onchange=e=>{data.autoGuide=e.target.checked;save()}
 $('#lessMotion').onchange=e=>{data.less=e.target.checked;stage.less(data.less);save()}
 for(const key of ['uiSound','gridSound']){
  $('#'+key).onchange=e=>{
   data[key]=e.target.checked
   save()
   if(data[key])clickTone(key==='uiSound'?'menu':'correct')
  }
 }
}
// Keep the display text for older saves. Compare only records with the same rules.
function seriesKey(x){
 return JSON.stringify([x.version,x.i,x.mode])
}
function performanceRows(x){
 const m=x.metrics
 const seconds=ms=>(ms/1000).toFixed(2)+' 秒'
 const accuracy=(hits,n)=>n?Math.round(100*hits/n)+'%':'—'
 switch(x.i){
 case 0:return {'完成用时':seconds(m.ms),'点错次数':m.errors+' 次'}
 case 1:return {'60 秒答对':m.score+' 题','答错':m.errors+' 题','正确率':accuracy(m.score,m.score+m.errors)}
 case 2:return {'解题用时':seconds(m.ms)}
 case 3:{
  const top=m.lengths.findLastIndex(b=>b.first>0)
  const rows={'答对':m.score+'/12','首次答对':m.first+'/12','最高挑战':m.highest+' 位','首次听对最长':top<0?'—':top+4+' 位'}
  m.lengths.forEach(({total,correct,first,replays},j)=>{
   if(total){
    rows[j+4+' 位 · 首次答对']=first+'/'+total
    rows[j+4+' 位 · 总答对']=correct+'/'+total
    rows[j+4+' 位 · 重听题数']=replays+' 题'
   }
  })
  return rows
 }
 case 4:return {'排序答对':m.correct[0]+'/10','排序平均用时':seconds(m.times[0]/10),
  '动作答对':m.correct[1]+'/10','动作平均用时':seconds(m.times[1]/10)}
 }
}
function comparison(record,previous){
 const box=document.createElement('div')
 box.className='comparison'
 const title=document.createElement('div')
 title.textContent=modeLabel(record)+' · '+(previous?'与上次同模式对比':'首次记录该模式的分项成绩')
 box.append(title)
 const table=document.createElement('table')
 const row=(values,header=false)=>{
  const tr=table.insertRow()
  for(const v of values){
   const cell=document.createElement(header?'th':'td')
   cell.textContent=v??'—';tr.append(cell)
  }
 }
 const a=performanceRows(record),b=previous?performanceRows(previous):{}
 row(previous?['训练指标','本局','上次 '+previous.day.slice(5)]:['训练指标','本局'],true)
 for(const label of new Set([...Object.keys(a),...Object.keys(b)])){
  row(previous?[label,a[label],b[label]]:[label,a[label]])
 }
 box.append(table)
 return box
}
// Local calendar days, including today. Multiple games on a day count once per axis.
function trainingWeeks(history,sources,practice,anchor=new Date()){
 const days=sequence(14).map(j=>{
  const d=new Date(anchor)
  d.setDate(d.getDate()+j-13)
  return d.toLocaleDateString('sv-SE')
 })
 const daily=new Map(days.map(d=>[d,new Set()]))
 for(const x of history)daily.get(x.day)?.add(x.i)
 return [days.slice(7),days.slice(0,7)].map(dates=>{
  const byGoal=sources.map((games,i)=>dates.filter(d=>
   games.some(j=>daily.get(d).has(j))||(i===0&&practice[d]>0)))
  return {dates,byGoal,counts:byGoal.map(a=>a.length)}
 })
}

// Aggregate raw results only within a single game, input mode and rule version.
function weekMetrics(rows){
 const sum=fn=>rows.reduce((s,x)=>s+fn(x.metrics),0)
 const average=fn=>(sum(fn)/rows.length).toFixed(1)
 const rate=(n,d)=>d?Math.round(100*n/d)+'%':'—'
 switch(rows[0].i){
 case 0:return {'平均用时':average(m=>m.ms/1000)+' 秒','平均点错':average(m=>m.errors)+' 次'}
 case 1:return {'每局答对':average(m=>m.score)+' 题','正确率':rate(sum(m=>m.score),sum(m=>m.score+m.errors))}
 case 2:return {'平均解题用时':average(m=>m.ms/1000)+' 秒'}
 case 3:{
  const result={}
  for(let i=0;i<4;i++){
   const total=sum(m=>m.lengths[i].total)
   if(total)result[(i+4)+' 位首次答对']=sum(m=>m.lengths[i].first)+'/'+total
  }
  return result
 }
 case 4:return {'排序正确率':rate(sum(m=>m.correct[0]),10*rows.length),'排序每题':average(m=>m.times[0]/10000)+' 秒',
  '动作正确率':rate(sum(m=>m.correct[1]),10*rows.length),'动作每题':average(m=>m.times[1]/10000)+' 秒'}
 }
}

function weekDetails(weeks,axis,history,openDay){
 const panel=$('#weekDetails')
 panel.replaceChildren()
 if(axis<0)return
 weeks.forEach((w,i)=>{
  const row=document.createElement('div')
  row.className='weekDays'
  row.textContent=i?'前 7 天':'近 7 天'
  for(const d of w.byGoal[axis])button(d.slice(5).replace('-','.'),()=>openDay(d),'weekDay',row)
  if(!w.counts[axis])row.append(' · 暂无记录')
  panel.append(row)
 })
 const groups=new Map()
 let legacy=0
 for(const item of history){
  const period=weeks.findIndex(w=>w.dates.includes(item.day))
  if(period<0)continue
  if(!item.version||!item.metrics){legacy++;continue}
  if(!(item.version===1||item.i===2&&[2,3].includes(item.version)))continue
  const key=seriesKey(item)
  if(!groups.has(key))groups.set(key,[[],[]])
  groups.get(key)[period].push(item)
 }
 for(const group of groups.values()){
  const x=group[0][0]||group[1][0]
  if(x.i===2&&axis===0)continue
  const box=document.createElement('details')
  box.className='comparison'
  const label=document.createElement('summary')
  label.textContent=names[x.i]+' · '+modeLabel(x)
  box.append(label)
  const table=document.createElement('table')
  const add=values=>{
   const tr=table.insertRow()
   for(const value of values)tr.insertCell().textContent=value
  }
  add(['同模式成绩',...group.map((g,i)=>(i?'前':'近')+' 7 天 · '+g.length+' 局')])
  const stats=group.map(g=>g.length?weekMetrics(g):{})
  for(const key of new Set(stats.flatMap(Object.keys)))add([key,...stats.map(s=>s[key]??'—')])
  box.append(table)
  panel.append(box)
 }
 if(legacy){
  const tip=document.createElement('p')
  tip.textContent='这两周有 '+legacy+' 局旧成绩仅计入练习天数。可在下方历史记录查看原始结果。'
  panel.append(tip)
 }
}

function activityChart({dates:days,byGoal},selectAxis){
 const panel=document.createElement('details')
 panel.className='activity'
 const label=document.createElement('summary')
 label.textContent='近 7 天 · 五维训练日历'
 panel.append(label)
 const table=document.createElement('table')
 const header=table.insertRow()
 header.insertCell().textContent='训练维度'
 for(const d of days){
  const cell=header.insertCell()
  cell.textContent=d===day()?'今':String(+d.slice(-2))
  cell.title=d
 }
 goals.forEach((goal,i)=>{
  const tr=table.insertRow()
  button(goal,()=>selectAxis(i),'dimension',tr.insertCell())
  for(const d of days){
   const exercised=byGoal[i].includes(d)
   const cell=tr.insertCell()
   cell.textContent=exercised?'✦':'·'
   cell.className=exercised?'trained':''
   cell.setAttribute('aria-label',d+' '+goal+(exercised?' 已练习':' 暂无记录'))
  }
 })
 const note=document.createElement('p')
 note.textContent='星光表示当天练过该维度。未解完的数独只计入专注练习。'
 panel.append(table,note)
 return panel
}
function records(demo=false){
 const sources=[[0,1,2,4],[3],[0,1,4],[2],[1,4]]
 const practice=demo?{}:{...data.practiceDays}
 if(!demo&&data.practice?.ms)practice[data.practice.day]=data.practice.ms
 const history=demo?growthExamples():data.history.slice()
 const dates=new Set([...Object.keys(practice),...history.map(x=>x.day)])
 const prior=new Map(),latest=new Map()
 for(const item of history){
  if(!(item.version===1||item.i===2&&[2,3].includes(item.version))||!item.metrics)continue
  const id=seriesKey(item)
  prior.set(item,latest.get(id));latest.set(id,item)
 }
 history.reverse()
 const mode=x=>x.i===0?modeLabel(x):x.mode||(x.i===3?'倒序 12 题':x.i===4?'交替 20 题':x.result.split('　')[0])
 show('训练雷达图',`<section class="growth">
 <div class="sourceBar"><span>${demo?'示例数据 · 不计入个人记录':'我的记录'}</span><button id="sampleToggle">${demo?'返回我的记录':'预览示例'}</button></div>
 <section class="radar">
 <h3>五维训练表现</h3>
 <div id="weekLegend"><span>近期表现</span><span>个人起点</span></div>
 <div class="growthBody"><div id="axes"></div><div id="growthList"></div></div>
 <small>外圈较好 · 中圈持平 · 内圈较低 · 数据不足时留空</small>
 <p id="origin" aria-live="polite"></p>
 <div id="growthDetail"></div>
 <details class="guide"><summary>如何比较？</summary>
 <p>同一模式和规则版本下，最早 3 个练习日为起点。之后取最近 30 天内最新 3 个练习日，两组不重叠。每天先汇总，再比较各组的中位数。</p>
 <p>选择记录较充分的模式，点开维度可切换。答题速度与准确率相互冲突或题源重复时，只展示数值。图形只表示练习表现的变化方向，不表示变化幅度或认知能力。</p></details>
 </section>
 <h3>训练日历</h3><p>练习 ${dates.size} 天　·　完成 ${history.length} 局</p>
 ${demo?'':'<details><summary>今日训练 · '+plan().filter(done).length+'/'+plan().length+'</summary>'+plan().map(i=>'<p>'+(done(i)?'✦　':'◇　')+names[i]+'</p>').join('')+'</details>'}
 <div id="weekly"></div><div id="weekDetails"></div>
 <div class="month"><button aria-label="上个月">‹</button><strong></strong><button aria-label="下个月">›</button></div>
 <div id="calendar"></div>
 <p id="dateInfo"></p>
 <div class="filters"><select aria-label="训练项目"></select><select aria-label="训练模式"></select><button>重置</button></div>
 <p id="summary"></p><div id="entries"></div></section>`)
 const weeks=trainingWeeks(history,sources,practice)
 function selectAxis(i){
  axis=axis===i?-1:i;game.value='';date='';axes();calendar();modes()
  if(axis>=0)$('#growthDetail').scrollIntoView({block:'nearest'})
 }
 $('#sampleToggle').onclick=()=>records(!demo)
 const focusGrowth=growthView(history,selectAxis)
 $('#weekly').append(activityChart(weeks[0],selectAxis))
 const [game,kind]=modal.querySelectorAll('.filters select')
 game.add(new Option('全部项目',''))
 names.forEach((name,i)=>game.add(new Option(name,i)))
 let axis=-1,date='',month=new Date()
 month.setDate(1)
 function matches(x){return axis<0||sources[axis].includes(x.i)}
 function render(){
  const filtered=history.filter(x=>matches(x)&&(!date||x.day===date)&&(!game.value||x.i===+game.value)&&(!kind.value||mode(x)===kind.value))
  $('#summary').textContent=(axis<0?'':goals[axis]+' · ')+(filtered.length?'符合条件的记录 · '+filtered.length+' 局':history.length?'没有符合条件的完整对局':'完成第一局后，这里会显示你的成绩。')
  const box=$('#entries')
  box.replaceChildren()
  let offset=0
  function more(){
   for(const x of filtered.slice(offset,offset+20)){
    const p=document.createElement(prior.has(x)?'details':'div')
    p.className='record'
    const label=document.createElement(prior.has(x)?'summary':'div')
    label.textContent=x.day+'　'+names[x.i]+(prior.has(x)?'　· 详情':'')+'\n'+(x.i===0?games[0].gridLabel(x.result):x.result)
    p.append(label)
    if(prior.has(x))p.addEventListener('toggle',()=>{
     if(p.open&&p.children.length===1)p.append(comparison(x,prior.get(x)))
    })
    box.append(p)
   }
   offset+=20
   if(offset<filtered.length)button('查看更多',e=>{e.currentTarget.remove();more()},'soft',box)
  }
  more()
 }
 function modes(){
  kind.replaceChildren(new Option('全部模式',''))
  kind.disabled=!game.value
  if(game.value)for(const m of new Set(history.filter(x=>x.i===+game.value).map(mode)))kind.add(new Option(m,m))
  render()
 }
 function axes(){
  focusGrowth(axis)
  weekDetails(weeks,axis,history.filter(matches),d=>{
   date=d;month=new Date(d+'T12:00:00');month.setDate(1)
   game.value='';calendar();modes()
   $('#dateInfo').scrollIntoView({block:'center'})
  })
  for(const op of game.options)op.disabled=op.value!==''&&axis>=0&&!sources[axis].includes(+op.value)
  $('#origin').textContent=axis<0?(dates.size?'点选维度，查看对比依据与关联记录。':'正常练习即可积累记录，也可以先预览示例。'):'再次点选可收起详情'
 }
 function calendar(){
  const y=month.getFullYear(),m=month.getMonth(),box=$('#calendar')
  $('.month strong').textContent=y+' 年 '+(m+1)+' 月'
  $('.month button:last-child').disabled=month.toLocaleDateString('sv-SE').slice(0,7)>=day().slice(0,7)
  box.innerHTML=[...'一二三四五六日'].map(s=>'<span>'+s+'</span>').join('')
  for(let j=0;j<(month.getDay()+6)%7;j++)box.append(document.createElement('span'))
  for(let j=1;j<=new Date(y,m+1,0).getDate();j++){
   const d=new Date(y,m,j).toLocaleDateString('sv-SE')
   const b=button(j,()=>{date=date===d?'':d;calendar();render()},d===day()?'today':'',box)
   b.disabled=!dates.has(d)
   b.setAttribute('aria-pressed',d===date)
   b.setAttribute('aria-label',d)
  }
  $('#dateInfo').textContent=date?date+(practice[date]?' · 数独练习 '+Math.floor(practice[date]/60000)+' 分 '+Math.floor(practice[date]/1000%60)+' 秒':''):'点选亮起的日期查看当天记录'
 }
 modal.querySelectorAll('.month button').forEach((b,i)=>b.onclick=()=>{month.setMonth(month.getMonth()+(i?1:-1));date='';calendar();render()})
 game.onchange=modes
 kind.onchange=render
 $('.filters button').onclick=()=>{axis=-1;date='';game.value='';axes();calendar();modes()}
 axes();calendar();modes()
 modal.scrollTop=0
}
$('#records').onclick=()=>records()
let current=0,daily=false,cleanup=()=>{},won=false
function enter(i,fromPlan){
 current=i;daily=fromPlan
 stage.enter(()=>{play.hidden=false;setup()})
}
function exit(){
 stopGuide()
 cleanup();cleanup=()=>{};play.hidden=true;play.replaceChildren();refresh();stage.back(won);won=false;scrollTo(0,0)
}
function screen(markup=''){
 stopGuide()
 play.className=''
 play.innerHTML='<div class="bar"><button id="back">← 返回首页</button><span>'+names[current]+'</span></div>'+markup
 $('#back').onclick=exit;scrollTo(0,0)
}
// Guide playback belongs only to the preparation screen, never to a score or a run.
let guideAudio=null
function stopGuide(){
 if(!guideAudio)return
 const active=guideAudio
 guideAudio=null
 active.reset()
 window.speechSynthesis?.cancel()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopGuide()})
addEventListener('pagehide',stopGuide)
function showPrinciple(i){
 const {topic,question,example,study,tip,sources}=games[i].principle
 const links=sources.concat([['脑力训练效果的证据综述','https://pubmed.ncbi.nlm.nih.gov/27697851/']])
 show($('.gridPanel h2').textContent,`<article class="why">
  <div class="tag">${topic}</div>
  <h3>${question}</h3><p>${example}</p>
  <h3>研究发现了什么？</h3><p>${study}</p>
  <h3>练习时可以观察</h3><p>${tip}</p>
  <details><summary>查看研究来源</summary>
   ${links.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`).join('')}
   <small>这些论文研究的是相关任务，未直接验证脑序的训练效果。</small>
  </details>
 </article>`)
 modal.scrollTop=0
}
function attachGuide(stopDemo=()=>{}){
 const i=current
 const tools=document.createElement('div')
 tools.className='helpTools'
 play.querySelector('.bar span').replaceWith(tools)
 const speaker=button('',()=>guideAudio?stopGuide():listen(),'ruleSpeaker',tools)
 speaker.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9.3 9.3 0 0 1 0 13"/></svg>'
 const label=document.createTextNode('')
 speaker.append(label)
 tools.append(document.createElement('i'))
 const book=button('',()=>{
  stopGuide()
  stopDemo()
  showPrinciple(i)
 },'whyButton',tools)
 book.setAttribute('aria-haspopup','dialog')
 book.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>为什么这样练？'
 let completed=false
 function state(active){
  label.textContent=speaker.title=active?'停止讲解':completed?'再听一遍':'听玩法'
  speaker.setAttribute('aria-label',speaker.title)
  speaker.classList.toggle('speaking',active)
  speaker.classList.toggle('pulse',active&&!data.less)
 }
 function listen(){
  stopDemo()
  const synth=window.speechSynthesis
  if(!synth||!window.SpeechSynthesisUtterance){
   notify('当前浏览器不支持语音讲解，请查看页面上的玩法说明。')
   return
  }
  const speech=new SpeechSynthesisUtterance(games[i].guide)
  speech.lang='zh-CN'
  speech.rate=.95
  const voices=synth.getVoices?.().filter(v=>/^zh[-_](CN|Hans)/i.test(v.lang))||[]
  const local=voices.filter(v=>v.localService)
  const preferred=local.find(v=>/Tingting|婷婷|Xiaoxiao|晓晓/i.test(v.name))||local.find(v=>v.default)
  if(preferred)speech.voice=preferred
  else if(local.length===1)speech.voice=local[0]
  state(true)
  const active=guideAudio={reset(){clearTimeout(watch);state(false)}}
  const watch=setTimeout(failed,30000)
  function failed(){
   if(active!==guideAudio)return
   stopGuide()
   notify('讲解未能播放，请检查设备中文语音后再试。')
  }
  speech.onstart=()=>{
   if(active!==guideAudio||data.guided[i])return
   data.guided[i]=true
   save()
  }
  speech.onend=()=>{
   if(active!==guideAudio)return
   completed=true
   guideAudio=null
   active.reset()
  }
  speech.onerror=failed
  try{synth.speak(speech)}catch{failed()}
 }
 state(false)
 if(data.autoGuide&&!data.guided[i]&&!document.hidden)listen()
}
function setup(){
 cleanup();cleanup=()=>{}
 const stopDemo=games[current].setup()
 attachGuide(stopDemo)
}
function finish(result,mode,metrics,version=1){
 const before=next()
 cleanup();cleanup=()=>{}
 const record={day:day(),i:current,result,mode,metrics,version,id:crypto.randomUUID?.()??String(Date.now())+'-'+data.history.length}
 const previous=data.history.findLast(x=>x.metrics&&seriesKey(x)===seriesKey(record))
 data.history.push(record)
 if(before!=null&&next()==null)won=true
 save()
 return games[current].result(record,previous)
}
function goToGame(target){
 current=target
 setup()
}
function modeLabel(x){
 return x.i===0?games[0].gridLabel(x.mode||x.result.split('　')[0]):x.mode
}

function trainingPanel(title){
 screen()
 play.className=games[current].css+' lounge'
 const sky=$('.sky').cloneNode()
 sky.className='loungeSky'
 play.prepend(sky)
 const panel=document.createElement('section')
 panel.className='gridPanel'
 panel.innerHTML='<div class="orbitMark">✦</div><h2>'+title+'</h2>'
 play.append(panel)
 return panel
}

function resultActions(panel,replay,options){
 const following=daily?next():null
 if(following!=null)button('下一项 · '+names[following],()=>goToGame(following),'primary',panel)
 else button('再来一局',replay,'primary',panel)
 const actions=row(panel)
 if(following!=null)button('再来一局',replay,'soft',actions)
 button(options,setup,'soft',actions)
 button('返回观星台',exit,'soft',actions)
}
// Keep one low-latency context. A short envelope lets the last tap ring out on the result screen.
let clickAudio
const clickSounds={
 menu:{from:1080,to:650,duration:.055,peak:.10},
 correct:{from:960,to:720,duration:.075,peak:.14},
 mistake:{from:320,to:165,duration:.11,peak:.14}
}

function clickTone(kind){
 const {from,to,duration,peak}=clickSounds[kind]
 try{
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  if(!clickAudio||clickAudio.state==='closed')clickAudio=new Audio({latencyHint:'interactive'})
  const ctx=clickAudio
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
  const tone=ctx.createOscillator(),volume=ctx.createGain()
  const t=ctx.currentTime,end=t+duration
  tone.frequency.setValueAtTime(from,t)
  tone.frequency.exponentialRampToValueAtTime(to,t+.035)
  volume.gain.setValueAtTime(0,t)
  volume.gain.linearRampToValueAtTime(peak,t+.003)
  volume.gain.exponentialRampToValueAtTime(.0001,end)
  tone.connect(volume).connect(ctx.destination)
  tone.start(t)
  tone.stop(end)
 }catch{
  // A blocked audio device must not interrupt the exercise.
 }
}
