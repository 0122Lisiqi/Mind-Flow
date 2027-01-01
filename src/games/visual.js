'use strict'

function createVisualGame({
 $,play,button,screen,trainingPanel,resultActions,comparison,finish,
 sequence,shuffled,onCleanup,data
}){
 const name='视觉训练'
 const guide='遇到数字时，忽略字体大小，按照数字从大到小点击。遇到文字时，忽略词义，判断文字实际做出的动作。'
 const principle={
  topic:'筛选信息 · 切换规则',
  question:'为什么有时看数字，有时看动作？',
  example:'即使 8 写得比 3 小，也要先点 8。下一题如果“变大”两个字正在缩小，就得放下上一题的规则，跟着实际动作选“变小”。',
  study:'数字比较实验发现，字体大小会干扰数值判断。任务切换研究也发现，换规则后往往需要更多反应时间。这些研究没有直接测试脑序的两种混合玩法。',
  tip:'把数字排序和动作判断分开看。排序要连续点四次，不能直接和一次动作选择比速度。',
  sources:[['数字大小与字体大小的干扰实验','https://link.springer.com/article/10.3758/s13421-017-0703-6'],['任务切换研究综述','https://pubmed.ncbi.nlm.nih.gov/12639695/']]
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
  onCleanup(()=>{
   clearTimeout(advanceTimer)
   document.removeEventListener('visibilitychange',visibility)
  })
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

 return {name,css:'vision',guide,guideClip:'assets/voice/zh-CN/visual.mp3',principle,setup:visualSetup,start:visual,result:visualResult}
}
