'use strict'
const names=['舒尔特方格','Stroop 训练','数独','听觉训练','视觉训练']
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
const next=()=>plan().find(i=>!done(i))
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
    label.textContent=x.day+'　'+names[x.i]+(prior.has(x)?'　· 详情':'')+'\n'+(x.i===0?gridLabel(x.result):x.result)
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
const guideText=[
 '请按照数字顺序，依次点击方格中的数字。保持专注，尽量又快又准确地完成挑战。',
 '请说出文字显示的颜色，忽略文字本身的意思。比如，你看到一个蓝色的红字，就应该回答蓝色。',
 '请在空格中填入一到九的数字，让每一行、每一列，以及每个九宫格内的数字都不重复。',
 '仔细听接下来的一串数字，然后倒过来输入。比如听到三、八、一、六，就输入六、一、八、三。',
 '遇到数字时，忽略字体大小，按照数字从大到小点击。遇到文字时，忽略词义，判断文字实际做出的动作。'
]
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
const principles=[
 {
  topic:'视觉搜索 · 持续注意',
  question:'为什么点过的数字还留着？',
  example:'正序时，找到 7 后要记住下一个目标是 8。刚点过的 7 还在原位，你得从 25 个数字里把 8 挑出来。这样即使快找完了，你仍需要从其他数字中辨认目标。',
  study:'研究者记录了儿童和成人做舒尔特表时的脑电活动。任务涉及视觉搜索和记住目标，研究没有检验长期练习能否改善日常专注力。',
  tip:'同一顺序、同一配色下，留意零失误时能否更快找完。',
  sources:[['儿童与成人完成舒尔特表时的脑电研究','https://pubmed.ncbi.nlm.nih.gov/34577225/']]
 },
 {
  topic:'颜色判断 · 抑制干扰',
  question:'看到蓝色的“红”，为什么容易答错？',
  example:'你可能还没来得及判断颜色，就已经在心里读出了“红”。这时要按住先读字的冲动，把注意力放到文字的颜色上。',
  study:'三项实验发现，年轻组和年长组练习后，在色词任务中受到的干扰都减小了。脑序只呈现冲突题，单凭分数无法分离读字干扰和操作熟练度。',
  tip:'分别看点击和语音成绩。答得更多时，正确率有没有保持住？',
  sources:[['练习对色词干扰的影响','https://pubmed.ncbi.nlm.nih.gov/8151280/'],['色词冲突与注意选择综述','https://pubmed.ncbi.nlm.nih.gov/34389901/']]
 },
 {
  topic:'逻辑推理 · 条件排除',
  question:'一个空格，为什么要看三个地方？',
  example:'假设这一行还缺 2 和 7，而这一列已经有 7，就只剩 2 可以填。再看小九宫格，检查这个答案是否满足全部条件。',
  study:'一项纸笔数独实验用近红外设备记录了解题时前额叶的活动。它描述了解题过程，无法据此判断长期练习能否提高一般推理能力。',
  tip:'试试能否说清每一步排除了什么。比较时间时，选同一难度的不同题目。',
  sources:[['数独解题过程中的前额叶活动','https://pmc.ncbi.nlm.nih.gov/articles/PMC7718610/']]
 },
 {
  topic:'听觉记忆 · 顺序重组',
  question:'为什么要倒着输入？',
  example:'听到 3、8、1、6，要先保留这四个数字，再从末尾开始取出，输入 6、1、8、3。记住数字和排对顺序，两步都要做。',
  study:'一项 80 人的研究比较了听数字和看数字后倒序回忆的表现，结果会随呈现方式变化。这里练的是听后倒序，不能用它概括全部记忆能力。',
  tip:'把相同位数的题放在一起，看看第一次听完就答对的比例。重听可以帮你练习。',
  sources:[['听觉与视觉数字顺背、倒背实验','https://pubmed.ncbi.nlm.nih.gov/8823876/'],['工作记忆练习与策略学习','https://pmc.ncbi.nlm.nih.gov/articles/PMC6591133/']]
 },
 {
  topic:'筛选信息 · 切换规则',
  question:'为什么有时看数字，有时看动作？',
  example:'即使 8 写得比 3 小，也要先点 8。下一题如果“变大”两个字正在缩小，就得放下上一题的规则，跟着实际动作选“变小”。',
  study:'数字比较实验发现，字体大小会干扰数值判断。任务切换研究也发现，换规则后往往需要更多反应时间。这些研究没有直接测试脑序的两种混合玩法。',
  tip:'把数字排序和动作判断分开看。排序要连续点四次，不能直接和一次动作选择比速度。',
  sources:[['数字大小与字体大小的干扰实验','https://link.springer.com/article/10.3758/s13421-017-0703-6'],['任务切换研究综述','https://pubmed.ncbi.nlm.nih.gov/12639695/']]
 },
]
function showPrinciple(i){
 const {topic,question,example,study,tip,sources}=principles[i]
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
function attachGuide(){
 const i=current,panel=$('.gridPanel')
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
 function stopDemo(){
  const demo=panel.querySelector('.soundCheck+.soft:disabled')
  if(demo){
   cleanup()
   demo.disabled=false
   demo.textContent='试听 3 8 1 6'
   panel.querySelector('.soundCheck').textContent='请打开声音，试听示例数字。'
  }
 }
 function listen(){
  stopDemo()
  const synth=window.speechSynthesis
  if(!synth||!window.SpeechSynthesisUtterance){
   notify('当前浏览器不支持语音讲解，请查看页面上的玩法说明。')
   return
  }
  const speech=new SpeechSynthesisUtterance(guideText[i])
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
 const prepare=[gridSetup,stroopSetup,sudokuSetup,auditorySetup,visualSetup]
 prepare[current]()
 attachGuide()
}
function finish(result,mode,metrics,version=1){
 const before=next()
 cleanup();cleanup=()=>{}
 const record={day:day(),i:current,result,mode,metrics,version,id:crypto.randomUUID?.()??String(Date.now())+'-'+data.history.length}
 const previous=data.history.findLast(x=>x.metrics&&seriesKey(x)===seriesKey(record))
 data.history.push(record)
 if(before!=null&&next()==null)won=true
 save()
 if(current===0)return gridResult(record,previous)
 if(current===1)return stroopResult(record,previous)
 if(current===2)return sudokuResult(record,previous)
 if(current===3)return auditoryResult(record,previous)
 return visualResult(record,previous)
}
const gridSize=5
const gridLevels=['经典单色','彩色挑战']
// Preserve the original key for comparisons with existing 5×5 sessions.
function gridLabel(text){
 return text.replace(/^5×5 (正序|倒序)(单色|多色)/,(_,order,color)=>
  '5×5 · '+gridLevels[Number(color==='多色')]+' · '+order)
}
function modeLabel(x){
 return x.i===0?gridLabel(x.mode||x.result.split('　')[0]):x.mode
}
function gridMode(){
 return '5×5 '+(data.reverse?'倒序':'正序')+(data.rainbow?'多色':'单色')
}
function gridHistory(mode){
 return data.history.filter(x=>x.i===0&&x.version===1&&x.mode===mode&&x.metrics)
}
function trainingPanel(title){
 screen()
 play.className=['schulte','inkGame','puzzle','ear','vision'][current]+' lounge'
 const sky=$('.sky').cloneNode()
 sky.className='loungeSky'
 play.prepend(sky)
 const panel=document.createElement('section')
 panel.className='gridPanel'
 panel.innerHTML='<div class="orbitMark">✦</div><h2>'+title+'</h2>'
 play.append(panel)
 return panel
}
function gridSetup(){
 const panel=trainingPanel(names[0])
 const hint=document.createElement('small')
 const rule=document.createElement('p')
 rule.className='gridRule'
 rule.setAttribute('aria-live','polite')
 panel.append(rule)
 function describe(){
  const end=gridSize**2
  hint.textContent=data.rainbow?'忽略颜色，按数字顺序点击。结束后显示用时。':'点过的数字会保留，结束后显示用时。'
  rule.textContent='5×5 方格 · 从 '+(data.reverse?end:1)+' 到 '+(data.reverse?1:end)+'，'+(data.reverse?'由大到小':'由小到大')+'依次点击。'
 }
 function option(title,prop,values,labels){
  const group=document.createElement('div')
  group.className='gridOption'
  group.setAttribute('role','group')
  group.setAttribute('aria-label',title)
  group.innerHTML='<span>'+title+'</span>'
  panel.append(group)
  values.forEach((value,j)=>{
   const b=button(labels[j],()=>{
    data[prop]=value
    for(const other of group.querySelectorAll('button'))other.setAttribute('aria-pressed',other===b)
    describe();save()
   },'choice',group)
   b.setAttribute('aria-pressed',data[prop]===value)
  })
 }
 describe()
 option('训练难度','rainbow',[false,true],gridLevels)
 option('寻找顺序','reverse',[false,true],['正序','倒序'])
 button('开始训练',schulte,'primary',panel)
 panel.append(hint)
}
function gridResult(record,previous){
 const panel=trainingPanel('训练完成')
 const {ms,errors}=record.metrics
 const attempts=gridHistory(record.mode),recent=attempts.slice(-5)
 const clean=attempts.filter(x=>!x.metrics.errors)
 const best=clean.reduce((t,x)=>Math.min(t,x.metrics.ms),Infinity)
 const seconds=v=>(v/1000).toFixed(2)
 const avg=recent.reduce((total,x)=>total+x.metrics.ms,0)/recent.length
 panel.insertAdjacentHTML('beforeend',`
  <p class="gridRule">${modeLabel(record)}</p>
  <div class="timeScore">${seconds(ms)} <small>秒</small></div>
  <div class="accuracy">${errors?'点错 '+errors+' 次':'✦ 全程零失误'}</div>
  <div class="gridStats">
   <div>零失误最佳<strong>${clean.length?seconds(best)+' 秒':'待达成'}</strong></div>
   <div>近 ${recent.length} 局平均<strong>${seconds(avg)} 秒</strong></div>
  </div>`)
 if(previous)panel.append(comparison(record,previous))
 resultActions(panel,schulte,'调整模式')
}
function resultActions(panel,replay,options){
 const following=daily?next():null
 if(following!=null)button('下一项 · '+names[following],()=>{current=following;setup()},'primary',panel)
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
function gridClick(correct){
 if(data.gridSound)clickTone(correct?'correct':'mistake')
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
function schulte(){
 const n=gridSize,vals=shuffled(sequence(n*n)),step=data.reverse?-1:1
 const mode=gridMode()
 let target=data.reverse?n*n:1,errors=0
 screen(`<p class="gridPrompt">${step>0?'从小到大':'从大到小'} <span>·</span> ${target} → ${step>0?n*n:1}</p>
 <div class="grid" role="group" aria-label="舒尔特方格"></div>
 <div class="gridFeedback" role="status"></div>`)
 play.className='schulte searching'
 const board=$('.grid'),feedback=$('.gridFeedback')
 board.style.setProperty('--n',n)
 let warning,elapsed=0,started=document.hidden?null:performance.now()
 function visibility(){
  if(document.hidden){
   if(started!=null)elapsed+=performance.now()-started
   started=null
  }else if(started==null)started=performance.now()
 }
 document.addEventListener('visibilitychange',visibility)
 cleanup=()=>{clearTimeout(warning);document.removeEventListener('visibilitychange',visibility)}
 const colors=['#ffc476','#94e1fa','#ff9eb3','#b8eb94','#d3b3ff','#fff29f']
 const palette=shuffled(vals.map((_,j)=>colors[j%colors.length]))
 for(const [index,v] of vals.entries()){
  const b=button(v+1,()=>{
   if(started==null)return
   const tapped=performance.now()
   const good=v+1===target
   gridClick(good)
   b.animate([{background:good?'#367965':'#984459'},{background:'#172640'}],280)
   clearTimeout(warning)
   feedback.textContent=''
   if(!good){
    errors++
    feedback.textContent='顺序不对，再找找'
    warning=setTimeout(()=>feedback.textContent='',950)
    return
   }
   b.disabled=true;target+=step
   if(target<1||target>n*n){
    const ms=Math.round(elapsed+tapped-started)
    finish(mode+'　'+(ms/1000).toFixed(2)+' 秒　错误 '+errors+' 次',mode,{ms,errors})
   }
  },'square',board)
  if(data.rainbow)b.style.color=palette[index]
 }
}
const inkColors=['#ff5252','#479aff','#3add85','#fff342','#ff9b38','#b681ff','#ff91ce','#fff']
const inkNames=[...'红蓝绿黄橙紫粉白']
function speechEngine(){return window.SpeechRecognition||window.webkitSpeechRecognition}
function stroopSetup(){
 const panel=trainingPanel(names[1])
 panel.insertAdjacentHTML('beforeend',`
  <p class="gridRule">色词干扰 · 8 种颜色 · 60 秒</p>
  <div class="inkExample"><div>看到的字<strong style="color:${inkColors[1]}">红</strong></div><span aria-hidden="true">→</span><div>正确回答<b>蓝</b></div></div>
  <p class="inkRule">只说字体的颜色，忽略字的意思。</p>`)
 if(speechEngine()){
  button('语音开始',()=>stroop(true),'primary',panel)
  button('改用点击作答',()=>stroop(false),'soft',panel)
  panel.insertAdjacentHTML('beforeend','<small class="micNote">语音模式需要麦克风权限。浏览器可能将音频发送至在线识别服务。</small>')
 }else{
  panel.insertAdjacentHTML('beforeend','<small class="micNote">当前浏览器不支持语音识别，请点击对应的颜色作答。</small>')
  button('点击作答',()=>stroop(false),'primary',panel)
 }
}
function stroopResult(record,previous){
 const panel=trainingPanel('训练完成')
 const {score,errors}=record.metrics
 const rate=score+errors?Math.round(score*100/(score+errors))+'%':'—'
 panel.insertAdjacentHTML('beforeend',`
  <p class="gridRule">Stroop · ${record.mode}作答 · 60 秒</p>
  <div class="timeScore">${score} <small>题</small></div>
  <div class="accuracy">答对题数</div>
  <div class="gridStats"><div>正确率<strong>${rate}</strong></div><div>答错<strong>${errors} 题</strong></div></div>`)
 if(previous)panel.append(comparison(record,previous))
 resultActions(panel,()=>stroop(record.mode==='语音'),'选择答题方式')
}
function stroop(voice=true){
 screen(`<progress aria-label="剩余时间" value="60" max="60"></progress>
 <div class="inkTask"><p>只看字体颜色</p><div id="word"></div></div>
 <p id="mic" role="status"></p><div class="answers"></div><div id="inkControls"></div>`)
 play.className='inkGame searching'
 const word=$('#word'),mic=$('#mic'),choices=$('.answers'),controls=$('#inkControls'),bar=$('progress')
 let score=0,errors=0,remaining=60000,stamp=null,mode='',ans,rec,wait,closed=false
 function disconnect(){
  clearTimeout(wait)
  const prior=rec
  rec=null
  prior?.abort()
 }
 function tick(){
  if(closed||stamp===null)return false
  const now=performance.now()
  remaining-=now-stamp;stamp=now
  bar.value=Math.max(0,remaining/1000)
  if(remaining>0)return true
  finish(mode+'　答对 '+score+' 题　错误 '+errors+' 次',mode,{score,errors,ms:60000})
  return false
 }
 function question(){
  const [i,j,k]=shuffled(sequence(8))
  // Avoid displaying the exact same stimulus twice in succession.
  const text=i===ans&&inkNames[j]===word.textContent?k:j
  ans=i
  word.textContent=inkNames[text];word.style.color=inkColors[i]
 }
 function answer(v){
  if(!tick())return
  if(v===ans)score++;else errors++
  question()
 }
 function pause(){
  if(closed||(stamp!==null&&!tick()))return false
  stamp=null;disconnect()
  word.hidden=true
  choices.replaceChildren();controls.replaceChildren()
  return true
 }
 function run(kind){
  if(ans==null)question()
  word.hidden=false
  mode=!mode||mode===kind?kind:'混合'
  stamp=performance.now()
 }
 function control(label,fn,style='soft'){button(label,fn,style,controls)}
 function interrupted(reason,background=false){
  if(!pause())return
  mic.textContent=reason+'。'+(ans==null?'尚未开始计时。':'已暂停计时，当前题目已保留。')
  control(ans==null?'点击作答':'用点击继续',clickMode,'primary')
  if(speechEngine())control(background?'用语音继续':'重试语音',listen)
 }
 function clickMode(){
  if(!pause())return
  mic.textContent='点击与字体颜色相同的选项'
  inkNames.forEach((name,i)=>{
   const b=button(name,()=>answer(i),'inkPick',choices)
   b.style.setProperty('--ink',inkColors[i])
  })
  if(speechEngine())control('切换为语音',listen)
  run('点击')
 }
 function listen(){
  if(!pause())return
  const Engine=speechEngine()
  if(!Engine)return interrupted('当前浏览器不支持语音识别')
  mic.textContent='正在连接麦克风，等待期间不计时…'
  control('切换为点击',clickMode)
  let r,handled=-1,stageName='启动识别'
  function report(reason,code){
   interrupted(reason+'（'+stageName+' · '+code+'）')
  }
  try{r=rec=new Engine()}catch(e){return report('浏览器无法创建语音服务',e.name)}
  r.lang='zh-CN';r.continuous=true;r.interimResults=false
  r.onaudiostart=()=>{stageName='已开始采音'}
  r.onspeechstart=()=>{stageName='已检测到人声'}
  r.onstart=()=>{
   if(rec!==r||stamp!==null)return
   if(stageName==='启动识别')stageName='等待采音'
   clearTimeout(wait);mic.textContent='正在聆听 · 请说出字体颜色';run('语音')
  }
  r.onresult=e=>{
   if(rec!==r||stamp===null)return
   const index=e.results.length-1
   const result=e.results[index]
   if(index<=handled||!result?.isFinal)return
   stageName='已收到识别结果'
   handled=index
   const reply=result[0].transcript.replace(/[\s，。！？,.!?]/g,'')
   const match=/^([红蓝绿黄橙紫粉白])色?$/.exec(reply)
   if(!match){mic.textContent='请一次只说一种颜色，再试一次';return}
   mic.textContent='听到「'+match[1]+'」'
   answer(inkNames.indexOf(match[1]))
  }
  r.onerror=e=>{
   if(rec!==r)return
   const reasons={
    'not-allowed':'请检查系统和浏览器是否允许使用麦克风与语音识别',
    'service-not-allowed':'浏览器拒绝使用语音服务，可换用 Safari 或 Chrome',
    'language-not-supported':'当前语音服务不支持普通话识别',
    'audio-capture':'无法采集声音，请检查系统的输入设备',
    'no-speech':'未检测到说话声，请检查输入音量',
    aborted:'浏览器中止了语音识别',
    network:'无法连接语音识别服务，请检查网络或换用其他浏览器'
   }
   report(reasons[e.error]||'语音识别失败',e.error||'unknown')
  }
  r.onend=()=>{if(rec===r)report('浏览器结束了语音会话，未提供错误原因','end')}
  wait=setTimeout(()=>{if(rec===r)report('启动超时，请检查是否有待确认的权限弹窗','timeout')},12000)
  try{r.start()}catch(e){report('无法启动语音识别',e.name)}
 }
 function visibility(){
  if(document.hidden&&(stamp!==null||rec))interrupted('已离开训练页面',true)
 }
 const timer=setInterval(tick,60)
 document.addEventListener('visibilitychange',visibility)
 cleanup=()=>{
  closed=true;clearInterval(timer);disconnect()
  document.removeEventListener('visibilitychange',visibility)
 }
 if(voice)listen();else clickMode()
}
// Only the active digit may advance the sequence, even after cancellation or a timeout.
function digitReader(){
 let token=0,timer
 function stop(){
  token++
  clearTimeout(timer)
  window.speechSynthesis?.cancel()
 }
 function read(text,done){
  stop()
  const audio=window.speechSynthesis
  if(!audio||!window.SpeechSynthesisUtterance)return done('浏览器不支持语音播报，请换用 Chrome。')
  let index=0
  function speak(){
   const id=++token
   function fail(){
    if(id!==token)return
    stop()
    done('播报中断，请检查设备的中文语音后重试。')
   }
   try{
    const u=new SpeechSynthesisUtterance(text[index])
    u.lang='zh-CN'
    u.rate=.95
    u.onend=()=>{
     if(id!==token)return
     token++
     clearTimeout(timer)
     if(++index===text.length)return done()
     timer=setTimeout(speak,350)
    }
    u.onerror=fail
    timer=setTimeout(fail,6000)
    audio.speak(u)
   }catch{fail()}
  }
  speak()
 }
 cleanup=stop
 return read
}
function auditorySetup(){
 const panel=trainingPanel('听觉倒序记忆')
 const read=digitReader()
 panel.insertAdjacentHTML('beforeend',`
  <p class="gridRule">听完一串数字，从最后一位倒着输入。</p>
  <div class="earDemo">
   <div>听到<b>3 8 1 6</b></div><span aria-hidden="true">→</span><div>输入<b>6 1 8 3</b></div>
  </div>
  <p class="earRules">每局 12 题，从 4 位开始，最高 7 位。<br>连对两题升一级，连错两题降一级。<br>可以重听，重听后答对不计入连对。</p>
  <div class="soundCheck" role="status">请打开声音，试听示例数字。</div>`)
 const demo=button('试听 3 8 1 6',()=>{
  stopGuide()
  demo.disabled=true
  $('.soundCheck').textContent='正在播放示例…'
  read('3816',error=>{
   demo.disabled=false
   $('.soundCheck').textContent=error||'没听清？调高音量后可以再次试听。'
   demo.textContent=error?'重试试听':'再次试听'
  })
 },'soft',panel)
 button('开始训练',()=>{cleanup();auditory()},'primary',panel)
}
function auditoryResult(record,previous){
 const panel=trainingPanel('听觉训练完成')
 const {score,first,highest,lengths}=record.metrics
 const longest=lengths.findLastIndex(b=>b.first>0)
 const replays=lengths.reduce((n,b)=>n+b.replays,0)
 panel.insertAdjacentHTML('beforeend',`
  <p class="gridRule">倒序记忆 · 本局答对</p>
  <div class="timeScore">${score}<small> / 12 题</small></div>
  <div class="accuracy">首次听对 ${first} 题 · 重听过 ${replays} 题</div>
  <div class="gridStats"><div>首次听取正确率<strong>${Math.round(100*first/12)}%</strong></div><div>最高挑战<strong>${highest} 位</strong></div></div>
  <small>首次听对的最长数字串 · ${longest<0?'暂无':longest+4+' 位'}</small>
  <details><summary>查看各位数成绩${previous?'与上局对比':''}</summary></details>`)
 panel.querySelector('details').append(comparison(record,previous))
 resultActions(panel,auditory,'查看规则')
}
function auditory(){
 screen(`
  <div class="earProgress"><span id="seq"></span><span id="level"></span></div>
  <div class="earTrack" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
  <div class="earWave">${icon(3)}</div>
  <h2 id="earPrompt"></h2>
  <div id="digits" aria-label="输入的数字"></div>
  <p id="audioMsg" role="status"></p>
  <div class="earKeys"></div>
  <div class="earActions"></div>`)
 play.className='ear searching'
 const read=digitReader(),stop=cleanup
 const keys=$('.earKeys'),actions=$('.earActions'),slots=$('#digits')
 let q=0,len=4,streak=0,score=0,first=0,highest=4
 let answer,typed,repeated,state
 const trials=[],lengths=sequence(4).map(()=>({total:0,correct:0,first:0,replays:0}))
 const replay=button('重听',()=>say(true),'earAux',keys)
 for(const n of '1234567890')button(n,()=>input(n),'earKey',keys)
 const erase=button('退格',()=>input('Backspace'),'earAux',keys)
 const retry=button('重试播放',()=>say(false),'soft',actions)
 const more=button('下一题',nextQ,'primary',actions)
 function paint(){
  for(const [i,cell] of Array.from(slots.children).entries()){
   cell.textContent=typed[i]||''
   cell.className=state==='input'&&i===typed.length?'cursor':state==='graded'&&typed[i]!==answer[i]?'miss':''
  }
  erase.disabled=state!=='input'||!typed
 }
 function phase(value,title,msg){
  state=value
  $('#earPrompt').textContent=title
  $('#audioMsg').textContent=msg
  $('.earWave').classList.toggle('speaking',value==='playing'&&!data.less)
  retry.hidden=value!=='failed'
  more.hidden=value!=='graded'
  for(const b of keys.children)b.disabled=value!=='input'
  paint()
 }
 function say(again){
  typed=''
  phase('playing','请听数字','听完后，再倒序输入')
  read([...answer].reverse().join(''),error=>{
   if(error)return phase('failed','未能完成播放',error)
   repeated ||= again
   phase('input','请倒序输入',repeated?'已重听，本题答对仍计分':'点击下方数字或使用键盘')
  })
 }
 function nextQ(){
  if(q===12)return finish('答对 '+score+'/12　首次正确 '+Math.round(100*first/12)+'%　最高 '+highest+' 位','倒序 12 题',{score,first,highest,lengths,trials})
  q++;highest=Math.max(highest,len);repeated=false
  $('#seq').textContent='第 '+q+' / 12 题'
  $('#level').textContent=len+' 位数字'
  $('.earTrack').children[q-1].className='active'
  slots.innerHTML='<span></span>'.repeat(len)
  answer=shuffled(sequence(10)).slice(0,len).join('')
  say(false)
 }
 function input(n){
  if(state!=='input')return
  typed=n==='Backspace'?typed.slice(0,-1):typed+n
  if(typed.length<len)return paint()
  const correct=typed===answer,bucket=lengths[len-4]
  trials.push({length:len,repeated,correct})
  bucket.total++
  if(repeated)bucket.replays++
  if(correct){
   score++;bucket.correct++
   if(!repeated){first++;bucket.first++}
   streak=repeated?0:Math.max(streak,0)+1
  }else streak=Math.min(0,streak)-1
  const old=len
  if(Math.abs(streak)===2){len=Math.min(7,Math.max(4,len+Math.sign(streak)));streak=0}
  $('.earTrack').children[q-1].className=correct?'hit':'miss'
  more.textContent=q===12?'查看成绩':old!==len?'下一题 · '+len+' 位':'下一题'
  phase('graded',correct?'回答正确':'再看一遍',correct?(repeated?'重听后答对':'一次听对'):'正确倒序　'+[...answer].join(' '))
  more.focus({preventScroll:true})
 }
 function key(e){
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
  if(/^\d$/.test(e.key)||e.key==='Backspace'){e.preventDefault();input(e.key)}
 }
 addEventListener('keydown',key)
 cleanup=()=>{stop();removeEventListener('keydown',key)}
 nextQ()
}
function visualSetup(){
 const panel=trainingPanel('视觉干扰训练')
 panel.insertAdjacentHTML('beforeend',`
  <p class="gridRule">两种任务混排，各 10 题，每题 5 分。</p>
  <div class="visionExamples">
   <div><strong>数字排序</strong><span>忽略字体大小，按数字从大到小点击</span>
    <div class="numberExample"><b>3</b><b>8</b><b>1</b><b>6</b></div>
    <small>依次点 8 → 6 → 3 → 1</small></div>
   <div><strong>动作判断</strong><span>忽略词义，选择文字的实际动作</span>
    <div class="moveExample"><b>变大</b></div>
    <small>文字正在缩小，选「变小」</small></div>
  </div>`)
 if(data.less){
  $('.moveExample').innerHTML='<b>变大</b> → <small>变大</small>'
  $('.moveExample+small').textContent='选「变小」 · 正式题目含动态文字'
 }
 button('开始训练',visual,'primary',panel)
}
function visualResult(record,previous){
 const panel=trainingPanel('视觉训练完成')
 const {correct,times}=record.metrics
 const total=correct[0]+correct[1]
 panel.insertAdjacentHTML('beforeend',`
  <p class="gridRule">数字排序与动作判断</p>
  <div class="timeScore">${total*5}<small> / 100 分</small></div>
  <div class="accuracy">答对 ${total} / 20 题</div>
  <div class="gridStats">${['数字排序','动作判断'].map((label,i)=>`
   <div>${label}<strong>${correct[i]*10}%</strong>平均 ${(times[i]/10000).toFixed(2)} 秒 / 题</div>`).join('')}</div>`)
 if(previous)panel.append(comparison(record,previous))
 resultActions(panel,visual,'查看规则')
}
function visual(){
 let order
 do{order=shuffled(sequence(20).map(i=>i%2)).join('')}while(/000|111/.test(order))
 const correct=[0,0],times=[0,0],trials=[],words=['变大','变小','旋转','静止']
 let q=0,started,elapsed,graded,advanceTimer
 function visibility(){
  if(graded)return
  if(document.hidden){
   if(started!=null)elapsed+=performance.now()-started
   started=null
  }else if(started==null)started=performance.now()
 }
 document.addEventListener('visibilitychange',visibility)
 cleanup=()=>{
  clearTimeout(advanceTimer)
  document.removeEventListener('visibilitychange',visibility)
 }
 function load(){
  if(q===20)return finish('得分 '+5*(correct[0]+correct[1])+'　排序 '+correct[0]+'/10　动作 '+correct[1]+'/10','交替 20 题',{correct,times,trials})
  const type=Number(order[q])
  screen(`
   <div class="visionHead"><span>第 ${q+1} / 20 题</span><b>${type?'动作判断':'数字排序'}</b></div>
   <progress aria-label="题目进度" max="20" value="${q+1}"></progress>
   <div class="visionRule" role="status"><h2>${type?'文字在做什么动作？':'按数值从大到小点击'}</h2>
    <p>${type?'看动作，忽略词义':'看数字，忽略字体大小'}</p></div>
   <div class="visionField"></div>
   <div class="visionChoices"></div>
   <div class="visionFeedback" role="status"></div>`)
  play.className='vision searching'
  const field=$('.visionField'),choices=$('.visionChoices')
  let solution
  function end(ok){
   if(graded)return
   graded=true
   const ms=Math.round(elapsed+(started==null?0:performance.now()-started))
   times[type]+=ms
   trials.push({type,ok,ms})
   if(ok)correct[type]++
   q++
   play.querySelectorAll('button:not(#back)').forEach(b=>b.disabled=true)
   field.classList.add('answered')
   $('.visionFeedback').textContent=ok?'回答正确　+5 分':(type?'实际动作　':'正确顺序　')+solution
   advanceTimer=setTimeout(load,ok?500:1400)
  }
  if(type){
   const [action,word]=shuffled(sequence(4))
   solution=words[action]
   field.innerHTML='<div class="motion act'+action+'">'+words[word]+'</div>'
   words.forEach((w,i)=>{
    const b=button(w,()=>{
     choices.children[action].classList.add('right')
     if(i!==action)b.classList.add('wrong')
     end(i===action)
    },'pick',choices)
   })
  }else{
   const vals=shuffled(sequence(9)).slice(0,4).map(i=>i+1)
   const sizes=shuffled([6,10,14,18]),offsets=shuffled([-21,12,26,-9])
   const sorted=[...vals].sort((a,b)=>b-a)
   solution=sorted.join(' → ')
   field.classList.add('digits')
   choices.classList.add('sorted')
   choices.innerHTML='<span></span>'.repeat(4)
   let count=0
   vals.forEach((v,i)=>{
    const b=button(v,()=>{
     b.disabled=true
     const match=v===sorted[count]
     b.classList.add(match?'right':'wrong')
     const slot=choices.children[count++]
     slot.textContent=v
     if(!match){slot.classList.add('wrong');end(false)}
     else if(count===4)end(true)
    },'digit',field)
    b.style.fontSize='max(20px,min('+sizes[i]+'vw,'+sizes[i]*7+'px,'+sizes[i]*.76+'svh))'
    b.style.top=offsets[i]+'%'
   })
  }
  elapsed=0;graded=false;started=document.hidden?null:performance.now()
 }
 load()
}
const levels=['简单','中等','困难','专家']
const units=[...sequence(9).map(i=>sequence(9).map(j=>9*i+j)),...sequence(9).map(i=>sequence(9).map(j=>9*j+i)),...sequence(9).map(i=>sequence(9).map(j=>27*Math.floor(i/3)+3*(i%3)+9*Math.floor(j/3)+j%3))]
const peers=sequence(81).map(i=>[...new Set(units.filter(u=>u.includes(i)).flat())])
// Every placement must follow from the clues. No guesses are accepted.
function solveLogic(givens){
 const cells=givens.slice()
 const masks=cells.map((v,i)=>v?0:peers[i].reduce((bits,p)=>bits&~(1<<cells[p]),1022))
 const steps=[0,0,0,0]
 function place(i,n,kind){
  cells[i]=n;masks[i]=0;steps[kind]++
  for(const p of peers[i])masks[p]&=~(1<<n)
 }
 solving:while(cells.includes(0)){
  for(let i=0;i<81;i++){
   const m=masks[i]
   if(!cells[i]&&!m)return null
   if(m&&!(m&(m-1))){place(i,Math.log2(m),0);continue solving}
  }
  for(const u of units)for(let n=1;n<=9;n++){
   const f=u.filter(i=>masks[i]&(1<<n))
   if(f.length===1){place(f[0],n,1);continue solving}
  }
  // Locked candidates along an intersection of two units.
  for(const u of units)for(let n=1;n<=9;n++){
   const bit=1<<n,f=u.filter(i=>masks[i]&bit)
   if(f.length<2||f.length>3)continue
   for(const v of units){
    if(v===u||!f.every(i=>v.includes(i)))continue
    const targets=v.filter(i=>!u.includes(i)&&(masks[i]&bit))
    if(targets.length){
     targets.forEach(i=>masks[i]&=~bit);steps[2]++;continue solving
    }
   }
  }
  // Two cells with the same pair reserve both digits within the unit.
  for(const u of units)for(const i of u){
   const m=masks[i],rest=m&(m-1)
   if(!rest||(rest&(rest-1))||u.filter(j=>masks[j]===m).length!==2)continue
   const targets=u.filter(j=>masks[j]!==m&&(masks[j]&m))
   if(targets.length){
    targets.forEach(j=>masks[j]&=~m);steps[3]++;continue solving
   }
  }
  return null
 }
 if(units.some(u=>new Set(u.map(i=>cells[i])).size!==9))return null
 const [direct,hidden,locked,pairs]=steps
 // Skip the gap between the gentler boards and the existing expert tier.
 let level=-1
 if(pairs||locked>2||hidden>12)level=3
 else if(!locked&&hidden===1&&direct===38)level=2
 else if(!locked&&!hidden)level=direct===36?1:direct===34?0:-1
 return {sol:cells,steps,level}
}
// Verified seed puzzles, randomized by digit, row, column and transposition.
const patterns=[
 [
  "123456780056080123789100050234007091567801234000200060040078000070002300902045670",
  "120456789050009120080003056204567091567890034800030500340608010070900040002305678",
  "120450080056700023789003406034567091567800004001230567340008910078002345000000608",
  "003456789406089023780023456204500000560000204891230507045070010000912040012005608",
  "003006089456000100789023406234060801500090004091234507340600910078910045002045670",
  "023006709056709023789000450000000000500891004801204567345008912678912005012040608",
  "023006080456789100009100056234500890567801030891030007300008002070002340912340678",
  "003450780456080023000023456230507090067890230891004567345000902008012340010005070",
  "000006709406789023009120400030567891067001204000200507300078912678912045900305070",
  "000456780456009100700120406234067890567891000091230507340600910070012045000340008"
 ],
 [
  "000006789406089020789120056204067001500890030801030500045078902070912005902305600",
  "123450700006000023789120000204067891507091200800030567340008000670002040912305078",
  "120056089056789000780103450000567000067890204800034060340608012600012040912005600",
  "100406089406080003780003056030507090500001204090204567345670012070900005002345678",
  "123056000000709123009123056030567891500001004091204000340678910070010305910300600",
  "003406000006080023709100050230067891567801200090034507040670002608910005912305608",
  "000056780400089123789100050034000090060001204891234067040608910670910300900305078",
  "020406780450700023780000450204567000000891204090230507345070012608912000910045008",
  "103406000050009023780003056204007801507090230890234000005670912678012300010005678",
  "100400780050789120080120456000007091507090004800230567345000910600902305912005670"
 ],
 [
  "103450780456700003000123400200060001060801230001234000005600900608912340010305608",
  "020450089406709000080023450234507000067000034091230067005000910670902040902345000",
  "120056700006000123700123006000007890560001030091000567005678010678000345012000678",
  "020450789006780003709020050234507000500801204000004567000070912670912340002045000",
  "003050700000709020789123000234507001500090200000234007345000002678010305900345678",
  "020456709406789000700103406004060090000891234800030007040608012078002040910045600",
  "123450080006009020780103000234500891000890200801204567300008902078910300902040000",
  "100406089456700020009020456004007890067090234001230000300678910678012000000040608",
  "023050789050789003789000406034560800500000034800004567345078000600002300900340608",
  "123050780000700100089020056034000890507891200891200067305070000078900005912305070"
 ],
 [
  "000456000050700000700023406000007091060890234800204000340070910670002000000000008",
  "020406000400780000009100000000500001060890030800034060305078012670910300012000000",
  "000000000400700123789000000004507000560800000091000060005070902078902000912005670",
  "120056000000780003000000400234000800007090004891000067305600010000012340902000070",
  "003450080450009120080000000004500801067000030090000500300600002070012000012345008",
  "000056009406009000009123050204500091060001200000000507005670910000010000900340008"
 ]
]
function newPuzzle(level){
 const perm=()=>shuffled([0,1,2]).flatMap(i=>shuffled([0,1,2]).map(j=>i*3+j))
 const masks=patterns[level]
 for(let attempt=0;attempt<=24;attempt++){
  const seed=masks[Math.floor(Math.random()*masks.length)]
  const digits=attempt===24?sequence(9).map(i=>i+1):shuffled(sequence(9).map(i=>i+1))
  const rows=perm(),cols=perm(),flip=Math.random()<.5
  const givens=sequence(81).map(i=>{
   const r=rows[Math.floor(i/9)],c=cols[i%9]
   const j=attempt===24?i:flip?9*c+r:9*r+c
   return digits[Number(seed[j])-1]||0
  })
  const solved=solveLogic(givens)
  if(!solved||solved.level!==level)continue
  return {sol:solved.sol,givens,level,puzzleId:level+'-'+masks.indexOf(seed),version:level===1||level===2?3:2,steps:solved.steps,cells:givens.slice(),notes:sequence(81).map(()=>[]),ms:0}
 }
 throw Error('无法生成该难度的题目')
}
function sudokuSetup(){
 const panel=trainingPanel('数独')
 panel.insertAdjacentHTML('beforeend','<p class="gridRule">每行、每列、每宫都要填入 1–9，各一次。</p>')
 const board=data.board
 if(board){
  const filled=board.cells.filter((v,i)=>v&&!board.givens[i]).length
  const count=board.givens.filter(v=>!v).length
  button('继续上次的数独',()=>sudoku(board),'primary',panel)
  panel.insertAdjacentHTML('beforeend',`<small>${levels[board.level]} · 已填 ${filled} / ${count} 格</small>`)
 }
 panel.insertAdjacentHTML('beforeend','<div class="puzzleLevels" role="group" aria-label="新题难度"></div>')
 const descriptions=['直接排除','逐格排除','寻找唯一位置','组合推理']
 levels.forEach((name,i)=>{
  const b=button(name,()=>{
   data.difficulty=i;save()
   for(const other of panel.querySelectorAll('.choice'))other.setAttribute('aria-pressed',other===b)
  },'choice',$('.puzzleLevels'))
  b.insertAdjacentHTML('beforeend','<small>'+descriptions[i]+'</small>')
  b.setAttribute('aria-pressed',i===data.difficulty)
 })
 button(board?'另开新题':'开始训练',()=>{
  if(board&&!confirm('另开新题会替换上次的棋盘和笔记，继续吗？'))return
  sudoku(newPuzzle(data.difficulty))
 },board?'soft':'primary',panel)
 panel.insertAdjacentHTML('beforeend','<small class="puzzleHint">棋局和笔记会自动保存，离开后可以继续。</small>')
}
function sudokuResult(record,previous){
 const panel=trainingPanel('数独完成')
 const seconds=Math.floor(record.metrics.ms/1000)
 panel.insertAdjacentHTML('beforeend',`<p class="gridRule">${record.mode} · 81 格全部填对</p>
 <div class="timeScore">${Math.floor(seconds/60)}<small> 分 </small>${seconds%60}<small> 秒</small></div>
 <div class="accuracy">本局用时</div>`)
 if(previous)panel.append(comparison(record,previous))
 resultActions(panel,()=>sudoku(newPuzzle(data.difficulty)),'调整难度')
}
function creditPractice(ms,end=new Date()){
 const midnight=new Date(end)
 midnight.setHours(0,0,0,0)
 function credit(date,amount){
  if(amount<=0)return
  if(data.practice?.day!==date){
   data.practiceDays??={}
   if(data.practice?.ms)data.practiceDays[data.practice.day]=data.practice.ms
   data.practice={day:date,ms:data.practiceDays[date]||0}
  }
  data.practice.ms+=amount
 }
 const todayMs=Math.min(ms,end-midnight)
 credit(new Date(midnight-1).toLocaleDateString('sv-SE'),ms-todayMs)
 credit(end.toLocaleDateString('sv-SE'),todayMs)
}
function sudoku(d){
 data.board=d;data.difficulty=d.level;save()
 screen(`<div class="puzzleHead">数独 <span>· ${levels[d.level]}</span></div>
 <div class="sudoku" role="group" aria-label="数独棋盘"></div>`)
 play.className='puzzle searching'
 const bar=$('#play .bar')
 bar.querySelector('span').remove()
 const advance=button('先练下一项 →',()=>{
  const target=next()
  if(target==null||target===2){updateStatus();return}
  cleanup();cleanup=()=>{}
  current=target;setup()
 },'practiceNext',bar)
 function updateStatus(){
  const following=daily&&data.practice?.day===day()&&data.practice.ms>=300000?next():null
  advance.hidden=following==null
  if(following!=null){
   const label='先练下一项 · '+names[following]+'，保留当前棋局'
   advance.title=label
   advance.setAttribute('aria-label',label)
  }
 }
 updateStatus()
 let idx=d.selected??d.givens.indexOf(0),note=!!d.noteMode,stamp=performance.now(),visible=!document.hidden
 function paint(){
  d.selected=idx;d.noteMode=note
  toggle.setAttribute('aria-pressed',note)
  toggle.textContent=note?'笔记已开':'笔记'
  d.cells.forEach((v,i)=>{
   const b=tiles[i]
   b.className='tile'+(d.givens[i]?' given':'')+(idx===i?' chosen':'')
   b.tabIndex=idx===i?0:-1
   b.setAttribute('aria-label','第'+(Math.floor(i/9)+1)+'行第'+(1+i%9)+'格，'+(d.givens[i]?'题目数字 ':'')+(v|| (d.notes[i].length?'笔记 '+d.notes[i].join('、'):'空白')))
   b.innerHTML=v||'<small>'+sequence(9).map(n=>'<span>'+(d.notes[i].includes(n+1)?n+1:'')+'</span>').join('')+'</small>'
  })
 }
 function count(){
  const n=performance.now(),ms=n-stamp;stamp=n
  if(!visible||ms>10000||ms<=0)return
  d.ms+=ms
  creditPractice(ms)
  updateStatus()
 }
 function write(n){
  if(d.givens[idx])return
  if(n&&note){
   if(d.cells[idx])return
   const a=d.notes[idx]
   d.notes[idx]=a.includes(n)?a.filter(v=>v!==n):[...a,n]
  }else{d.cells[idx]=n;d.notes[idx]=[]}
  count()
  if(d.cells.every((v,i)=>v===d.sol[i])){
   data.board=null
   finish(levels[d.level]+'　用时 '+Math.floor(d.ms/60000)+' 分 '+Math.floor(d.ms/1000%60)+' 秒',levels[d.level],{ms:Math.round(d.ms),steps:d.steps,puzzleId:d.puzzleId},d.version??(d.steps?2:1))
   return
  }
  paint();save()
 }
 const tiles=sequence(81).map(i=>button('',()=>{idx=i;paint()},'tile',$('.sudoku')))
 const r=row();r.classList.add('pad')
 for(let i=1;i<=9;i++)button(i,()=>write(i),'pick',r)
 const tools=row();tools.classList.add('puzzleTools')
 const toggle=button('笔记',()=>{note=!note;paint();save()},'pick',tools)
 button('清除',()=>write(0),'pick',tools)
 button('重新开始',()=>{
  count()
  if(confirm('清空填写内容和笔记，重新开始本题？')){
   d.cells=d.givens.slice();d.notes=d.cells.map(()=>[]);d.ms=0
   idx=d.givens.indexOf(0);note=false;paint();save()
  }
  stamp=performance.now()
 },'pick',tools)
 function keypress(e){
  if(e.altKey||e.metaKey||e.ctrlKey)return
  const shift={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}[e.key]
  if(shift){
   e.preventDefault()
   const dest=idx+shift
   if(dest<0||dest>80||Math.abs(shift)===1&&Math.floor(dest/9)!==Math.floor(idx/9))return
   idx=dest;paint();tiles[idx].focus({preventScroll:true})
  }
  if(/^[1-9]$/.test(e.key))write(+e.key)
  if(['Backspace','Delete'].includes(e.key)){e.preventDefault();write(0)}
 }
 function vis(){count();visible=!document.hidden;updateStatus();save()}
 function flush(){count();save()}
 addEventListener('keydown',keypress);document.addEventListener('visibilitychange',vis);addEventListener('pagehide',flush)
 const timer=setInterval(()=>{if(visible)flush()},2000)
 cleanup=()=>{
  clearInterval(timer)
  if(data.board===d)flush()
  removeEventListener('keydown',keypress);document.removeEventListener('visibilitychange',vis);removeEventListener('pagehide',flush)
 }
 paint()
}
