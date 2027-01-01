'use strict'

function createSchulteGame({
 $,play,button,screen,trainingPanel,resultActions,comparison,finish,
 sequence,shuffled,onCleanup,data,save,clickTone,modeLabel
}){
 const name='舒尔特方格'
 const guide='请按照数字顺序，依次点击方格中的数字。保持专注，尽量又快又准确地完成挑战。'
 const principle={
  topic:'视觉搜索 · 持续注意',
  question:'为什么点过的数字还留着？',
  example:'正序时，找到 7 后要记住下一个目标是 8。刚点过的 7 还在原位，你得从 25 个数字里把 8 挑出来。这样即使快找完了，你仍需要从其他数字中辨认目标。',
  study:'研究者记录了儿童和成人做舒尔特表时的脑电活动。任务涉及视觉搜索和记住目标，研究没有检验长期练习能否改善日常专注力。',
  tip:'同一顺序、同一配色下，留意零失误时能否更快找完。',
  sources:[['儿童与成人完成舒尔特表时的脑电研究','https://pubmed.ncbi.nlm.nih.gov/34577225/']]
 }

 const gridSize=5
 const gridLevels=['经典单色','彩色挑战']
 // Preserve the original key for comparisons with existing 5×5 sessions.
 function gridLabel(text){
  return text.replace(/^5×5 (正序|倒序)(单色|多色)/,(_,order,color)=>
   '5×5 · '+gridLevels[Number(color==='多色')]+' · '+order)
 }

 function gridMode(){
  return '5×5 '+(data.reverse?'倒序':'正序')+(data.rainbow?'多色':'单色')
 }

 function gridHistory(mode){
  return data.history.filter(x=>x.i===0&&x.version===1&&x.mode===mode&&x.metrics)
 }

 function gridSetup(){
  const panel=trainingPanel(name)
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

 function gridClick(correct){
  if(data.gridSound)clickTone(correct?'correct':'mistake')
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
  onCleanup(()=>{clearTimeout(warning);document.removeEventListener('visibilitychange',visibility)})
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

 return {name,css:'schulte',guide,guideClip:'assets/voice/zh-CN/schulte.mp3',principle,setup:gridSetup,start:schulte,result:gridResult,gridLabel,gridClick}
}
