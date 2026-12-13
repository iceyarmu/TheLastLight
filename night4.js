import {bell} from './sound.js'
import {box,face,group,print,shadow,word} from './art.js'

// The two halves of a four-bar tune in D major. The final four notes also
// function as the child's answer to her father's call.
const keys = ['哆','来','咪','嗦','啦']
const pitch = [293.665,329.628,369.994,440,493.883]
const call = [0,2,3,2]
const reply = [4,3,1,0]

// The physical tape lies on the counter at the wallet close-up mark.
function makeTape(scene) {
  const tape=group(scene,1.54,.936,1.275)
  tape.rotation.y=Math.PI-.075
  box(tape,0x242124,0,.012,0,.356,.028,.219)
  const cover=print(768,464,(c,w,h)=>{
    c.fillStyle='#2a2627'
    c.fillRect(0,0,w,h)
    c.fillStyle='#ffe6bb'
    c.fillRect(39,39,690,316)
    for (const [index,color] of ['#d55431','#ed8f42','#ffbc52','#26837e'].entries()){
      c.fillStyle=color
      c.fillRect(39,159+index*31,690,31)
    }
    c.fillStyle='#241e1c'
    c.beginPath()
    c.roundRect(135,166,498,112,52)
    c.fill()
    c.fillStyle='#9e694d'
    c.fillRect(277,196,214,54)
    for(const center of [204,564]) {
      c.fillStyle='#faeace'
      c.beginPath()
      c.arc(center,222,41,0,2*Math.PI)
      c.fill()
      c.fillStyle='#382e2c'
      c.beginPath()
      c.arc(center,222,27,0,2*Math.PI)
      c.fill()
    }
    word(c,'A',100,103,74,'#292320','Georgia')
    word(c,'留 一 盏 灯',397,100,73,'#172e39','KaiTi')
    word(c,'顾川   /   2014.09.17',384,321,39,'#40352e','KaiTi')
    for (const x of [29,739]) {
      for (const y of [22,442]){
        c.fillStyle='#ac927d'
        c.beginPath()
        c.arc(x,y,9,0,7)
        c.fill()
      }
    }
  })
  const label=face(tape,cover,0,.0262,0,.354,.216)
  label.rotation.x=-Math.PI/2
  box(tape,0x3d3434,0,.027,.086,.217,.01,.045)
  shadow(tape,0,-.0003,0,.651,.394)
  return tape
}

