'use strict'

function createStroopGame({
 $,play,button,screen,trainingPanel,resultActions,comparison,finish,
 sequence,shuffled,onCleanup
}){
 const name='Stroop 训练'
 const guide='请说出文字显示的颜色，忽略文字本身的意思。比如，你看到一个蓝色的红字，就应该回答蓝色。'
 const principle={
  topic:'颜色判断 · 抑制干扰',
  question:'看到蓝色的“红”，为什么容易答错？',
  example:'你可能还没来得及判断颜色，就已经在心里读出了“红”。这时要按住先读字的冲动，把注意力放到文字的颜色上。',
  study:'三项实验发现，年轻组和年长组练习后，在色词任务中受到的干扰都减小了。脑序只呈现冲突题，单凭分数无法分离读字干扰和操作熟练度。',
  tip:'分别看点击和语音成绩。答得更多时，正确率有没有保持住？',
  sources:[['练习对色词干扰的影响','https://pubmed.ncbi.nlm.nih.gov/8151280/'],['色词冲突与注意选择综述','https://pubmed.ncbi.nlm.nih.gov/34389901/']]
 }

 const inkColors=['#ff5252','#479aff','#3add85','#fff342','#ff9b38','#b681ff','#ff91ce','#fff']
 const inkNames=[...'红蓝绿黄橙紫粉白']

 function speechEngine(){return window.SpeechRecognition||window.webkitSpeechRecognition}

 function stroopSetup(){
  const panel=trainingPanel(name)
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
  onCleanup(()=>{
   closed=true;clearInterval(timer);disconnect()
   document.removeEventListener('visibilitychange',visibility)
  })
  if(voice)listen();else clickMode()
 }

 return {name,css:'inkGame',guide,guideClip:'assets/voice/zh-CN/stroop.mp3',principle,setup:stroopSetup,start:stroop,result:stroopResult,inkNames,inkColors}
}
