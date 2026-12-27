// Descriptive comparisons only. The chart never estimates cognitive ability.
const indicators=[
 {game:0,label:'舒尔特 · 零失误率',guard:'完成用时'},
 {game:3,label:'倒序 · 首次正确率'},
 {game:4,label:'动作判断 · 答对用时',guard:'正确率',time:true},
 {game:2,label:'数独 · 完成用时',time:true},
 {game:1,label:'Stroop · 正确率',guard:'每分钟答题量'}
]
function median(values){
 const a=[...values].sort((x,y)=>x-y)
 return (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2
}
function localDay(offset){
 const d=new Date()
 d.setDate(d.getDate()+offset)
 return d.toLocaleDateString('sv-SE')
}
function displayMetric(value,time){
 if(!time)return +(value*100).toFixed(1)+'%'
 if(value<60000)return (value/1000).toFixed(2)+' 秒'
 return Math.floor(value/60000)+' 分 '+Math.floor(value%60000/1000)+' 秒'
}
// Group by mode before taking daily summaries. Multiple rounds on one day
// contribute to that day's result, never extra days in either window.
function growthSeries(history,axis){
 const spec=indicators[axis],groups=new Map(),today=day(),cutoff=localDay(-29)
 function add(x,span){
  const id=seriesKey(x)+'/'+span
  if(!groups.has(id))groups.set(id,{label:modeLabel(x)+(span?' · '+span+' 位':'')+' · v'+x.version,days:new Map()})
  const {days}=groups.get(id)
  if(!days.has(x.day))days.set(x.day,[])
  days.get(x.day).push(x.metrics)
 }
 for(const x of history){
  const m=x.metrics
  if(x.i!==spec.game||!m||!x.mode||!x.day||x.day>today||!(x.version===1||x.i===2&&[2,3].includes(x.version)))continue
  if(axis===1){
   m.lengths?.forEach((b,j)=>{if(b.total>0&&Number.isFinite(b.first))add(x,j+4)})
   continue
  }
  if(axis===0&&(!(m.ms>0)||!Number.isFinite(m.errors)))continue
  if(axis===2&&!m.trials?.some(t=>t.type===1))continue
  if(axis===3&&(!(m.ms>0)||!m.puzzleId))continue
  if(axis===4&&(!['语音','点击'].includes(x.mode)||!(m.score+m.errors>0)))continue
  add(x,0)
 }
 return Array.from(groups,([id,{label,days}])=>{
  const span=Number(id.split('/').at(-1))
  const daily=[]
  for(const date of [...days.keys()].sort()){
   const rows=days.get(date),n=rows.length
   const sum=fn=>rows.reduce((a,m)=>a+fn(m),0)
   let value,guard,count=n,success
   if(axis===0){
    success=rows.filter(m=>!m.errors).length
    value=success/n;guard=median(rows.map(m=>m.ms))
   }else if(axis===1){
    count=sum(m=>m.lengths[span-4].total)
    success=sum(m=>m.lengths[span-4].first)
    value=success/count
   }else if(axis===2){
    const trials=rows.flatMap(m=>m.trials.filter(t=>t.type===1))
    const hits=trials.filter(t=>t.ok)
    count=trials.length;success=hits.length
    value=success?median(hits.map(t=>t.ms)):null;guard=success/count
   }else if(axis===3){
    value=median(rows.map(m=>m.ms))
   }else{
    count=sum(m=>m.score+m.errors);success=sum(m=>m.score)
    value=success/count;guard=count/n
   }
   daily.push({date,value,guard,n,count,success,rows})
  }
  const early=daily.slice(0,3),recent=daily.slice(3).filter(d=>d.date>=cutoff).slice(-3)
  const entry={label,early,recent,days:daily.length,last:daily.at(-1)?.date||'',span,volume:daily.reduce((n,d)=>n+d.count,0)}
  if(recent.length<3)return entry
  if(early.concat(recent).some(d=>d.value===null)){
   entry.caution='缺少正确用时'
   return entry
  }
  const typical=(rows,k)=>median(rows.map(d=>d[k]))
  const from=typical(early,'value'),to=typical(recent,'value')
  entry.pair=[from,to].map(v=>displayMetric(v,spec.time))
  const direction=entry.pair[0]===entry.pair[1]?0:Math.sign(to-from)*(spec.time?-1:1)
  if(spec.guard){
   const a=typical(early,'guard'),b=typical(recent,'guard')
   entry.guard=[a,b].map(v=>axis===4?+v.toFixed(1)+' 题':displayMetric(v,axis===0))
   const other=Math.sign(b-a)*(axis===0?-1:1)
   if(direction*other<0||(!direction&&other<0))entry.caution='两项需合看'
  }
  if(axis===3){
   const ids=early.concat(recent).flatMap(d=>d.rows.map(m=>m.puzzleId))
   if(new Set(ids).size<ids.length)entry.caution='题源有重复'
  }
  if(!entry.caution)entry.direction=direction
  return entry
 }).sort((a,b)=>Number(!!b.pair)-Number(!!a.pair)||b.days-a.days||b.last.localeCompare(a.last)||b.volume-a.volume||a.span-b.span)
}
function growthStatus(item){
 if(item?.caution)return item.caution
 if(!item?.pair)return '待积累'
 return ['低于起点','持平','高于起点'][item.direction+1]
}
function drawRadar(items,select){
 const plot=$('#axes')
 const point=(i,n)=>[200+n*Math.sin(i*2*Math.PI/5),156-n*Math.cos(i*2*Math.PI/5)]
 const polygon=values=>values.map((n,i)=>point(i,n).join(',')).join(' ')
 const complete=items.every(x=>x?.early.length===3)
 $('#weekLegend').hidden=!items.some(x=>x?.early.length===3)
 const baseline=complete?'':items.map((x,i)=>{
  if(x?.early.length!==3)return ''
  const [cx,cy]=point(i,66)
  return '<circle cx="'+cx+'" cy="'+cy+'" r="4" fill="#91cafa"/>'
 }).join('')
 const rings=[35,66,97].map(n=>'<polygon points="'+polygon(goals.map(()=>n))+'" '+(n===66&&complete?'stroke="#91cafa" stroke-width="2" stroke-dasharray="5 4"':'')+'/>').join('')
 const spokes=goals.map((_,i)=>'<path d="M200 156L'+point(i,97).join(' ')+'"/>').join('')
 const radii=items.map(r=>r?.direction==null?null:66+31*r.direction)
 const outline=radii.includes(null)?'':'<polygon points="'+polygon(radii)+'" fill="#ffcf861f" stroke="#ffcf86" stroke-width="2"/>'
 const dots=radii.map((n,i)=>{
  if(n==null)return ''
  const [x,y]=point(i,n)
  return '<circle cx="'+x+'" cy="'+y+'" r="5" fill="#ffd18b" stroke="#483326" stroke-width="1.5"/>'
 }).join('')
 plot.innerHTML='<svg viewBox="0 0 400 300" aria-hidden="true"><g fill="none" stroke="#9db4d446">'+rings+spokes+'</g>'+baseline+outline+dots+'</svg>'
 const positions=[[50,9],[87,41],[74,89],[26,89],[13,41]]
 goals.forEach((g,i)=>{
  const b=button(g,()=>select(i),'radarLabel',plot)
  b.style.left=positions[i][0]+'%';b.style.top=positions[i][1]+'%'
  b.insertAdjacentHTML('beforeend','<span>'+growthStatus(items[i])+'</span>')
 })
}
function growthView(history,select){
 const choices=goals.map((_,i)=>growthSeries(history,i))
 const items=choices.map(a=>a[0])
 function render(){
  drawRadar(items,select)
  const list=$('#growthList')
  list.replaceChildren()
  items.forEach((item,i)=>{
   const b=button('',()=>select(i),'growthRow',list)
   const title=document.createElement('span')
   title.textContent=indicators[i].label+(item?.span?' · '+item.span+' 位':'')
   const value=document.createElement('strong')
   value.textContent=item?.pair?item.pair.join(' → '):item?.caution?item.caution:item?.days?'起点 '+item.early.length+'/3 天 · 近期 '+item.recent.length+'/3 天':'暂无可比记录'
   b.append(title,value)
  })
 }
 render()
 return function focus(axis){
  for(const selector of ['.radarLabel','.growthRow'])modal.querySelectorAll(selector).forEach((b,i)=>b.setAttribute('aria-pressed',axis===i))
  const panel=$('#growthDetail')
  panel.replaceChildren()
  if(axis<0)return
  const spec=indicators[axis],item=items[axis]
  const line=text=>{const p=document.createElement('p');p.textContent=text;panel.append(p)}
  line(goals[axis]+' · '+spec.label)
  if(!item){
   line(['完成同一模式的方格练习。','完成倒序练习，按数字位数分别比较。','需要新版动作题的逐题用时，旧成绩仍保留。','需要新版数独的题源记录，旧成绩仍保留。','语音与点击分别比较，混合局只进历史。'][axis])
   return
  }
  const menu=document.createElement('select')
  menu.setAttribute('aria-label','比较条件')
  choices[axis].forEach((x,i)=>menu.add(new Option(x.label,i,false,x===item)))
  menu.disabled=menu.options.length===1
  menu.onchange=()=>{items[axis]=choices[axis][+menu.value];render();focus(axis);panel.querySelector('select').focus()}
  panel.append(menu)
  if(item.pair)line(item.pair.join(' → ')+' · '+growthStatus(item))
  if(item.guard)line(spec.guard+'　'+item.guard.join(' → '))
  if(item.caution&&!item.pair)line('有练习日未答对动作题，无法计算当天正确题用时，暂不比较。')
  if(item.caution&&item.pair)line(axis===3?'同一基础题可能反复出现，本次只展示用时。':'速度与准确性需要一起看，本次不画趋势点。')
  if(!item.pair&&!item.caution)line('还需 '+(6-item.early.length-item.recent.length)+' 个可比练习日。近期只取最近 30 天内的记录。')
  for(const [label,rows] of [['起点',item.early],['近期',item.recent]]){
   if(!rows.length)continue
   const group=document.createElement('div')
   group.className='daySample'
   group.textContent=label
   for(const d of rows){
    const cell=document.createElement('span')
    cell.textContent=d.date.slice(5)+' · '+(d.success==null?d.n+' 局':d.success+'/'+d.count+(axis===0?' 局':' 题'))
    if(spec.time&&d.value!=null)cell.textContent+=' · '+displayMetric(d.value,true)
    cell.title=d.date+' · '+(d.value==null?'缺少正确用时':displayMetric(d.value,spec.time))
    group.append(cell)
   }
   panel.append(group)
  }
 }
}

// Ephemeral examples, never passed to finish(), save() or the daily plan.
function growthExamples(){
 const history=[]
 ;[-21,-18,-15,-6,-3,0].forEach((offset,j)=>{
  const recent=j>=3
  function add(i,mode,metrics,result,version=1){
   history.push({day:localDay(offset),i,mode,metrics,result,version})
  }
  for(let k=0;k<3;k++){
   const errors=k===2&&!recent?1:0,ms=(recent?34:39)*1000+k*500
   add(0,'5×5 正序单色',{ms,errors},ms/1000+' 秒 · 错误 '+errors+' 次')
  }
  const score=recent?19:17
  add(1,'点击',{score,errors:20-score,ms:60000},'点击 · 答对 '+score+' 题')
  const ms=[612,624,633,634,624,601][j]*1000
  add(2,'简单',{ms,puzzleId:'example-'+j},'简单 · '+displayMetric(ms,true),2)
  const first=recent?5:4
  const lengths=[2,2,8,0].map((total,i)=>({total,first:i===2?first:total,correct:i===2?first:total,replays:0}))
  add(3,'倒序 12 题',{lengths,score:first+4,first:first+4,highest:6},'倒序 · 答对 '+(first+4)+'/12')
  const time=recent?1050:1280
  const trials=sequence(20).map(i=>({type:i%2,ms:i%2?time:2450,ok:i>1}))
  add(4,'交替 20 题',{correct:[9,9],times:[24500,time*10],trials},'得分 90 · 排序 9/10 · 动作 9/10')
 })
 return history
}