const deck = `
<style>
.songTape{
  --accent:#eeae5d;
  --paper:#f9e6bf;
  --ink:#292524;
  width:min(440px,100%);
  margin:auto;
  color:var(--paper);
  text-align:center;
}
.songTape .cassette{
  width:min(84%,41vh);
  margin:4px auto 16px;
  position:relative;
  aspect-ratio:1.64;
  container-type:inline-size;
  background:linear-gradient(135deg,#454142,#292729 32%,#262529);
  border-radius:9px;
  border:1px solid #6b6361;
  box-shadow:0 4px #100e11,0 10px 16px #0006,inset 0 0 0 2px #201c1e;
}
.songTape .screw{width:2.2%;aspect-ratio:1;background:linear-gradient(45deg,#b3a48b 39%,#352c22 40% 58%,#b7ae96 59%);border-radius:50%;position:absolute;box-shadow:0 0 0 1px #151012}
.songTape .paper{
  position:absolute;
  inset:9% 6% 24%;
  color:var(--ink);
  border-radius:6px;
  background:linear-gradient(#f9e6bf 40%,#cc5838 40% 50%,#f39d42 50% 60%,#fec962 60% 70%,#367d78 70% 80%,#f9e6bf 80%);
}
.songTape .side{position:absolute;top:6%;left:4%;background:var(--ink);color:var(--paper);font:bold 6cqw/1.1 Georgia;padding:.2cqw 1.8cqw;border-radius:4px}
.songTape .hand{position:absolute;left:18%;top:4%;font:bold 5.5cqw/1.4 KaiTi,serif;letter-spacing:.08em;transform:rotate(-2deg);border-bottom:1px solid #855e4e;width:66%}
.songTape .date{position:absolute;bottom:2%;left:0;right:0;font:3.3cqw Consolas,monospace;letter-spacing:.13em}
.songTape .transport{position:absolute;top:41%;bottom:21%;left:18%;right:18%;background:#201f22;border-radius:40px;display:flex;align-items:center;justify-content:space-evenly;box-shadow:inset 0 3px 6px #000b}
.songTape .reel{
  width:21%;aspect-ratio:1;
  border-radius:50%;
  background:radial-gradient(circle,#171318 36%,transparent 37% 54%,#f6ebdb 55%),repeating-conic-gradient(#f6ebdb 0 14deg,#171318 15deg 60deg);
  border:1px solid #060607;
}
.songTape .window{width:37%;height:65%;background:radial-gradient(circle at -70% 50%,#644435 68%,transparent 69%),radial-gradient(circle at 170% 50%,#644435 68%,transparent 69%),#e1c599;box-shadow:inset 0 0 8px #0009}
.songTape .head{position:absolute;inset:79% 19% 0;clip-path:polygon(6% 0,94% 0,100% 100%,0 100%);background:radial-gradient(circle at 13% 60%,#08090b 4%,transparent 5%),radial-gradient(circle at 87% 60%,#08090b 4%,transparent 5%),linear-gradient(#393638,#2e2c30)}
.songTape .lyric{font:clamp(16px,3vh,23px)/1.55 var(--serif);letter-spacing:.12em;min-height:1.55em}
.songTape .keyboard{display:flex;gap:6px;margin:12px 0}
.songTape .keyboard button{display:grid;place-items:center;flex:1;border:1px solid #ffda97aa;border-radius:6px;background:#ffefcb;color:#32251e;font:600 19px var(--serif);padding:8px 0;box-shadow:0 3px #927854;transition:background .08s,transform .08s}
.songTape .keyboard small{font:12px Georgia;opacity:.7;margin-top:4px}
.songTape .keyboard button.lit,.songTape .keyboard button:active{background:#ffad54;color:#352211;transform:translateY(3px);box-shadow:inset 0 2px #e98f3a}
.songTape .keyboard button:disabled{opacity:1;cursor:default}
.songTape .signal{font-size:14px;line-height:1.6;min-height:1.6em;letter-spacing:.04em;color:#ecd5ac}
.songTape .buttons{margin-top:12px;display:flex;gap:10px;justify-content:center}
.songTape .buttons button{padding:9px 16px;color:#ffdfa8;font-size:14px;border-radius:5px;border:1px solid #ffd69180;background:#081a2a77}
.songTape .buttons button.next{background:#ffda92;color:#261e1a;font-weight:600}
.songTape .buttons button:disabled{opacity:.5;cursor:default}
.songTape button:enabled:hover{filter:brightness(1.1)}
@media(max-height:570px){
  .songTape .cassette{width:23vh;margin-bottom:8px}
  .songTape .keyboard{margin:6px 0}
  .songTape .keyboard button{padding:4px 0}
  .songTape .keyboard small{display:none}
  .songTape .buttons{margin-top:6px}
}
</style>
<section class="songTape">
  <div class="cassette">
    <i class="screw" style="left:2%;top:3%"></i><i class="screw" style="right:2%;top:3%"></i>
    <i class="screw" style="left:2%;bottom:3%"></i><i class="screw" style="right:2%;bottom:3%"></i>
    <div class="paper">
      <div class="side">B</div><div class="hand">留一盏灯</div>
      <div class="transport"><i class="reel"></i><div class="window"></div><i class="reel"></i></div>
      <div class="date">2014 + 2056</div>
    </div>
    <div class="head"></div>
  </div>
  <div class="lyric"></div>
  <div class="keyboard"></div>
  <div role="status" class="signal"></div>
  <div class="buttons">
    <button type="button" class="hear">听她再哼一遍</button>
    <button type="button" class="next" hidden>收好磁带</button>
  </div>
</section>`

