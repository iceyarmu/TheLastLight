import {face,print,word} from './art.js'
import {bell,tap,rainLevel} from './sound.js'

const today='2087.07.16'
const adult='小宇 · 36 岁'
const mother='妈妈 · 2059 年的儿科值班室'

function station(scene){
  const map=print(1280,850,c=>{
    const sky=c.createLinearGradient(0,0,0,850)
    sky.addColorStop(0,'#051224')
    sky.addColorStop(1,'#165067')
    c.fillStyle=sky
    c.fillRect(0,0,1280,850)
    for(let x=0;x<1280;x+=32){
      const y=560+80*Math.sin(x/94)+58*Math.sin(x/41)
      c.fillStyle='#0b283c'
      c.fillRect(x,y,31,850-y)
      c.fillStyle='#5aa6bb'
      for(let j=y+10;j<750;j+=17)c.fillRect(x+4,j,12,3)
    }
    word(c,'SEALINK    /    07       +       2087',640,178,39,'#76dceb','Consolas')
    word(c,'旧城码头    →    海上新城',640,294,76,'#edffff')
    word(c,'05 : 10',640,441,106,'#8efde2','Consolas')
    word(c,'末班日期    07.22     /     晴',640,705,42,'#eaffff')
  })
  map.transparent=true
  map.depthWrite=false
  return face(scene,map,1.83,4.68,17.96,6.55,4.36,Math.PI)
}

function panel(){
  const node=document.createElement('section')
  node.style.cssText='position:fixed;z-index:4;left:50%;bottom:5%;transform:translateX(-50%);width:min(86vw,530px);padding:18px;box-sizing:border-box;background:#071829eb;border:1px solid #ffde9a59;border-radius:12px;text-align:center;box-shadow:0 10px 40px #020b18;color:#ffebc9;line-height:1.6'
  document.body.append(node)
  return node
}

function slide(label,action,update){
  return new Promise(resolve=>{
    const node=panel()
    node.innerHTML='<label>'+label+'<input type="range" min="0" max="100" value="0" style="display:block;width:95%;margin:10px auto;height:34px;accent-color:#fbc67c"></label><button style="padding:6px 12px;color:#ffe298"></button>'
    const slider=node.querySelector('input')
    const button=node.querySelector('button')
    function refresh(){
      const value=slider.valueAsNumber/100
      update(value,node.querySelector('label').firstChild)
      button.textContent=value<.95?'向右推到底 →':action
    }
    slider.oninput=refresh
    button.onclick=()=>{
      if(slider.valueAsNumber<95){
        slider.value=100
        refresh()
        return
      }
      slider.value=100
      refresh()
      node.remove()
      resolve()
    }
    refresh()
  })
}

async function rhythm(hold){
  const node=panel()
  node.innerHTML='<div>敲出一段暗号，听她怎么回。</div><div style="letter-spacing:8px;margin:10px;color:#ffcc86"></div><button class="primary">敲听筒</button> <button style="padding:12px" disabled>等她回应</button>'
  const [pad,send]=node.querySelectorAll('button')
  const dots=node.children[1]
  const times=[]
  function show(count){ dots.textContent='●'.repeat(count)+'○'.repeat(5-count) }
  show(0)
  await new Promise(resolve=>{
    pad.onclick=()=>{
      times.push(performance.now())
      tap(.4)
      show(times.length)
      pad.disabled=times.length===5
      send.disabled=false
    }
    send.onclick=resolve
  })
  send.hidden=pad.hidden=true
  node.firstChild.textContent='听筒那头'
  show(0)
  for(let i=0;i<times.length;i++){
    await hold(i?Math.max(85,Math.min(1800,times[i]-times[i-1])):800)
    tap(.24)
    show(i+1)
  }
  await hold(700)
  node.remove()
  return times.length
}

