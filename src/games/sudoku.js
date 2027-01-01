'use strict'

function createSudokuGame({
 $,play,button,screen,trainingPanel,resultActions,comparison,finish,
 sequence,shuffled,onCleanup,data,save,day,row,next,isDaily,goToGame,gameName
}){
 const name='数独'
 const guide='请在空格中填入一到九的数字，让每一行、每一列，以及每个九宫格内的数字都不重复。'
 const principle={
  topic:'逻辑推理 · 条件排除',
  question:'一个空格，为什么要看三个地方？',
  example:'假设这一行还缺 2 和 7，而这一列已经有 7，就只剩 2 可以填。再看小九宫格，检查这个答案是否满足全部条件。',
  study:'一项纸笔数独实验用近红外设备记录了解题时前额叶的活动。它描述了解题过程，无法据此判断长期练习能否提高一般推理能力。',
  tip:'试试能否说清每一步排除了什么。比较时间时，选同一难度的不同题目。',
  sources:[['数独解题过程中的前额叶活动','https://pmc.ncbi.nlm.nih.gov/articles/PMC7718610/']]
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
   goToGame(target)
  },'practiceNext',bar)
  function updateStatus(){
   const following=isDaily()&&data.practice?.day===day()&&data.practice.ms>=300000?next():null
   advance.hidden=following==null
   if(following!=null){
    const label='先练下一项 · '+gameName(following)+'，保留当前棋局'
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
  onCleanup(()=>{
   clearInterval(timer)
   if(data.board===d)flush()
   removeEventListener('keydown',keypress);document.removeEventListener('visibilitychange',vis);removeEventListener('pagehide',flush)
  })
  paint()
 }

 return {name,css:'puzzle',guide,guideClip:'assets/voice/zh-CN/sudoku.mp3',principle,setup:sudokuSetup,start:sudoku,result:sudokuResult,patterns,solveLogic,newPuzzle,creditPractice}
}
