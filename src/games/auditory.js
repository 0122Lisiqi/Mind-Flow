'use strict'

function createAuditoryGame({
 $,play,button,screen,trainingPanel,resultActions,comparison,finish,
 sequence,shuffled,onCleanup,data,icon,stopGuide
}){
 const name='听觉训练'
 const guide='仔细听接下来的一串数字，然后倒过来输入。比如听到三、八、一、六，就输入六、一、八、三。'
 const principle={
  topic:'听觉记忆 · 顺序重组',
  question:'为什么要倒着输入？',
  example:'听到 3、8、1、6，要先保留这四个数字，再从末尾开始取出，输入 6、1、8、3。记住数字和排对顺序，两步都要做。',
  study:'一项 80 人的研究比较了听数字和看数字后倒序回忆的表现，结果会随呈现方式变化。这里练的是听后倒序，不能用它概括全部记忆能力。',
  tip:'把相同位数的题放在一起，看看第一次听完就答对的比例。重听可以帮你练习。',
  sources:[['听觉与视觉数字顺背、倒背实验','https://pubmed.ncbi.nlm.nih.gov/8823876/'],['工作记忆练习与策略学习','https://pmc.ncbi.nlm.nih.gov/articles/PMC6591133/']]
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
  return {read,stop}
 }

 function auditorySetup(){
  const panel=trainingPanel('听觉倒序记忆')
  const {read,stop}=digitReader()
  onCleanup(stop)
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
  button('开始训练',()=>{stop();auditory()},'primary',panel)
  return function stopDemo(){
   if(!demo.disabled)return
   stop()
   demo.disabled=false
   demo.textContent='试听 3 8 1 6'
   $('.soundCheck').textContent='请打开声音，试听示例数字。'
  }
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
  const {read,stop}=digitReader()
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
  onCleanup(()=>{stop();removeEventListener('keydown',key)})
  nextQ()
 }

 return {name,css:'ear',guide,principle,setup:auditorySetup,start:auditory,result:auditoryResult}
}