let board
export async function rainWindow(game,rain){
  const {shot,say,actor,hold,phone,clock,prop,scan,milk,straw,draw,table,sound,lights}=game
  board??=station(game.scene)
  board.visible=true
  const dry=()=>{
    board.material.opacity=1
    rain.drops.visible=false
    game.props.power(false)
    rain.syncAudio=()=>rainLevel(0)
    rain.syncAudio()
  }
  dry()
  clock('2087.07.15','23:56','撤离前七夜')
  shot('window')
  await say('旧城广播','海上新城的接驳车，明早五点十分从朝夕便利店发车。今晚晴，未来十二小时无降水。','回到收银台')
  shot('empty')
  await say('司机阿宁 · 对讲机','林师傅，新城的无人配送已经接手全城了。你们关店前，还有几件东西没人来领？','查一下寄存记录')
  await say('终端 · 最后一家人工便利店','配送账户已迁移。还有六件东西没有交到本人手里。最后一项只写着「请替我看二十分钟柜台」。','翻到第一张取物单')
  sound('door')
  actor('adult','counter')
  shot('adult')
  await say('线路检修员','我来拆市话线。你们这台老电话，上个月就停机了吧？……对了，认得这块牌吗？','看看他带来的旧物')
  prop('wallet',true)
  shot('wallet')
  await say('钱包夹层 · 取物牌 0716','两道刻痕像两根吸管。背面一行小字，写着「收话人，小宇」。','翻开钱包','wallet')
  await say('值班簿 · 2059 年 7 月 16 日','凌晨三点半，儿科来电，孩子睡着，雷雨断线。四点零七分，母亲来接，带走取物牌。','看旁边的手写备注')
  await say('前任店长的字','把牌放进夜班窗，就能接回断掉的那一刻。听筒一放回去，这次就真的结束了。','问他还想接吗')
  shot('close')
  await say(adult,'我妈上个月走了。这牌子一直搁在她钱包里。她在对面当了一辈子护士。……放进去试试吧。','将取物牌放进夜班窗口')
  actor('adult','first')
  prop('wallet',false)
  clock(today,'00:00','夜班窗口')
  lights(false)
  await hold(420)
  lights(true)
  shot('window')
  game.props.power(false)
  rain.syncAudio=()=>rainLevel(.17)
  rain.syncAudio()
  await say('小林','哪来的雨声？门外的地还是干的。靠窗这块玻璃……里面起雾了。','用袖口擦一擦')
  game.props.power(true)
  await slide('擦开窗上的雾，看看街对面','看清那扇亮着的窗',k=>{
    board.material.opacity=1-k
    rain.drops.visible=k>.28
    rain.syncAudio=()=>rainLevel(.07+.24*k)
    rain.syncAudio()
  })
  board.visible=false
  await say(adult,'市立医院？那栋楼我亲手拆的线。现在那儿是车站啊。','听见电话响了')
  phone('ring')
  shot('phone')
  await say('来电 · 2059.07.16　03:30','屏幕上显示的是二十八年前。红灯一闪一闪。','拿起听筒','phone')
  phone('held')
  await say(mother,'麻烦您看看，窗边有个穿黄雨衣的小男孩吗？他叫小宇，八岁。','回头看窗边')
  actor('kid','seat')
  table('alone')
  shot('sleep')
  await say('窗里的雨夜 · 2059','空椅子上坐着一个孩子。他把两块钱攥在手里，雨鞋下面积了一小滩水。','走近那个孩子')
  actor('adult',null)
  actor('kid','counter')
  shot('kid')
  phone('rest')
  milk('counter')
  await say('小宇 · 8 岁','哥哥，牛奶能帮我冰着吗？我九点来的。我妈说再等五分钟，可是……我都把小票背面画满了。','给他扫牛奶','milk')
  await scan()
  await straw(0)
  shot('milk')
  await say('小宇 · 8 岁','能再给我一根吗？过了十二点就是妈妈生日。我只有一盒。','再拿一根蓝吸管','straw')
  await straw(1)
  const mark=await say('小宇 · 8 岁','蓝的归她。你给她那边画个记号，行吗？',['画一颗星星','画一个太阳'])
  draw(1-mark)
  const shape=mark?'太阳':'星星'
  await say('小宇 · 8 岁','我喝小口。她下夜班，肯定渴了。','把牛奶放到他身边')
  milk('table')
  actor('kid','seat','sleep')
  actor('adult','first','doubt')
  shot('two')
  await say(adult,'那个'+shape+'……她还把盒子洗了，剪下来当书签。那天她四点多才来接我。','问他那通电话呢')
  await say(adult,'我睡着了。她说打过来，雷一响就断了。……所以她留了张取物牌？','听见两下轻响')
  await game.knock(2)
  shot('phone')
  phone('signal')
  await say(mother,'喂？还在吗？他是不是又拿帽子捂着鼻子了？','把电话推给小宇')
  actor('adult','counter','doubt')
  shot('close')
  await say(adult,'等等。她的号是我亲手销的。你们从哪儿弄来的录音？','让他自己检查电话')
  actor('adult','counter','listen')
  phone('held')
  await say(mother,'小宇？听得见妈妈吗？','他把听筒移开，又贴回耳边')
  await hold(550)
  actor('adult','counter','shock')
  await say(adult,'这是她年轻时候的声音。线都拔了，怎么还有声音……您听得见吗？我敲几下，您照着敲一次。','把手放到听筒上')
  const count=await rhythm(hold)
  await say(mother,'敲了'+count+'下。听得清。现在换我问了啊。','听她敲')
  await game.knock(2)
  actor('adult','counter','choke')
  shot('tears')
  await say(adult,'她上夜班怕吵醒我。两下是问，睡了吗？我回一下，她就知道……','轻轻敲一下')
  await game.knock(1)
  await say(mother,'小宇，原来还醒着呀。妈妈说五分钟……其实妈妈也不知道几点能走。','等他开口')
  await say(adult,'那您下回能不能一开始就告诉他？他说五分钟就走，鞋脱了又得穿。您知道那双鞋里有多少水吗？','电话那头有人叫她')
  await say('病房里的孩子','阿姨，你还回来吗？','小宇屏住呼吸')
  await say(mother,'六床的阿澈，等我一下。我在跟我儿子讲话。','陪他坐一会儿')
  actor('adult','counter','cry')
  rain.syncAudio=()=>rainLevel(.045)
  rain.syncAudio()
  await hold(2300)
  await say(adult,'……妈。你接着讲。我在听。','把听筒托稳')
  await say(mother,'等我到了，咱俩去桥头买油条。你要是困了就睡，我抱你走。','看向窗边')
  shot('sleep')
  await say('小林','他捂住送话口，怕妈妈听到。','凑近一点')
  await say(adult,'前年她说好回来吃年夜饭，又替别人顶了班。头几次电话我故意没接。后来……总得先解释前面那几十通吧。','把听筒交回他手里')
  shot('tears')
  await say(adult,'我以为还有下一通。','再听听她')
  await slide('慢慢放下听筒。往回拉，还能再听一会儿。','放回电话，结束这通来电',(k,label)=>{
    rain.syncAudio=()=>rainLevel((1-k)*.23)
    rain.syncAudio()
    label.textContent=k>.94?'小宇　妈，我鞋脱了。你慢慢来。':k>.48?'听筒里只剩很轻的雨声。往回拉，还能听见她。':'妈妈　油条要一根还是两根？　·　向右慢慢放下听筒'
  })
  sound('disconnect')
  phone('rest')
  actor('kid',null)
  milk('hide')
  actor('adult','counter','recover')
  shot('close')
  board.visible=true
  dry()
  await hold(850)
  await say(adult,'那天我跟她说，我也是刚刚才到。她就在我旁边蹲下来，给我倒鞋里的水。倒了两次。','递给他一张纸')
  shot('window')
  clock(today,'00:18','雨停了')
  await say(adult,'六床，阿澈……明天来画路牌的画师，工牌上好像就是这个名字。','记入交班簿')
  sound('end')
  return {ending:'第二根吸管',note:'第一通来电已领取。\n蓝吸管旁的小'+shape+'，后来成了她的书签。'}
}
