'use strict'
const names=['舒尔特方格','Stroop 训练','数独','听觉训练','视觉训练']
const goals=['专注力','记忆力','反应速度','逻辑推理','抑制控制']
const rules=['在 5×5 方格中依次点击数字，点过的数字不会消失。','只回答字体颜色，忽略文字含义。限时 60 秒。','让每行、每列、每个九宫格都含有 1 至 9。','听完一串数字，再从最后一位倒着输入。共 12 题。','忽略字号按数值降序点击，或忽略词义判断实际动作。共 20 题。']
const play=$('#play'),modal=$('#modal')
const key='mindflow.moon.1'
const day=()=>new Date().toLocaleDateString('sv-SE')
let data={targets:[0,1,2],history:[],less:matchMedia('(prefers-reduced-motion: reduce)').matches,board:null,rainbow:false,reverse:false,difficulty:0}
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
 modal.innerHTML='<button class="close" aria-label="关闭">×</button><h2>'+title+'</h2>'+body
 modal.querySelector('.close').onclick=()=>modal.close()
 modal.showModal()
}
function plan(){
 const t=data.targets
 if(!t.length)return [[0,1,3],[2,4,3],[0,3,4]][Math.floor(Date.now()/86400000)%3]
 const a=[]
 if(t.includes(3))a.push(2)
 if(t.includes(1))a.push(3)
 if(t.includes(0)&&!t.includes(3))a.unshift(0)
 if(t.includes(4)||t.includes(2))a.push(t.includes(4)?4:1)
 if(t.join()==='0,1,2')return [0,1,3]
 return [...new Set([...a,...(t.includes(4)?[1]:[]),0,1,3])].slice(0,3)
}
function done(i){return data.history.some(x=>x.day===day()&&x.i===i)||i===2&&data.practice?.day===day()&&data.practice.ms>=300000}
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
 $('#brief').textContent=n?'已完成 '+n+' / '+p.length+' 项'+(n<p.length?'　·　下一项 '+names[next()]:'　✦'):'3 项训练 · 约 '+(p.includes(2)?9:5)+' 分钟'
 $('#start strong').textContent=n===0?'开始训练':n<p.length?'继续训练':'今日已完成'
 links.forEach((b,i)=>{let d=done(i);b.classList.toggle('done',d);b.querySelector('i').textContent=d?'✦':'0'+(i+1)})
}
refresh()
setInterval(()=>{if(!home.hidden)refresh()},30000)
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
 let prev=data.targets;data.targets=a
 $('#preview').textContent=plan().map(i=>names[i]).join('　→　');data.targets=prev
 }
 $('#balanced').onclick=()=>{a=[];update()}
 goals.forEach((v,j)=>button(v,()=>{a=a.includes(j)?a.filter(n=>n!==j):[...a,j];update()},'pick',modal.querySelector('.picks')))
 update();button('确认目标',()=>{data.targets=a;save();refresh();modal.close()},'primary',modal)
}
$('#settings').onclick=()=>{
 show('设置','<label><input type="checkbox" '+(data.less?'checked':'')+'> 减少动态效果</label><p>训练记录与数独存档只保存在当前浏览器。清除站点数据会移除记录。</p>')
 modal.querySelector('input').onchange=e=>{data.less=e.target.checked;stage.less(data.less);save()}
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
  const rows={'答对':m.score+'/12','首次答对':m.first+'/12'}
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

function drawRadar(weeks,select){
 const plot=$('#axes')
 const point=(i,n)=>{
  const angle=i*2*Math.PI/5
  return [200+14*n*Math.sin(angle),156-14*n*Math.cos(angle)]
 }
 const polygon=values=>values.map((n,i)=>point(i,n).join(',')).join(' ')
 const grid=sequence(7).map(j=>'<polygon points="'+polygon(goals.map(()=>j+1))+'"/>').join('')
 const spokes=goals.map((_,i)=>'<path d="M200 156L'+point(i,7).join(' ')+'"/>').join('')
 const shapes=weeks.map(({counts},k)=>{
  if(!counts.some(Boolean))return ''
  const color=k?'#92c9ff':'#ffcf86'
  const outline='<polygon points="'+polygon(counts)+'" fill="'+color+'" fill-opacity=".11" stroke="'+color+'" stroke-width="2.3" stroke-linejoin="round" stroke-dasharray="'+(k?'5 4':'none')+'"/>'
  const dots=counts.map((n,i)=>{
   if(!n)return ''
   const [x,y]=point(i,n)
   return '<circle cx="'+x+'" cy="'+y+'" r="'+(k?6:4)+'" fill="'+(k?'#162844':color)+'" stroke="'+color+'" stroke-width="1.7"/>'
  }).join('')
  return outline+dots
 })
 plot.innerHTML='<svg viewBox="0 0 400 300" aria-hidden="true"><g fill="none" stroke="#9db4d446">'+grid+spokes+'</g>'+shapes.reverse().join('')+'<circle cx="200" cy="156" r="3" fill="#ffdda2"/></svg>'
 const positions=[[50,9],[87,41],[74,89],[26,89],[13,41]]
 goals.forEach((g,i)=>{
  const b=button(g,()=>select(i),'radarLabel',plot)
  b.style.left=positions[i][0]+'%';b.style.top=positions[i][1]+'%'
  const [a,c]=weeks.map(w=>w.counts[i])
  b.insertAdjacentHTML('beforeend','<span><b>'+(a||'—')+'</b> / <em>'+(c||'—')+'</em></span>')
  b.setAttribute('aria-label',g+'，近七天'+(a?a+'天':'无记录')+'，前七天'+(c?c+'天':'无记录'))
 })
 const range=w=>w.dates[0].slice(5).replace('-','.')+'–'+w.dates[6].slice(5).replace('-','.')
 $('#weekLegend').innerHTML=weeks.map((w,k)=>'<span>'+(k?'前 7 天':'近 7 天')+' · '+range(w)+'</span>').join('')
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
  if(item.version!==1)continue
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
function records(){
 const sources=[[0,1,2,4],[3],[0,1,4],[2],[1,4]]
 const practice={...data.practiceDays}
 if(data.practice?.ms)practice[data.practice.day]=data.practice.ms
 const history=data.history.slice()
 const dates=new Set([...Object.keys(practice),...history.map(x=>x.day)])
 const prior=new Map(),latest=new Map()
 for(const item of history){
  if(item.version!==1||!item.metrics)continue
  const id=seriesKey(item)
  prior.set(item,latest.get(id));latest.set(id,item)
 }
 history.reverse()
 const mode=x=>x.i===0?modeLabel(x):x.mode||(x.i===3?'倒序 12 题':x.i===4?'交替 20 题':x.result.split('　')[0])
 show('训练雷达图',`<section class="growth">
 <p>练习 ${dates.size} 天　·　完成 ${history.length} 局</p>
 <details><summary>今日训练 · ${plan().filter(done).length}/${plan().length}</summary>${plan().map(i=>'<p>'+(done(i)?'✦　':'◇　')+names[i]+'</p>').join('')}</details>
 <section class="radar">
 <h3>五维训练频率</h3>
 <div id="weekLegend"></div>
 <div id="axes"></div>
 <small>每圈代表 1 天 · 同日只计一次 · “—” 表示暂无记录</small>
 <p id="origin" aria-live="polite"></p><div id="weekDetails"></div>
 </section>
 <div class="month"><button aria-label="上个月">‹</button><strong></strong><button aria-label="下个月">›</button></div>
 <div id="calendar"></div>
 <p id="dateInfo"></p>
 <div class="filters"><select aria-label="训练项目"></select><select aria-label="训练模式"></select><button>重置</button></div>
 <p id="summary"></p><div id="entries"></div></section>`)
 const weeks=trainingWeeks(history,sources,practice)
 function selectAxis(i){
  axis=axis===i?-1:i;game.value='';date='';axes();calendar();modes()
  $('#origin').scrollIntoView({block:'nearest'})
 }
 drawRadar(weeks,selectAxis)
 $('.radar').after(activityChart(weeks[0],selectAxis))
 const [game,kind]=modal.querySelectorAll('select')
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
  modal.querySelectorAll('.radarLabel').forEach((b,i)=>b.setAttribute('aria-pressed',axis===i))
  weekDetails(weeks,axis,history.filter(matches),d=>{
   date=d;month=new Date(d+'T12:00:00');month.setDate(1)
   game.value='';calendar();modes()
   $('#dateInfo').scrollIntoView({block:'center'})
  })
  for(const op of game.options)op.disabled=op.value!==''&&axis>=0&&!sources[axis].includes(+op.value)
  $('#origin').textContent=axis<0?(dates.size?'点选维度，查看练习日期与同模式成绩。':'正在建立你的能力画像 · 点选维度查看关联训练'):goals[axis]+' · '+sources[axis].map(i=>names[i]).join('、')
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
$('#records').onclick=records
let current=0,daily=false,cleanup=()=>{},won=false
function enter(i,fromPlan){
 current=i;daily=fromPlan
 stage.enter(()=>{play.hidden=false;setup()})
}
function exit(){
 cleanup();cleanup=()=>{};play.hidden=true;play.replaceChildren();refresh();stage.back(won);won=false;scrollTo(0,0)
}
function screen(markup=''){
 play.className=''
 play.innerHTML='<div class="bar"><button id="back">← 返回首页</button><span>'+names[current]+'</span></div>'+markup
 $('#back').onclick=exit;scrollTo(0,0)
}
function setup(){
 cleanup();cleanup=()=>{}
 if(current===0)return gridSetup()
 if(current===1)return stroopSetup()
 screen('<div class="crest">'+icon(current)+'</div><h2>'+names[current]+'</h2><p>'+rules[current]+'</p>')
 if(current===2){
 if(data.board)button('继续上次的数独',()=>sudoku(data.board),'primary')
 play.insertAdjacentHTML('beforeend','<p class="note">练习满 5 分钟或解出一局即可完成今日任务。</p>')
 let r=row()
 levels.forEach((v,j)=>button(v,()=>{
 if(data.board&&!confirm('新开一局会替换未完成的棋盘，确定继续？'))return
 data.difficulty=j;sudoku(newPuzzle(j))
 },'pick',r))
 return
 }
 button('开始训练',()=>[schulte,stroop,sudoku,auditory,visual][current](),'primary')
}
function finish(result,mode,metrics){
 const before=next()
 cleanup();cleanup=()=>{}
 const record={day:day(),i:current,result,mode,metrics,version:1,id:crypto.randomUUID?.()??String(Date.now())+'-'+data.history.length}
 const previous=data.history.findLast(x=>x.metrics&&seriesKey(x)===seriesKey(record))
 data.history.push(record)
 if(before!=null&&next()==null)won=true
 save()
 if(current===0)return gridResult(record,previous)
 if(current===1)return stroopResult(record,previous)
 screen('<div class="crest">'+icon(current)+'</div><h2>训练完成</h2><p>'+result+'</p>')
 play.append(comparison(record,previous))
 if(daily&&next()!=null)button('下一项 · '+names[next()],()=>{current=next();setup()},'primary')
 button('再来一局',setup);button('返回观星台',exit)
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
 play.className=(current===0?'schulte':'inkGame')+' lounge'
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
 let warning
 cleanup=()=>clearTimeout(warning)
 const colors=['#ffc476','#94e1fa','#ff9eb3','#b8eb94','#d3b3ff','#fff29f']
 const palette=shuffled(vals.map((_,j)=>colors[j%colors.length]))
 for(const [index,v] of vals.entries()){
  const b=button(v+1,()=>{
   const good=v+1===target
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
    const ms=Math.round(performance.now()-start)
    finish(mode+'　'+(ms/1000).toFixed(2)+' 秒　错误 '+errors+' 次',mode,{ms,errors})
   }
  },'square',board)
  if(data.rainbow)b.style.color=palette[index]
 }
 const start=performance.now()
}
const inkColors=['#ff5252','#479aff','#3add85','#fff342','#ff9b38','#b681ff','#ff91ce','#fff']
const inkNames=[...'红蓝绿黄橙紫粉白']
function speechEngine(){return window.SpeechRecognition||window.webkitSpeechRecognition}
function stroopSetup(){
 const panel=trainingPanel(names[1])
 panel.insertAdjacentHTML('beforeend',`
  <p class="gridRule">色词干扰 · 8 种颜色 · 60 秒</p>
  <div class="inkExample"><strong style="color:${inkColors[1]}">红</strong><span>→</span><div>正确回答<b>蓝</b></div></div>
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
function auditory(){
 screen('<p id="seq"></p><div id="digits"></div><p id="audioMsg"></p>')
 let q=0,len=4,streak=0,score=0,first=0,repeated,answer,ready=false,token=0,timer,highest=4
 const lengths=sequence(4).map(()=>({total:0,correct:0,first:0,replays:0}))
 let audio=window.speechSynthesis
 const replay=button('重听',()=>{if(replay.textContent==='重听')repeated=true;replay.textContent='重听';say()}),more=button('下一题',nextQ,'primary')
 function say(){
 let id=++token;ready=false;replay.disabled=true;$('#digits').textContent='· · ·';$('#audioMsg').textContent='请听数字…'
 let j=0
 function fail(){
 if(token!==id)return;token++;clearTimeout(timer);$('#audioMsg').textContent='无法播放，请检查设备中文语音后重试。';replay.disabled=false;replay.textContent='重试'
 }
 if(!audio)return fail()
 audio.cancel()
 function one(){
 if(token!==id)return
 if(j===len){ready=true;replay.disabled=false;$('#digits').textContent='';$('#audioMsg').textContent='请倒序输入';return}
 let u=new SpeechSynthesisUtterance(answer[len-1-j++]);u.lang='zh-CN';u.rate=.95
 u.onend=()=>{if(token===id){clearTimeout(timer);timer=setTimeout(one,350)}};u.onerror=fail;timer=setTimeout(fail,6000);audio.speak(u)
 }
 one()
 }
 function nextQ(){
 if(q===12)return finish('答对 '+score+'/12　首次正确 '+Math.round(100*first/12)+'%　最高 '+highest+' 位','倒序 12 题',{score,first,highest,lengths})
 q++;highest=Math.max(highest,len);repeated=false;more.hidden=true;replay.textContent='重听';$('#seq').textContent='第 '+q+' / 12 题　·　'+len+' 位'
 answer=shuffled(sequence(10)).slice(0,len).join('');say()
 }
 function input(n){
 if(!ready)return
 let el=$('#digits')
 if(n==='⌫'){el.textContent=el.textContent.slice(0,-1);return}
 el.textContent+=n
 if(el.textContent.length<len)return
 ready=false;replay.disabled=true
 const correct=el.textContent===answer
 const bucket=lengths[len-4]
 bucket.total++
 if(repeated)bucket.replays++
 if(correct)bucket.correct++
 if(correct&&!repeated)bucket.first++
 $('#audioMsg').textContent=correct?'回答正确':'正确顺序为 '+answer
 if(correct){score++;if(!repeated)first++;streak=repeated?0:Math.max(streak,0)+1}
 else streak=Math.min(0,streak)-1
 if(Math.abs(streak)===2){len=Math.min(7,Math.max(4,len+Math.sign(streak)));streak=0}
 more.textContent=q===12?'查看成绩':'下一题';more.hidden=false
 }
 const r=row();for(let i of [...'1234567890','⌫'])button(i,()=>input(i),'pick',r)
 const key=e=>{if(/^\d$/.test(e.key))input(e.key);if(e.key==='Backspace')input('⌫')}
 addEventListener('keydown',key);cleanup=()=>{token++;audio?.cancel();clearTimeout(timer);removeEventListener('keydown',key)};nextQ()
}
function visual(){
 let order
 do{order=shuffled(sequence(20).map(i=>i%2)).join('')}while(/000|111/.test(order))
 let q=0,s=[0,0]
 const times=[0,0]
 let started,elapsed=0
 function visibility(){
  if(document.hidden){if(started!=null)elapsed+=performance.now()-started;started=null}
  else started=performance.now()
 }
 document.addEventListener('visibilitychange',visibility)
 cleanup=()=>document.removeEventListener('visibilitychange',visibility)
 function load(){
 if(q===20)return finish('得分 '+5*(s[0]+s[1])+'　排序 '+s[0]+'/10　动作 '+s[1]+'/10','交替 20 题',{correct:s,times})
 let type=+order[q]
 screen('<p>第 '+(q+1)+' / 20 题</p><h2>'+(type?'忽略词义，判断实际动作':'忽略字号，按数值从大到小点击')+'</h2>')
 elapsed=0;started=document.hidden?null:performance.now()
 const end=ok=>{
 times[type]+=Math.round(elapsed+(started==null?0:performance.now()-started))
 if(ok)s[type]++
 q++;play.querySelectorAll('button:not(#back)').forEach(b=>b.disabled=true)
 play.insertAdjacentHTML('beforeend','<p>'+(ok?'正确':'正确答案　'+solution)+'</p>')
 button(q===20?'查看成绩':'下一题',load,'primary')
 }
 let solution
 if(type){
 let words=['变大','变小','旋转','静止'],[a,b]=shuffled(sequence(4));solution=words[a]
 play.insertAdjacentHTML('beforeend','<div class="motion act'+a+'">'+words[b]+'</div>')
 let r=row();words.forEach((w,i)=>button(w,()=>end(i===a),'pick',r))
 }else{
 let vals=shuffled(sequence(9)).slice(0,4).map(i=>i+1),sizes=shuffled([5,8,13,17]),offset=shuffled([-23,12,33,-8])
 const sorted=[...vals].sort((a,b)=>b-a);solution=sorted.join(' → ')
 const r=row();r.classList.add('digits')
 vals.forEach((v,i)=>{const b=button(v,()=>{b.disabled=true;if(v!==sorted.shift())end(false);else if(!sorted.length)end(true)},'digit',r);b.style.fontSize='min('+sizes[i]+'vw,'+sizes[i]*9+'px)';b.style.top=offset[i]+'px'})
 }
 }
 load()
}
const levels=['简单','中等','困难','专家']
const units=[...sequence(9).map(i=>sequence(9).map(j=>9*i+j)),...sequence(9).map(i=>sequence(9).map(j=>9*j+i)),...sequence(9).map(i=>sequence(9).map(j=>27*Math.floor(i/3)+3*(i%3)+9*Math.floor(j/3)+j%3))]
const peers=sequence(81).map(i=>[...new Set(units.filter(u=>u.includes(i)).flat())])
function rate(board){
 const a=board.slice(),nums=sequence(9).map(i=>i+1)
 let hidden=0
 while(a.includes(0)){
 let changed=false
 let candidates=a.map((v,i)=>v?[]:nums.filter(n=>!peers[i].some(p=>a[p]===n)))
 for(let i=0;i<81;i++)if(candidates[i].length===1){a[i]=candidates[i][0];changed=true}
 if(changed)continue
 scan:for(const u of units)for(const n of nums){
 let f=u.filter(i=>candidates[i].includes(n))
 if(f.length===1){a[f[0]]=n;changed=true;hidden++;break scan}
 }
 if(!changed)return Infinity
 }
 return hidden
}
function newPuzzle(level){
 // Each accepted removal must still be solvable using only forced moves.
 const perm=()=>shuffled([0,1,2]).flatMap(i=>shuffled([0,1,2]).map(j=>i*3+j))
 let best,rank=-1
 for(let attempt=0;attempt<(level<2?1:5);attempt++){
 const digits=shuffled(sequence(9).map(i=>i+1)),cols=perm()
 let sol=perm().flatMap(r=>cols.map(c=>digits[(r*3+Math.floor(r/3)+c)%9]))
 let givens=sol.slice(),left=[32,41,48,54][level],rating=0
 for(let i of shuffled(sequence(81))){
 givens[i]=0;let h=rate(givens)
 if(h>[0,3,12,81][level])givens[i]=sol[i]
 else{left--;rating=h;if(!left)break}
 }
 if(rating-left*2>rank||!best){best={sol,givens,level,cells:givens.slice(),notes:givens.map(()=>[]),ms:0};rank=rating-left*2}
 }
 return best
}
function sudoku(d){
 data.board=d;save()
 screen('<p>'+levels[d.level]+'</p><div class="sudoku"></div>')
 let idx=d.givens.indexOf(0),note=false,stamp=performance.now()
 function paint(){
 d.cells.forEach((v,i)=>{
 let b=tiles[i];b.className='tile'+(d.givens[i]?' given':'')+(idx===i?' chosen':'')
 b.innerHTML=v||'<small>'+sequence(9).map(n=>'<span>'+(d.notes[i].includes(n+1)?n+1:'')+'</span>').join('')+'</small>'
 })
 }
 function count(){
 let n=performance.now(),ms=n-stamp;stamp=n
 if(document.hidden||ms>10000)return
 if(data.practice?.day!==day()){
  data.practiceDays??={}
  if(data.practice?.ms)data.practiceDays[data.practice.day]=data.practice.ms
  data.practice={day:day(),ms:data.practiceDays[day()]||0}
 }
 d.ms+=ms;data.practice.ms+=ms
 }
 function write(n){
 if(d.givens[idx])return
 if(n&&note){if(d.cells[idx])return
 let a=d.notes[idx];d.notes[idx]=a.includes(n)?a.filter(v=>v!==n):[...a,n]
 }else{d.cells[idx]=n;d.notes[idx]=[]}
 paint();save()
 if(d.cells.every((v,i)=>v===d.sol[i])){
 count();data.board=null;finish(levels[d.level]+'　用时 '+Math.floor(d.ms/60000)+' 分 '+Math.floor(d.ms/1000%60)+' 秒',levels[d.level],{ms:Math.round(d.ms)})
 }
 }
 const tiles=sequence(81).map(i=>{let b=button('',()=>{idx=i;paint()},'tile',$('.sudoku'));b.setAttribute('aria-label','第'+(Math.floor(i/9)+1)+'行第'+(1+i%9)+'格');return b})
 let r=row();r.classList.add('pad')
 for(let i=1;i<=9;i++)button(i,()=>write(i),'pick',r)
 let tools=row(),toggle=button('笔记',()=>{note=!note;toggle.setAttribute('aria-pressed',note)},'pick',tools)
 button('清除',()=>write(0),'pick',tools)
 button('重新开始',()=>{if(confirm('清空填写内容和笔记，重新开始本题？')){d.cells=d.givens.slice();d.notes=d.cells.map(()=>[]);d.ms=0;stamp=performance.now();paint();save()}},'pick',tools)
 function keypress(e){
 const shift={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}[e.key]
 if(shift){e.preventDefault();idx=Math.min(80,Math.max(0,idx+shift));paint()}
 if(/^[1-9]$/.test(e.key))write(+e.key)
 if(['Backspace','Delete'].includes(e.key))write(0)
 }
 function vis(){stamp=performance.now();save()}
 addEventListener('keydown',keypress);document.addEventListener('visibilitychange',vis)
 let timer=setInterval(()=>{count();save()},2000)
 cleanup=()=>{clearInterval(timer);count();save();removeEventListener('keydown',keypress);document.removeEventListener('visibilitychange',vis)}
 paint()
}
