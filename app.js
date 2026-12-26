'use strict'
const names=['舒尔特方格','Stroop 训练','数独','听觉训练','视觉训练']
const goals=['专注力','记忆力','反应速度','逻辑推理','抑制控制']
const rules=['依次点击数字，点过的数字不会消失。','只回答字体颜色，忽略文字含义。限时 60 秒。','让每行、每列、每个九宫格都含有 1 至 9。','听完一串数字，再从最后一位倒着输入。共 12 题。','忽略字号按数值降序点击，或忽略词义判断实际动作。共 20 题。']
const play=$('#play'),modal=$('#modal')
const key='mindflow.moon.1'
const day=()=>new Date().toLocaleDateString('sv-SE')
let data={targets:[0,1,2],history:[],less:matchMedia('(prefers-reduced-motion: reduce)').matches,board:null,grid:5,rainbow:false,reverse:false,difficulty:0}
try{Object.assign(data,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
let hide
function notify(msg){$('#notice').textContent=msg;clearTimeout(hide);hide=setTimeout(()=>$('#notice').textContent='',3500)}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{notify('浏览器无法保存记录，请检查本地存储权限。')}}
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
function records(){
 const sources=[[0,1,2,4],[3],[0,1,4],[2],[1,4]]
 const practice={...data.practiceDays}
 if(data.practice?.ms)practice[data.practice.day]=data.practice.ms
 const history=data.history.slice().reverse()
 const dates=new Set([...Object.keys(practice),...history.map(x=>x.day)])
 const mode=x=>x.i===3?'倒序 12 题':x.i===4?'交替 20 题':x.result.split('　')[0]
 show('个人成长',`<section class="growth">
 <p>练习 ${dates.size} 天　·　完成 ${history.length} 局</p>
 <details><summary>今日训练 · ${plan().filter(done).length}/${plan().length}</summary>${plan().map(i=>'<p>'+(done(i)?'✦　':'◇　')+names[i]+'</p>').join('')}</details>
 <div id="axes" style="margin-top:12px"></div><p id="origin"></p>
 <div class="month"><button aria-label="上个月">‹</button><strong></strong><button aria-label="下个月">›</button></div>
 <div id="calendar"></div>
 <p id="dateInfo"></p>
 <div class="filters"><select aria-label="训练项目"></select><select aria-label="训练模式"></select><button>重置</button></div>
 <p id="summary"></p><div id="entries"></div></section>`)
 const [game,kind]=modal.querySelectorAll('select')
 game.add(new Option('全部项目',''))
 names.forEach((name,i)=>game.add(new Option(name,i)))
 let axis=-1,date='',month=new Date()
 month.setDate(1)
 function matches(x){return axis<0||sources[axis].includes(x.i)}
 function render(){
  const filtered=history.filter(x=>matches(x)&&(!date||x.day===date)&&(!game.value||x.i===+game.value)&&(!kind.value||mode(x)===kind.value))
  $('#summary').textContent=filtered.length?'符合条件的记录 · '+filtered.length+' 局':history.length?'没有符合条件的完整对局':'完成第一局后，这里会显示你的成绩。'
  const box=$('#entries')
  box.replaceChildren()
  let offset=0
  function more(){
   for(const x of filtered.slice(offset,offset+20)){
    const p=document.createElement('p')
    p.className='record'
    p.textContent=x.day+'　'+names[x.i]+'\n'+x.result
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
  $('#axes').replaceChildren()
  goals.forEach((g,i)=>{
   const active=history.some(x=>sources[i].includes(x.i))||([0,3].includes(i)&&Object.keys(practice).length)
   const b=button((active?'✦ ':'◇ ')+g,()=>{axis=axis===i?-1:i;game.value='';axes();modes()},active?'lit':'', $('#axes'))
   b.setAttribute('aria-pressed',axis===i)
  })
  for(const op of game.options)op.disabled=op.value!==''&&axis>=0&&!sources[axis].includes(+op.value)
  $('#origin').textContent=axis<0?(dates.size?'亮起的星代表练过的维度，点选可查看来源。':'正在建立你的能力画像 · 点选维度查看关联训练'):goals[axis]+' · '+sources[axis].map(i=>names[i]).join('、')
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
 play.innerHTML='<div class="bar"><button id="back">← 返回首页</button><span>'+names[current]+'</span></div>'+markup
 $('#back').onclick=exit;scrollTo(0,0)
}
function setup(){
 cleanup();cleanup=()=>{}
 screen('<div class="crest">'+icon(current)+'</div><h2>'+names[current]+'</h2><p>'+rules[current]+'</p>')
 if(current===0){
 const select=(prop,values,labels)=>{
 let r=row();values.forEach((v,j)=>{
 let b=button(labels[j],()=>{data[prop]=v;save();setup()},'pick',r);b.setAttribute('aria-pressed',data[prop]===v)
 })
 }
 select('grid',[5,6,7],['5 × 5','6 × 6','7 × 7']);select('rainbow',[false,true],['单色','多色']);select('reverse',[false,true],['正序','倒序'])
 }
 if(current===1){
 play.insertAdjacentHTML('beforeend','<p class="note">语音识别需要麦克风，浏览器可能将音频发送至在线识别服务。</p>')
 button('语音开始',()=>stroop(true),'primary');button('点击作答',()=>stroop(false));return
 }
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
function finish(result){
 const before=next()
 cleanup();cleanup=()=>{}
 data.history.push({day:day(),i:current,result})
 if(before!=null&&next()==null)won=true
 save();screen('<div class="crest">'+icon(current)+'</div><h2>训练完成</h2><p>'+result+'</p>')
 if(daily&&next()!=null)button('下一项 · '+names[next()],()=>{current=next();setup()},'primary')
 button('再来一局',setup);button('返回观星台',exit)
}
function schulte(){
 const n=data.grid,vals=shuffled(sequence(n*n)),step=data.reverse?-1:1
 let target=data.reverse?n*n:1,errors=0
 screen('<p>从 '+target+' 开始，按'+(step>0?'升':'降')+'序点击</p><div class="grid"></div>')
 const board=$('.grid');board.style.setProperty('--n',n)
 const start=performance.now()
 for(let v of vals){
 let b=button(v+1,()=>{
 const good=v+1===target
 b.animate([{background:good?'#539e94':'#bf394f'},{background:'transparent'}],310)
 if(!good){errors++;return}
 b.disabled=true;target+=step
 if(target<1||target>n*n)finish(n+'×'+n+' '+(data.reverse?'倒序':'正序')+(data.rainbow?'多色':'单色')+'　'+((performance.now()-start)/1000).toFixed(2)+' 秒　错误 '+errors+' 次')
 },'square',board)
 if(data.rainbow)b.style.color='hsl('+Math.floor(360*Math.random())+' 90% 77%)'
 }
}
function stroop(voice){
 const palette=['#ff4545','#418cff','#36ce71','#fff238','#ff932e','#b777ff','#ff88bb','#fff'],words=[...'红蓝绿黄橙紫粉白']
 screen('<progress value="60" max="60"></progress><div id="word"></div><div class="answers"></div><p id="mic"></p>')
 let score=0,errors=0,remaining=60000,stamp=0,mode='',ans,rec,wait
 const recog=window.SpeechRecognition||window.webkitSpeechRecognition
 function disconnect(){clearTimeout(wait);if(rec){let old=rec;rec=null;old.abort()}}
 function answer(v){if(!stamp)return;if(v===ans)score++;else errors++;question()}
 function question(){
 const [i,j]=shuffled(sequence(8));ans=i
 $('#word').textContent=words[j];$('#word').style.color=palette[i]
 }
 function run(kind){if(ans==null)question();stamp=performance.now();mode=!mode||mode===kind?kind:'混合'}
 function change(speak,msg=''){
 disconnect();stamp=0;$('.answers').replaceChildren()
 if(speak&&!recog)return change(false,'此浏览器不支持语音识别，已改用点击。')
 toggle.textContent=speak?'切换为点击':'切换为语音'
 toggle.onclick=()=>change(!speak)
 $('#mic').textContent=msg||(speak?'正在连接麦克风…':'点击字体颜色')
 if(!speak){
 words.forEach((word,j)=>{let b=button(word,()=>answer(j),'pick',$('.answers'));b.style.color=palette[j]})
 run('点击');return
 }
 const r=rec=new recog();r.lang='zh-CN';r.continuous=true
 r.onstart=()=>{if(rec!==r)return;clearTimeout(wait);$('#mic').textContent='正在聆听 · 请说出字体颜色';run('语音')}
 r.onresult=e=>{if(rec!==r)return;let value=e.results[e.resultIndex][0].transcript;let j=words.findIndex(w=>value.includes(w));if(j>=0)answer(j);$('#mic').textContent=j<0?'没有听清，请再说一次':'听到「'+words[j]+'」'}
 r.onerror=e=>{if(rec!==r)return;let why={'not-allowed':'麦克风权限未开启，请在浏览器设置中允许访问','no-speech':'没有听到声音','audio-capture':'未检测到麦克风',network:'语音网络连接失败'}[e.error]||'语音服务不可用';change(false,why+'，已切换为点击，可重试。')}
 r.onend=()=>{if(rec===r)change(false,'语音服务中断，已切换为点击。')}
 wait=setTimeout(()=>change(false,'麦克风连接超时，已改用点击。'),12000)
 try{r.start()}catch{change(false,'无法启动语音，请检查权限。')}
 }
 const toggle=button('',null)
 const timer=setInterval(()=>{
 if(!stamp)return
 let n=performance.now();remaining-=n-stamp;stamp=n
 $('progress').value=Math.max(0,remaining/1000)
 if(remaining<=0)finish(mode+'　答对 '+score+' 题　错误 '+errors+' 次')
 },60)
 cleanup=()=>{clearInterval(timer);disconnect()};change(voice)
}
function auditory(){
 screen('<p id="seq"></p><div id="digits"></div><p id="audioMsg"></p>')
 let q=0,len=4,streak=0,score=0,first=0,repeated,answer,ready=false,token=0,timer,highest=4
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
 if(q===12)return finish('答对 '+score+'/12　首次正确 '+Math.round(100*first/12)+'%　最高 '+highest+' 位')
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
 function load(){
 if(q===20)return finish('得分 '+5*(s[0]+s[1])+'　排序 '+s[0]+'/10　动作 '+s[1]+'/10')
 let type=+order[q]
 screen('<p>第 '+(q+1)+' / 20 题</p><h2>'+(type?'忽略词义，判断实际动作':'忽略字号，按数值从大到小点击')+'</h2>')
 const end=ok=>{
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
 count();data.board=null;finish(levels[d.level]+'　用时 '+Math.floor(d.ms/60000)+' 分 '+Math.floor(d.ms/1000%60)+' 秒')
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
