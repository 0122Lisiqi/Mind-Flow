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
 const {gridClick,start:schulte}=games[0]
 const {inkNames,inkColors,start:stroop}=games[1]
 const {patterns,solveLogic,newPuzzle,creditPractice,start:sudoku}=games[2]
 try{
  check(names.join('|')==='舒尔特方格|Stroop 训练|数独|听觉训练|视觉训练','persisted game order')
  check(games.every(g=>[g.setup,g.start,g.result].every(fn=>typeof fn==='function')),'game interface')
  check(innerWidth===Number(location.hash.slice(1)),'viewport width '+innerWidth)
  check(!data.targets.length&&$('#targets').textContent==='综合训练'&&all('.game').length===5,'new user home')
  const adjust=$('#adjust'),style=getComputedStyle(adjust)
  check(style.borderRadius==='2px'&&style.borderRightStyle==='solid'&&getComputedStyle(adjust,'::after').content!=='none','visible goal button')
  const bounds=adjust.getBoundingClientRect()
  check(bounds.right<=innerWidth&&bounds.bottom<=$('#brief').getBoundingClientRect().top&&adjust.scrollWidth<=adjust.clientWidth,'goal button layout')
  const firstItem=document.createRange()
  firstItem.selectNodeContents($('#brief').lastChild)
  check(Math.abs(firstItem.getBoundingClientRect().left-bounds.left)<1,'balanced goal aligns with first item')
  const coverage=[[0,1,2,4],[3],[0,1,4],[2],[1,4]]
  for(let mask=0;mask<32;mask++){
   const targets=sequence(5).filter(i=>mask&(1<<i))
   const games=plan(targets)
   check(games.length>=2&&games.length<=3&&new Set(games).size===games.length,'plan length '+mask)
   check(targets.every(i=>coverage[i].some(g=>games.includes(g))),'goal coverage '+mask)
   check(plan([...targets].reverse()).join()===games.join(),'selection order '+mask)
  }
  check(plan([1,3]).join()==='3,2'&&plan([0,2]).join()==='0,1','focused combinations')
  check(plan([],day()).join()!==plan([],localDay(-1)).join(),'local date rotation')
  $('#adjust').click()
  const options=all('.goal-options .picks .pick')
  options[3].click();options[1].click()
  check($('#preview').textContent===names[3]+'　→　'+names[2],'preview order')
  $('#modal .primary').click()
  check(!$('#dailyInfo').classList.contains('aligned')&&getComputedStyle($('.goal')).display==='flex','custom goals flow naturally')
  data.targets=[];loadProgress()
  check(plan().join()==='3,2'&&$('#brief').textContent.includes('2 项训练'),'remember saved targets')
  data.targets=[];save();refresh()
  creditPractice(2000,new Date(2027,0,1,0,0,0,750))
  check(data.practiceDays['2026-12-31']===1250&&data.practice.day==='2027-01-01'&&data.practice.ms===750,'midnight split')
  delete data.practiceDays;delete data.practice
  const sample=trainingWeeks([
   {i:0,day:'2026-12-28'},{i:0,day:'2026-12-28'},
   {i:0,day:'2026-12-27'},{i:0,day:'2026-12-20'},
   {i:2,day:'2027-01-03'}
  ],[[0,2],[3],[0],[2],[1]],{'2027-01-02':35000},new Date(2027,0,3))
  check(sample[0].counts.join()==='3,0,1,1,0','year boundary, deduplication and partial sudoku')
  check(sample[1].counts.join()==='1,0,1,0,0','prior period')
  records()
  check(all('.radarLabel').length===5&&!$('#axes circle[stroke]'),'empty radar')
  const pristine=JSON.stringify(data),disk=localStorage.getItem(key)
  $('#sampleToggle').click()
  check(all('#axes circle[stroke]').length===5&&$('.sourceBar').textContent.includes('示例数据'),'simulated chart')
  check(modal.scrollWidth<=modal.clientWidth+1,'demo layout')
  for(let i=0;i<5;i++){
   all('.growthRow')[i].click()
   check(all('.daySample').length===2&&all('.daySample span').length===6,'six separate days')
  }
  $('#sampleToggle').click()
  check(!$('.daySample')&&!$('.record')&&JSON.stringify(data)===pristine&&localStorage.getItem(key)===disk,'isolated preview')
  const examples=growthExamples()
  check(growthSeries(examples,1)[0].span===6,'fixed memory span')
  check(growthSeries(examples,3)[0].direction===0,'stable times')
  const noHits=examples.filter(x=>x.i===4).map((x,i)=>i?x:{...x,metrics:{trials:x.metrics.trials.map(t=>({...t,ok:false}))}})
  check(growthSeries(noHits,2)[0].caution==='缺少正确用时','do not drop zero-hit days')
  const slower=examples.filter(x=>x.i===2).map((x,i)=>({...x,metrics:{...x.metrics,ms:i<3?50000:80000}}))
  check(growthSeries(slower,3)[0].direction===-1,'slower times')
  slower[5].metrics.ms=2000
  check(growthSeries(slower,3)[0].direction===-1,'one exceptional result')
  const grids=examples.filter(x=>x.i===0)
  check(growthSeries(grids.slice(0,15),0)[0].direction==null,'incomplete window')
  const conflict=grids.map(x=>({...x,metrics:{...x.metrics,ms:x.day>=localDay(-6)?60000:30000}}))
  check(growthSeries(conflict,0)[0].caution,'speed accuracy tradeoff')
  const duplicates=examples.filter(x=>x.i===2).map(x=>({...x,metrics:{...x.metrics,puzzleId:'same'}}))
  check(growthSeries(duplicates,3)[0].caution,'repeated puzzle')
  const concentrated=grids.map(x=>({...x,day:day()}))
  check(growthSeries(concentrated,0)[0].days===1,'same day repeats')
  check(!growthSeries(grids.map((x,i)=>({...x,mode:i<9?'A':'B'})),0).some(x=>x.pair),'separate modes')
  check(!growthSeries(examples.map(x=>({...x,day:localDay(-50)})),0)[0].pair,'stale data')
  check(!growthSeries(examples.map(x=>({...x,mode:'混合'})),4).length,'mixed mode excluded')
  modal.close()
  let now=100
  performance.now=()=>now
  play.hidden=false
  // Guide state is scoped to each game and must never mark a training run.
  const historySize=data.history.length
  const nativeSpeech=window.SpeechSynthesisUtterance
  let narration
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
   speak(u){narration=u;u.onstart()},
   cancel(){if(narration)narration.stopped=true}
  }})
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  data.autoGuide=false
  setup()
  check(!guideAudio,'guide opt-out')
  data.autoGuide=true
  const readGuide=window.speechSynthesis.speak
  window.speechSynthesis.speak=u=>u.onerror()
  setup()
  check(!guideAudio&&!data.guided[0]&&$('.ruleSpeaker').title==='听玩法','failed playback can retry')
  window.speechSynthesis.speak=readGuide
  for(current=0;current<5;current++){
   setup()
   const b=$('.ruleSpeaker'),rect=b.getBoundingClientRect()
   const tools=$('.bar .helpTools').getBoundingClientRect()
   check(guideAudio&&b.textContent==='停止讲解'&&rect.width>=44&&rect.height>=44,'first guide '+current)
   check(tools.left>=$('#back').getBoundingClientRect().right&&tools.right<=innerWidth&&tools.bottom<=$('.gridPanel').getBoundingClientRect().top,'help layout '+current)
   const playing=narration
   check(playing.text===games[current].guide&&playing.lang==='zh-CN','guide text and language')
   b.click()
   check(!guideAudio&&playing.stopped&&b.title==='听玩法','stop guide')
   b.click()
   playing.onend()
   check(guideAudio&&narration!==playing,'replay protected from stale callbacks')
   narration.onend()
   check(b.textContent==='再听一遍','replay label')
   b.click()
   const beforeHelp=JSON.stringify(data)
   $('.whyButton').click()
   check(modal.open&&!guideAudio&&narration.stopped&&$('.why .tag').textContent===games[current].principle.topic,'open principle and stop speech')
   $('.why summary').click()
   check($('.why details').open&&all('.why a').length>=2&&all('.why a').every(a=>a.protocol==='https:'&&a.target==='_blank'),'research sources')
   check(modal.scrollWidth<=modal.clientWidth+1,'principle fits viewport')
   $('#modal .close').click()
   check(!modal.open&&JSON.stringify(data)===beforeHelp&&b.isConnected,'dismiss without resetting choices')
   setup()
   check(!guideAudio&&JSON.parse(localStorage.getItem(key)).guided[current],'remember guide '+current)
  }
  check(data.history.length===historySize,'guides do not score')
  current=0
  cleanup()
  delete window.speechSynthesis
  window.SpeechSynthesisUtterance=nativeSpeech
  data.history=[{day:day(),i:0,result:'5×5 正序单色　旧成绩'}]
  // Render the two click sounds without playing through the test device.
  const renderTap=async correct=>{
   clickAudio=new OfflineAudioContext(1,7200,48000)
   gridClick(correct)
   const samples=(await clickAudio.startRendering()).getChannelData(0)
   check(Math.max(...samples)>.05&&samples.slice(5400).every(x=>x===0),'short audible click')
   return samples.filter((v,i)=>v>0&&samples[i-1]<=0).length
  }
  check(await renderTap(true)>await renderTap(false),'distinct tap sounds')
  const soundGraph=new OfflineAudioContext(1,7200,48000)
  let taps=0
  clickAudio={state:'running',currentTime:0,destination:soundGraph.destination,
   createGain:()=>soundGraph.createGain(),createOscillator:()=>{taps++;return soundGraph.createOscillator()}}
  const originalEnter=enter
  enter=()=>{}
  $('#start').click()
  all('.game').forEach(b=>b.click())
  enter=originalEnter
  check(taps===6,'daily button and all five game entries')
  $('#adjust').click()
  $('#balanced strong').dispatchEvent(new MouseEvent('click',{bubbles:true}))
  $('.goal-options .picks .pick').click()
  $('#modal .close').click()
  check(taps===10,'nested menu controls play once')
  $('#records').click()
  $('#modal summary').click()
  $('#modal .close').click()
  check(taps===13,'growth navigation')
  $('#settings').click()
  check(taps===14,'settings tap')
  taps=0
  $('#uiSound').parentElement.click()
  $('#modal .close').click()
  $('#settings').click()
  check(!taps&&!JSON.parse(localStorage.getItem(key)).uiSound,'remember menu mute')
  $('#uiSound').parentElement.click()
  check(taps===1,'single preview via label')
  taps=0
  $('#gridSound').click()
  gridClick(true)
  check(!taps&&!JSON.parse(localStorage.getItem(key)).gridSound,'mute and remember')
  $('#gridSound').click()
  check(taps===1,'preview when enabled')
  modal.close()
  for(const color of [false,true,false]){
   taps=0
   data.rainbow=color
   schulte()
   const buttons=all('.square').sort((a,b)=>a.textContent-b.textContent)
   buttons[1].click()
   Object.defineProperty(document,'hidden',{value:true,configurable:true})
   document.dispatchEvent(new Event('visibilitychange'))
   now+=12000
   delete document.hidden
   document.dispatchEvent(new Event('visibilitychange'))
   now+=5000
   buttons.forEach(b=>b.click())
   check(taps===26,'one sound per tap including mistake and final tile')
   check(last().metrics.errors===1&&last().metrics.ms===5000,'grid metrics')
   check(Boolean($('.comparison')?.textContent.includes('上次'))===(data.history.length===4),'grid grouping')
  }
  data.targets=[0,2]
  refresh()
  check($('#brief').textContent.includes('1 / 2')&&next()===1&&$('#start strong').textContent==='继续训练','free practice counts once')
  taps=0
  current=1
  const interval=window.setInterval
  let tick
  window.setInterval=f=>{tick=f}
  setup()
  const lining=el=>getComputedStyle(el).fontVariantNumeric.includes('lining-nums')&&getComputedStyle(el).fontVariantNumeric.includes('tabular-nums')
  check(lining($('.gridRule')),'Stroop rule figures')
  const cue=$('.inkExample strong'),answer=$('.inkExample b')
  const centerY=el=>el.getBoundingClientRect().top+el.getBoundingClientRect().height/2
  check(getComputedStyle(cue).font===getComputedStyle(answer).font&&
   [answer,$('.inkExample span')].every(el=>Math.abs(centerY(el)-centerY(cue))<1),'Stroop example typography and alignment')
  stroop(false)
  $('.answers button').click()
  check(!taps,'no menu audio in Stroop')
  now+=60001;tick()
  window.setInterval=interval
  check(last().mode==='点击'&&last().metrics.score+last().metrics.errors===1,'stroop')
  current=2
  // Count solutions independently from the generator, stopping at the second.
  function solutions(a){
   let index=-1,options
   for(let i=0;i<81;i++)if(!a[i]){
    const allowed=new Set([1,2,3,4,5,6,7,8,9])
    for(let j=0;j<9;j++){
     allowed.delete(a[Math.floor(i/9)*9+j])
     allowed.delete(a[i%9+9*j])
     allowed.delete(a[27*Math.floor(i/27)+3*Math.floor(i%9/3)+9*Math.floor(j/3)+j%3])
    }
    if(!allowed.size)return 0
    if(index<0||allowed.size<options.size){index=i;options=allowed}
   }
   if(index<0)return 1
   let total=0
   for(const value of options){
    a[index]=value;total+=solutions(a);a[index]=0
    if(total>=2)break
   }
   return total
  }
  patterns.forEach((pool,level)=>{
   for(const seed of pool){
    const clues=[...seed].map(Number)
    check(solveLogic(clues)?.level===level&&solutions(clues)===1,'seed level and uniqueness')
   }
   for(let i=0;i<8;i++){
    const puzzle=newPuzzle(level)
    if(level===1||level===2){
     check(puzzle.steps.join()===(level===1?'36,0,0,0':'38,1,0,0'),'gentler difficulty')
     check(puzzle.version===3,'new difficulty grouping')
    }
    check(solveLogic(puzzle.givens)?.level===level&&solutions(puzzle.givens.slice())===1,'generated level and uniqueness')
   }
  })
  data.targets=[3,4];daily=true
  setup()
  check(!play.textContent.includes('分钟'),'no time prompt in sudoku setup')
  all('.puzzleLevels button')[1].click()
  $('.gridPanel .primary').click()
  const first=data.board.givens.indexOf(0)
  $('.puzzleTools button').click()
  $('.pad button').click()
  check(data.board.notes[first][0]===1&&!data.board.cells[first],'pencil')
  const beforeMilestone=$('.sudoku').getBoundingClientRect()
  for(let i=0;i<29;i++){now+=10000;$('.pad button').click()}
  check($('.practiceNext').hidden,'no early shortcut')
  now+=10000;$('.pad button').click()
  check(done(2)&&!data.history.some(x=>x.i===2),'practice only')
  const shortcut=$('.bar .practiceNext')
  check(!shortcut.hidden&&shortcut.getAttribute('aria-label').includes(names[4])&&shortcut.textContent.includes('先练下一项'),'discreet optional shortcut')
  check(!play.textContent.includes('分钟')&&!$('.puzzleHead [role=status]'),'no milestone prompt')
  const afterMilestone=$('.sudoku').getBoundingClientRect()
  check(beforeMilestone.top===afterMilestone.top&&beforeMilestone.width===afterMilestone.width,'milestone keeps board still')
  $('.practiceNext').click()
  check(current===4&&$('.visionExamples')&&data.board.notes[first][0]===1,'continue without losing puzzle')
  current=2;daily=false
  setup();loadProgress();setup()
  $('.gridPanel .primary').click()
  check($('.practiceNext').hidden,'no shortcut during free play')
  check($('.puzzleTools button').getAttribute('aria-pressed')==='true'&&$('.tile.chosen').textContent==='1','resume notes')
  all('.puzzleTools button')[1].click()
  check(!data.board.notes[first].length,'erase notes')
  $('.tile.given').click()
  const given=$('.tile.chosen').textContent
  $('.pad button').click()
  check($('.tile.chosen').textContent===given,'immutable clue')
  cleanup()
  data.board=null;data.practice=null
  const d=newPuzzle(0)
  sudoku(d)
  now+=2150
  const tiles=all('.tile'),pad=all('.pad button')
  d.givens.forEach((v,i)=>{if(!v){tiles[i].click();pad[d.sol[i]-1].click()}})
  check(last().mode==='简单'&&last().metrics.puzzleId===d.puzzleId&&!!d.puzzleId&&last().metrics.ms===2150,'sudoku')
  current=3
  let spoken=[]
  const timeout=window.setTimeout
  window.setTimeout=(f,n)=>n===350?f():0
  Object.defineProperty(window,'speechSynthesis',{value:{cancel(){spoken=[]},speak(u){spoken.push(u.text);u.onend()}}})
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  const synth=window.speechSynthesis,normal=synth.speak
  const press=key=>window.dispatchEvent(new KeyboardEvent('keydown',{key}))
  const typeAnswer=()=>[...spoken].reverse().forEach(press)
  setup()
  const sampleDigits=el=>{
   const s=getComputedStyle(el)
   return [s.fontFamily,s.fontSize,s.fontWeight,s.lineHeight].join('|')
  }
  const sampleFont=sampleDigits($('.earDemo b'))
  const alignedDigits=els=>els.every(el=>lining(el)&&sampleDigits(el)===sampleFont&&el.getBoundingClientRect().top===els[0].getBoundingClientRect().top)
  check(alignedDigits(all('.earDemo b'))&&$('.earDemo').scrollWidth<=$('.earDemo').clientWidth,'aligned hearing examples')
  $('.soundCheck+.soft').click()
  check(spoken.join('')==='3816','preview playback')
  let pending
  synth.speak=u=>{pending=u}
  $('.soundCheck+.soft').click()
  const interrupted=pending
  $('.ruleSpeaker').click()
  interrupted.onend()
  check(guideAudio&&pending.text===games[3].guide&&!$('.soundCheck+.soft').disabled,'guide interrupts preview')
  const oldGuide=pending
  $('.soundCheck+.soft').click()
  oldGuide.onerror()
  check(!guideAudio&&pending.text==='3'&&$('.soundCheck+.soft').disabled,'preview interrupts guide')
  const oldDemo=pending
  $('.whyButton').click()
  oldDemo.onend()
  check(modal.open&&!$('.soundCheck+.soft').disabled&&pending===oldDemo,'reading principle cancels digit demo')
  $('#modal .close').click()
  const random=Math.random
  Math.random=()=>.9999
  $('#play .primary').click()
  Math.random=random
  press('5')
  check(!$('#digits').textContent&&$('.earKey').disabled,'ignore early input')
  const stale=pending
  pending.onerror()
  check(!$('.earActions .soft').hidden,'retry on playback error')
  synth.speak=normal
  $('.earActions .soft').click()
  stale.onend()
  check(spoken.join('')==='3210','same sequence on retry')
  $('.earKey').click()
  press('Backspace')
  press('0')
  check($('#digits').textContent==='0','erase and leading zero')
  for(const n of '123')press(n)
  check($('#earPrompt').textContent==='回答正确'&&$('#audioMsg').textContent==='一次听对','free retry')
  $('#play .primary').click()
  typeAnswer()
  $('#play .primary').click()
  check(spoken.length===5,'level up')
  for(let i=0;i<2;i++){
   for(let j=0;j<5;j++)press('0')
   check($('#digits .miss')&&$('#audioMsg').textContent.includes([...spoken].reverse().join(' ')),'show corrections')
   $('#play .primary').click()
  }
  check(spoken.length===4,'level down')
  synth.speak=u=>{pending=u}
  $('.earAux').click()
  setup()
  pending.onend()
  check($('.soundCheck')&&!$('#digits'),'cancel playback on exit')
  synth.speak=normal
  $('#play .primary').click()
  for(let i=0;i<12;i++){
   check(spoken.length===Math.min(7,4+Math.floor(Math.max(0,i-1)/2)),'adaptive length after replay')
   check($('#digits').scrollWidth<=play.clientWidth&&$('.earActions').getBoundingClientRect().bottom-play.getBoundingClientRect().top<=innerHeight,'answer layout')
   if(i===0)all('#play button').find(b=>b.textContent==='重听').click()
   for(const key of spoken.reverse())window.dispatchEvent(new KeyboardEvent('keydown',{key}))
   $('#play .primary').click()
  }
  check($('.ear details .comparison')&&$('.ear .timeScore').textContent.includes('12'),'hearing result')
  $('#play .primary').click()
  check(spoken.length===4,'restart at four digits')
  cleanup()
  window.setTimeout=timeout
  const hearing=last().metrics
  check(hearing.trials.length===12&&hearing.trials[0].repeated,'auditory trial records')
  check(hearing.first===11&&hearing.score===12&&hearing.lengths[0].replays===1&&hearing.highest===7,'replay and difficulty')
  current=4
  setup()
  check($('.visionExamples')&&$('.numberExample').children.length===4,'visual setup')
  check(alignedDigits(all('.numberExample b')),'matching visual and hearing digits')
  $('#play .primary').click()
  const waitForNext=async(delay)=>{
   const old=$('.visionField')
   check(!$('#play .primary'),'no confirmation')
   await new Promise(resolve=>timeout(resolve,delay-50))
   check(old.isConnected,'feedback stays visible')
   await new Promise(resolve=>timeout(resolve,100))
   check(!old.isConnected,'automatic progression')
  }
  const missed=new Set()
  while(missed.size<2){
   const motion=$('.motion')
   if(motion){
    const options=all('.visionChoices button')
    const actual=options[Number(motion.className.at(-1))]
    options.find(b=>b.textContent===motion.textContent).click()
    check(actual.classList.contains('right')&&$('.visionFeedback').textContent.includes(actual.textContent),'word distractor')
   }else{
    const sorted=all('.digit').sort((a,b)=>b.textContent-a.textContent)
    sorted[0].click()
    check($('.sorted span').textContent===sorted[0].textContent&&!$('.visionFeedback').textContent,'partial sort')
    sorted[2].click()
    check($('.visionFeedback').textContent.includes(sorted.map(b=>b.textContent).join(' → ')),'sort correction')
   }
   check($('.wrong')&&!$('.visionChoices button:enabled,.digit:enabled'),'locked after mistake')
   missed.add(Boolean(motion))
   if(missed.size<2)await waitForNext(1400)
  }
  setup()
  await new Promise(resolve=>timeout(resolve,1500))
  check($('.visionExamples'),'exit cancels pending transition')
  const store=Storage.prototype.setItem
  Storage.prototype.setItem=()=>{throw Error('storage unavailable')}
  $('#play .primary').click()
  let order=''
  for(let i=0;i<20;i++){
   if(i===0){
    Object.defineProperty(document,'hidden',{value:true,configurable:true})
    document.dispatchEvent(new Event('visibilitychange'))
    now+=4000
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
   }
   const motion=$('.motion')
   order+=motion?'1':'0'
   check(!/000|111/.test(order),'no triple')
   if(motion){
    check(motion.textContent!==all('.visionChoices button')[+motion.className.at(-1)].textContent,'word differs from action')
    check((getComputedStyle(motion).animationName==='none')===motion.classList.contains('act3'),'motion active')
   }else{
    check(new Set(all('.digit').map(b=>b.textContent)).size===4&&new Set(all('.digit').map(b=>getComputedStyle(b).fontSize)).size===4,'distinct stimuli')
   }
   check(play.scrollWidth<=innerWidth&&$('.visionFeedback').getBoundingClientRect().bottom-play.getBoundingClientRect().top<=innerHeight,'visual layout')
   now+=motion?900:2000
   if(motion)all('#play .pick')[+motion.className.at(-1)].click()
   else all('.digit').sort((a,b)=>b.textContent-a.textContent).forEach(b=>b.click())
   now+=8000
   await waitForNext(500)
  }
  check(last().metrics.trials.length===20&&last().metrics.trials.every(t=>t.ok),'per-question records')
  check(last().metrics.times.join()==='20000,9000'&&last().metrics.correct.join()==='10,10','visual timing')
  check($('#saveWarning')&&$('.vision .timeScore').textContent.startsWith('100')&&all('.vision .gridStats strong').every(b=>b.textContent==='100%')&&data.history.length===8,'unsaved result')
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
  check(!$('#axes circle[stroke]'),'one day cannot determine growth')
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
  modal.close()
  current=0
  const kept=[{day:day(),i:0,result:'5×5 正序单色　旧成绩'},last()]
  const unsupported=[6,7].map((n,j)=>{
   const size=n+'×'+n
   return {i:0,day:day(),...(j?{mode:size+' 倒序多色'}:{}),result:size+' 测试'}
  })
  localStorage.setItem(key,JSON.stringify({...data,grid:7,history:[...kept,...unsupported]}))
  loadProgress()
  const cleaned=JSON.parse(localStorage.getItem(key))
  check(!('grid' in cleaned)&&JSON.stringify(cleaned.history)===JSON.stringify(kept),'persist only supported records')
  loadProgress()
  check(data.history.length===2,'idempotent cleanup')
  data.history=[]
  const n=5
  for(const color of [false,true])for(const reverse of [false,true]){
   setup()
   const groups=all('.gridOption')
   check(groups.length===2&&all('.choice').length===4,'fixed size')
   for(const [j,index] of [+color,+reverse].entries())groups[j].querySelectorAll('button')[index].click()
   check($('.gridRule').textContent.includes(reverse?'从 '+n*n+' 到 1':'从 1 到 '+n*n),'instructions')
   $('.gridPanel .primary').click()
   const tiles=all('.square').sort((a,b)=>(reverse?-1:1)*(a.textContent-b.textContent))
   check(tiles.length===n*n&&new Set(tiles.map(b=>b.textContent)).size===n*n,'numbers')
   check(Boolean(tiles[0].style.color)===color,'palette')
   check($('.grid').scrollWidth<=$('.grid').clientWidth+1,'grid width')
   now+=13000
   tiles.forEach(b=>b.click())
   check(last().metrics.errors===0&&last().metrics.ms===13000,'clean finish')
   check(!$('.comparison')&&$('.gridStats').textContent.includes('13.00 秒'),'unique mode')
  }
  check(new Set(data.history.map(x=>x.mode)).size===4,'four modes')
  records()
  check(all('.record').length===4&&$('#entries').textContent.includes('经典单色'),'only current modes visible')
  modal.close()
  $('.gridPanel .primary').click()
  const again=all('.square').sort((a,b)=>b.textContent-a.textContent)
  again[1].click()
  check($('.gridFeedback').textContent&&!again[1].disabled,'mistake')
  now+=9000
  again.forEach(b=>b.click())
  check($('.gridStats').textContent.includes('13.00 秒')&&$('.gridStats').textContent.includes('11.00 秒'),'clean best and mean')
  $('.gridPanel .soft').click()
  check(all('.choice[aria-pressed=true]').map(b=>b.textContent).join()==='彩色挑战,倒序','remember settings')
  daily=true
  data.targets=[0,1,2]
  $('.gridPanel .primary').click()
  all('.square').sort((a,b)=>b.textContent-a.textContent).forEach(b=>b.click())
  $('.gridPanel .primary').click()
  check(current===1&&!play.classList.contains('schulte')&&$('#play h2').textContent===names[1],'daily handoff')
  // Verify recognition callbacks with a deterministic engine, without microphone access.
  const sessions=[]
  window.SpeechRecognition=class{
   start(){check(!guideAudio,'guide stopped before microphone');sessions.push(this)}
   abort(){this.aborted=true;this.onend()}
   emit(text,index=0,final=true){
    const results=Array(index+1)
    results[index]=Object.assign([{transcript:text}],{isFinal:final})
    this.onresult({resultIndex:index,results})
   }
  }
  window.setInterval=f=>{tick=f}
  const ink=()=>$('#word').textContent+$('#word').style.color
  const correct=()=>inkNames[inkColors.findIndex(color=>{
   const node=document.createElement('span')
   node.style.color=color
   return node.style.color===$('#word').style.color
  })]
  const count=data.history.length
  setup()
  synth.speak=u=>u.onstart()
  $('.ruleSpeaker').click()
  check(guideAudio,'Stroop guide playing')
  $('.gridPanel .primary').click()
  synth.speak=normal
  now+=5000;tick()
  check($('progress').value===60&&!$('.inkPick'),'mic waiting')
  sessions[0].onerror({error:'not-allowed'})
  check($('#mic').textContent.includes('允许')&&sessions[0].aborted,'permission error')
  $('#inkControls .soft').click()
  const active=sessions[1]
  active.onstart()
  const original=ink()
  active.emit('蓝色 红色')
  active.emit(correct(),1,false)
  check(ink()===original,'ambiguous response and interim ignored')
  active.emit(correct()+'色。',1)
  const q=ink()
  active.emit(correct(),1)
  check(q!==original&&ink()===q,'final result counted once')
  now+=4000;active.onerror({error:'network'})
  now+=20000;tick()
  check($('progress').value===56&&$('#mic').textContent.includes('暂停'),'timer paused')
  $('#inkControls .primary').click()
  active.emit('蓝',2)
  check(ink()===q&&all('.inkPick').length===8,'fallback and stale callback')
  all('.inkPick').find(b=>b.textContent===correct()).click()
  now+=56001
  $('.inkPick').click();tick()
  check(last().mode==='混合'&&last().metrics.score===2&&!last().metrics.errors&&data.history.length===count+1,'mixed result and deadline')
  stroop(true)
  sessions[2].onstart()
  now+=60001;tick()
  check(sessions[2].aborted&&last().mode==='语音'&&last().metrics.score===0,'stop recognition at end')
  stroop(true)
  sessions[3].onstart()
  setup()
  check(sessions[3].aborted&&data.history.length===count+2,'abort without scoring')
  stroop(true)
  sessions[4].onerror({error:'service-not-allowed'})
  check($('#mic').textContent.includes('service-not-allowed'),'recognition service refused')
  $('#inkControls .soft').click()
  sessions[5].onstart()
  sessions[5].onaudiostart()
  sessions[5].onend()
  check($('#mic').textContent.includes('已开始采音 · end'),'unexpected end after audio start')
  cleanup()
  window.setInterval=interval
  parent.postMessage('GROWTH_PASS','*')
 }catch(e){parent.postMessage('GROWTH_FAIL '+e.stack,'*')}
}
const dir=mkdtempSync(join(tmpdir(),'mindflow-'))
try{
 const path=join(dir,'test.html')
 const source=process.argv.includes('--source')
 const html=source
  ?readFileSync('index.html','utf8').replace('<head>',()=>'<head><base href="'+pathToFileURL(process.cwd()+'/').href+'">')
  :readFileSync('dist/脑序-Mind-Flow.html','utf8')
 if(!source&&/<script[^>]+src=|<link rel="stylesheet"|assets\/[^'"]+\.png/.test(html))throw Error('Bundle still contains external files')
 writeFileSync(join(dir,'game.html'),html.replace('</body>',()=>'<script>('+exercise+')()</script></body>'))
 const chrome=process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'chromium')
 for(const width of [390,768,1280,1440]){
  writeFileSync(path,`<body><script>onmessage=e=>document.body.textContent=e.data</script><iframe width="${width}" height="840" src="game.html#${width}"></iframe></body>`)
  const output=execFileSync(chrome,['--headless','--disable-gpu','--no-first-run','--user-data-dir='+join(dir,String(width)),'--window-size='+width+',840','--virtual-time-budget=23000','--dump-dom',pathToFileURL(path).href],{encoding:'utf8',maxBuffer:24000000,timeout:30000})
  if(!output.includes('<body>GROWTH_PASS</body>'))throw Error(output.slice(-480))
  console.log(source?'index':'dist',width,'PASS')
 }
}finally{rmSync(dir,{recursive:true,force:true})}