function voice(index,deep=false){
  const frequency=pitch[index]*(deep ? .5 : 1)
  bell([frequency],.44,.193)
  bell([frequency*2.003],.21,.052)
}

function playSideA(){
  bell(call.map(i=>pitch[i]/2),.48,.207)
  bell([73.416,110,146.83,92.499],.48,.099)
  bell(call.map(i=>pitch[i]),.48,.071)
}

function tapeDeck(root,done) {
  root.innerHTML=deck
  const keyboard=root.querySelector('.keyboard')
  const lyric=root.querySelector('.lyric')
  const signal=root.querySelector('.signal')
  const hear=root.querySelector('.hear')
  const next=root.querySelector('.next')
  const reels=root.querySelectorAll('.reel')
  const track=[]
  let recorded=false
  let playing=false
  let disposed=false
  let litTimer

  const buttons=keys.map((name,i)=>{
    const key=document.createElement('button')
    key.type='button'
    key.innerHTML=name+'<small>'+['1','2','3','5','6'][i]+'</small>'
    key.onclick=()=>playKey(i)
    keyboard.append(key)
    return key
  })

  function lightKey(index) {
    clearTimeout(litTimer)
    for(const [i,key] of buttons.entries())key.classList.toggle('lit',i===index)
    litTimer=setTimeout(()=>buttons[index].classList.remove('lit'),280)
  }

  function displayTake(){
    lyric.textContent=reply.map((_,i)=>i<track.length?keys[track[i]]:'＿').join('　')
  }

  function playKey(index) {
    if(playing||track.length===reply.length)return
    lightKey(index)
    voice(index)
    if(index!==reply[track.length]){
      signal.textContent='试试第 '+(track.length+1)+' 个音「'+keys[reply[track.length]]+'」。'+(track.length?'之前弹对的音还留着。':'')
      return
    }
    track.push(index)
    displayTake()
    signal.textContent='再听一遍，或继续弹下一个音。'
    if(track.length===reply.length){
      for(const key of buttons)key.disabled=true
      next.hidden=false
      next.textContent='● 录下合唱'
      signal.textContent='四个音都找到了。把顾禾的回答录在 B 面。'
    }
  }

  async function playback(mix) {
    if(playing)return
    playing=true
    next.disabled=hear.disabled=true
    for(const key of buttons)key.disabled=true
    const melody=mix?[...call,...track]:reply
    const bass=[73.42,110,146.83,92.50,98,110,110,73.42]
    const harmony=[2,0,3,0]
    const spins=Array.from(reels,reel=>reel.animate(
      [{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],
      {duration:1260,iterations:Infinity}
    ))
    for(const [i,index] of melody.entries()){
      if(disposed)return
      const father=mix&&i<call.length
      lightKey(index)
      voice(index,father)
      if(mix){
        // A held bass and the second voice overlap in the answering bar.
        bell([bass[i]],.47,.093)
        if(!father)voice(harmony[i-call.length],true)
        lyric.textContent=(father?'天黑了吗':'灯还亮呀').slice(0,i%4+1)
        signal.textContent=father?'2014　顾川 · A 面':'2056　顾禾 × 2014　顾川'
      }else{
        lyric.textContent=reply.slice(0,i+1).map(n=>keys[n]).join('　')
        signal.textContent='听顾禾轻哼，把亮起的音记下来。'
      }
      await new Promise(resolve=>setTimeout(resolve,mix?500:565))
    }
    if(disposed)return
    spins.forEach(spin=>spin.cancel())
    if(mix){
      recorded=true
      next.textContent='收好磁带'
      hear.textContent='重听合唱'
      lyric.textContent='天黑了吗？灯还亮呀。'
      signal.textContent='合唱已经录在 B 面。'
    }else{
      displayTake()
      signal.textContent='顾禾的旋律　'+reply.map(n=>keys[n]).join(' · ')
    }
    playing=false
    next.disabled=hear.disabled=false
    for(const key of buttons)key.disabled=track.length===reply.length
  }
  hear.onclick=()=>playback(recorded)
  next.onclick=()=>{
    if(recorded)done()
    else playback(true)
  }
  playback(false)
  return ()=>{
    disposed=true
    clearTimeout(litTimer)
    reels.forEach(reel=>reel.getAnimations().forEach(spin=>spin.cancel()))
  }
}

const tapes = new WeakMap()
export async function night4(game){
  if(!tapes.has(game.scene))tapes.set(game.scene,makeTape(game.scene))
  const tape=tapes.get(game.scene)
  tape.visible=false
  try{
    return await playNight(game,tape)
  }finally{
    tape.visible=false
    game.softenRain(false)
  }
}

async function playNight(game,tape){
  const {say,actor,cut,shot,clock,hold,sound,softenRain,puzzle,memory}=game
  const singer='顾川 · 27 岁'
  const daughter='顾禾 · 39 岁'
  const player='小林'
  const original='2014.09.17'
  const future='2056.09.17'

  await cut('第四夜　·　没有听众的歌手',()=>{
    clock(original,'00:17','末班车之后')
    actor('singer','aisle','sad')
    shot('arrival')
  })
  sound('door')
  await say('背着琴的年轻人','麻烦问一下，今晚广播里还能点歌吗？','问他想听哪一首')
  actor('singer','counter','sad')
  shot('adult')
  await say(singer,'我的。刚在街角唱了一场，来了三个人。两位收桌子，一位问我，能不能唱轻点。','接过他手里的磁带')
  tape.visible=true
  shot('wallet')
  await say(singer,'天一亮我就坐火车回老家，去小学教音乐。走之前，想听一次自己的歌从商店喇叭里放出来。','按下播放键')
  tape.visible=false
  shot('adult')
  softenRain(true)
  playSideA()
  await hold(1950)
  await say('录音 · A 面','“天黑了吗？” 四个音之后，只有吉他还在往下弹。','等下一句')
  await say(singer,'又空了四拍，对吧？本来想让台下接一句。唱了半年，每次到这儿我都得自己低头数。','听见他轻轻数到四')
  shot('close')
  const welcome=await say(singer,'你刚刚……真的听完了？',['给他鼓掌','请他再唱一遍'])
  actor('singer','counter','happy')
  if(welcome===0){
    await say(singer,'谢谢！等我一下，我想认真地鞠个躬。','把柜台前的纸箱挪开')
  }else{
    playSideA()
    await say(singer,'第一次有人让我返场。那我站到靠窗这块地砖上，这样玻璃上能映出两个你。','听他又唱了一遍')
  }
  tape.visible=true
  shot('wallet')
  await say(singer,'能把这盘带子留在这儿吗？谁要是能接上后半句，就请他录在 B 面。','在盒子上写下《留一盏灯》')
  await say(singer,'我赶早班车，四点会再来。要是还没人接，就劳烦你多保管一阵子。','把磁带放进寄存柜')
  softenRain(false)
  await cut('四十二年后　·　有人接上了',()=>{
    tape.visible=false
    actor('singer',null)
    actor('daughter','counter')
    clock(future,'01:31','寻找一首旧歌')
    shot('adult')
  })
  sound('door')
  await say('捏着旧歌单的女人','阿晴说，店里打烊时放的那首曲子，是从你这里借的。你还有最早那版吗？',memory?.[3]?'认出便当店的印章':'翻开寄存簿')
  await say(player,'写着“给接得上后半句的人”。我只放前四个音，你听听。','放入旧磁带')
  softenRain(true)
  playSideA()
  await hold(1900)
  actor('daughter','counter','happy')
  shot('close')
  await say('女人 · 脱口而出','灯还亮呀。','停下磁带')
  actor('daughter','counter','sad')
  await say('女人','奇怪，这么年轻的声音……能把它倒到最前面吗？','倒回开头')
  await say('磁带的底噪','椅子擦过地板，有人问，“给谁留的座？”接着是一声咳嗽。“顾川，九月十七号，第三遍。”','女人伸手按下暂停')
  await say(daughter,'我叫顾禾。刚才说话的人，是我爸。','让她看看磁带上的年份')
  tape.visible=true
  shot('wallet')
  await say(daughter,'这是我出生前三年录的。我爸在镇小学教了一辈子音乐，我竟然不知道他上过台。','问她从哪儿听过这首歌')
  shot('adult')
  await say(daughter,'七岁那年我住院，晚上不敢关灯。他在病房外唱“天黑了吗”，我在被子里回“灯还亮呀”。','听她慢慢说')
  await say(daughter,'那句是我乱编的。他还非要我教他。第二天，他就在病房门口贴了张纸。','纸上写着什么？')
  actor('daughter','counter','happy')
  await say(daughter,'“词曲，顾川、顾禾。” 我的名字写得比他的大。','把 B 面翻过来')
  actor('daughter','counter','sad')
  await say(daughter,'他走以后，我总是唱到那四个字就停。等了半天才想起来，这次得我自己唱两句。','把话筒递给她')
  await say(player,'今天他唱前半句。你留下后半句，好吗？','打开双轨录音机')
  await puzzle('给空着的四拍录音','跟着亮起的琴键，弹出顾禾的四个音。',tapeDeck)
  shot('close')
  await say(daughter,'原来是这样……他每次唱完，都会把麦克风朝我这边偏一点。','告诉她顾川四点还会回来')
  clock(original,'03:56','给过去的留言')
  await say(daughter,'四点？可他……你的收银机，怎么会写着二〇一四年？','把磁带盒上的日期指给她看')
  await say(player,'这家店能替人保管没说完的话。四十二年前，他把这四拍留给了你。','问她想对台上的人说什么')
  const message=await say(daughter,'有两句话，我不知道先说哪一句。你替我挑一句录在最后吧。',['你有听众了','请再唱一遍'])
  actor('daughter','counter','happy')
  await say(daughter,'别告诉他我是谁。我想让他回家那一路，猜猜看。','按下停止键')
  softenRain(false)
  await cut('同一张车票　·　凌晨四点',()=>{
    actor('daughter',null)
    actor('singer','counter')
    clock(original,'04:02','一个人的返场')
    shot('adult')
  })
  sound('door')
  await say(singer,'车还有半小时开。今晚有没有人……算了，我还是自己数四拍吧。','让他听 B 面')
  playSideA()
  await hold(1870)
  bell(reply.map(i=>pitch[i]),.48,.167)
  bell([184.997,146.83,110,146.83],.48,.114)
  shot('close')
  await say('顾禾的留言',message?'请再唱一遍。这次我跟你一起唱。':'你有听众了。后排那个，个子最小的。','等他抬起头')
  actor('singer','counter','happy')
  await say(singer,message?'好。下一场，第一排留给你。':'后排啊……那以后我弹琴的时候，得把谱架放低一点。','把录音副本放进他的琴盒')
  await say(singer,'我想好了。开学头一堂课，先让每个孩子给一首歌写个结尾。',welcome?'送他到门口':'为他再鼓一次掌')
  await cut('最后一个夜班　·　寄存柜',()=>{
    actor('singer',null)
    clock('2087.07.16','03:14','寄存柜里的合唱')
    shot('wallet')
  })
  await say('磁带盒里夹着一张纸','《留一盏灯》　词曲　顾川、顾禾。下面挤着一列孩子的名字。','看看纸的背面')
  await say('学生的铅笔字','“顾老师从来不让我们一个人唱完一首歌。”　落款，王小满。','把合唱磁带收好')
  return {item:'磁带',note:message?'顾禾替父亲点了返场。隔了四十二年，他们终于一起唱完了《留一盏灯》。':'“你有听众了。” 顾禾接上了父亲空出来的四拍，留下《留一盏灯》。',message:message?'请再唱一遍':'你有听众了'}
}
