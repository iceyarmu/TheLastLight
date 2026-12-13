import * as T from 'three'
import {group, box, cyl, mesh, shadow} from './art.js'
import {bell} from './sound.js'

function lunchbox(scene) {
  const tray=group(scene,1.54,.935,1.235)
  const lid=group(tray,0,.118,0)
  const meal=group(tray)
  const parcel=group(meal)
  const outer=group(meal)
  const steel=0xb8bfbc, enamel=0xb73829
  shadow(tray,0,.001,0,.6,.52)
  cyl(tray,enamel,0,.059,0,.137,.11,.117)
  cyl(tray,steel,0,.111,0,.139,.015)
  cyl(tray,0xffe3b0,0,.119,0,.131,.008)
  cyl(lid,enamel,0,.022,0,.142,.044)
  cyl(lid,steel,0,.007,0,.143,.006)
  box(lid,0x512821,0,.071,0,.126,.016,.03)
  for(const side of [-1,1]){
    box(lid,steel,.054*side,.054,0,.014,.024,.032)
    box(tray,steel,.135*side,.08,0,.018,.058,.037)
  }
  const dough=new T.SphereGeometry(1,14,10)
  for(let i=0;i<7;i++){
    const dumpling=group(i===6?parcel:outer)
    dumpling.rotation.y=i*Math.PI/3
    if(i<6)dumpling.translateZ(.085)
    mesh(dumpling,dough,0xffdb95,0,.139,0).scale.set(.04,.021,.031)
    for(let j=-3;j<=3;j++){
      mesh(dumpling,dough,0xffefc6,.011*j,.157-j*j*.0019,.002*j*j).scale.set(.009,.012,.008)
    }
  }
  const sauce=group(meal,.19,0,-.035)
  cyl(sauce,0xffe5bf,0,.026,0,.05,.036,.032)
  cyl(sauce,0x77351e,0,.045,0,.043,.003)
  for(const side of [-1,1]){
    for(let i=0;i<2;i++)box(meal,0x7b3923,side*(.166+i*.014),.01,.084,.009,.01,.23).rotation.y=side*.25
  }
  const vinegar=cyl(sauce,0x300e08,0,.048,0,.046,.004)
  const steam=new T.Group()
  meal.add(steam)
  const mist=new T.MeshBasicMaterial({color:0xfff6db,transparent:true,opacity:.16,depthWrite:false})
  for(const x of [-.066,0,.055]){
    const curve=new T.CatmullRomCurve3([
      new T.Vector3(x,.168,.015),
      new T.Vector3(x+.013,.205,.01),
      new T.Vector3(x-.012,.237,.015),
      new T.Vector3(x+.013,.272+x*.4,.02)
    ])
    mesh(steam,new T.TubeGeometry(curve,16,.003,5),mist,0,0,0)
  }
  vinegar.visible=false
  meal.visible=false
  tray.visible=false
  function dispose(){
    tray.removeFromParent()
    dough.dispose()
    mist.dispose()
    tray.traverse(part=>{
      if(part.geometry?.type==='CylinderGeometry'||part.geometry?.type==='TubeGeometry')part.geometry.dispose()
    })
  }
  return {tray,lid,meal,parcel,vinegar,outer,steam,dispose}
}

function writeReply({puzzle}) {
  return puzzle('那条没回的短信','写给妈妈，或和她安静地吃顿饭。字句只在这一幕里出现。',(root,done)=>{
    root.innerHTML=`
      <section style="max-width:425px;margin:auto;padding:16px;color:#f8eed5;border:1px solid #d3c5a55c;border-radius:18px;background:#101e2c">
        <div style="text-align:center;font-size:13px;color:#bfced7">妈　·　2059 年 2 月 3 日</div>
        <p style="background:#32475a;border-radius:2px 14px 14px 14px;padding:12px;width:fit-content">今年过年，回来吃饭吗？</p>
        <textarea rows="3" maxlength="70" autocomplete="off" spellcheck="false" aria-label="回复妈妈" placeholder="妈，有句话一直想跟你说……" style="width:100%;resize:none;user-select:text;line-height:1.6;padding:12px;font-size:16px;border:0;border-radius:12px 12px 2px 12px;background:#f3e4c0;color:#30281c"></textarea>
        <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:12px;margin-top:12px">
          <button style="background:#ffd589;color:#35210c;padding:10px 15px;border-radius:5px">回她一句“我回来了”</button>
          <button style="border:1px solid #cba56f;padding:10px 15px;border-radius:5px">把手机放下</button>
        </div>
      </section>`
    const input=root.querySelector('textarea')
    const [send,silent]=root.querySelectorAll('button')
    input.oninput=()=>{send.textContent=input.value.trim()?'给妈妈看':'回她一句“我回来了”'}
    input.onkeydown=e=>e.stopPropagation()
    send.onclick=()=>done(input.value.trim()||'妈，我回来了。')
    silent.onclick=()=>done('')
    return ()=>{input.value=''}
  })
}

export async function night7(game) {
  const {clock,actor,shot,cut,say,hold,sound,lights,doors,memory,table}=game
  const finalDate='2087.07.22'
  const mother='妈妈 · 2059 年'
  const clerk='小林'
  const {tray,lid,meal,parcel,vinegar,outer,steam,dispose}=lunchbox(game.scene)
  try {
    clock(finalDate,'04:37','最后一位客人')
    shot('empty')
    await say('撤离广播','五点十分，最后一班车在朝夕便利店门口发车。请带好随身物品。','核对寄存柜')
    await say('交班记录',memory?.[6]?'第六夜找到的那张单子还夹在最末页。收件栏是你的名字。':'空柜子底下还有一张卷了边的寄存单。收件栏是你的名字。','展开寄存单')
    await say('2059 年 2 月 3 日','保温饭盒一只。收件人，小林。保管到什么时候？那一栏填着四个字。','等他回来')
    if(memory?.[6]?.note)await say('寄存单背面',memory[6].note,'认出自己昨晚的笔迹')
    shot('counter')
    await say(clerk,'“不吃香菜，醋多给一点。”妈写的。她写那个醋字，左边总是少一横。','翻出旧手机')
    await say('妈 · 未回复','今年过年，回来吃饭吗？','想起发短信的那天')
    await say(clerk,'那天她替我辞了夜班，说全家一年难得聚一次。我刚把工作要回来，气得摔门就走了。','看看短信的日期')
    await say(clerk,'后来她走了。这二十八年，我换过六部手机，每次都把这条短信搬过去。','把单子攥在手里')
    await cut('门铃响了　·　二十八年前',()=>{
      clock('2059.02.03','18:21','一只保温饭盒')
      actor('linMother','aisle')
      shot('arrival')
    })
    await doors()
    await say('拎着饭盒的女人','还营业吗？我想在这儿存点东西。','请她进来')
    actor('linMother','counter')
    tray.visible=true
    shot('adult')
    await say(mother,'我儿子在这儿值夜班。个子跟你差不多，瘦一点。你俩换班了？','她没认出二十八年后的你')
    actor('linMother','counter','sad')
    await say(mother,'今天我自作主张给他请了假。店长说他又跑来，说他自己答应过同事，得顶这个班。','听她把话说完')
    await say(mother,'你替我跟他说一声，妈弄错了。他跟人家说好的事，我不该插手。','接过饭盒')
    shot('wallet')
    await say(mother,'底下是白菜馅的。他不碰香菜。醋得多倒点。盖子有点紧，你……','按住左边的搭扣，往右一推')
    lid.visible=false
    meal.visible=true
    bell([698,523],.14,.09)
    const picked=await say('饭盒里','饺子还冒着热气。正中间那个，两头尖尖地翘着，像一只小船。',['再添一点醋','夹起中间的小船'])
    if(picked)parcel.position.y=.036
    else vinegar.visible=true
    await say(clerk,'小船得放在最后吃。','你不小心说出了声')
    parcel.position.y=0
    actor('linMother','counter','doubt')
    shot('close')
    await say(mother,'……你怎么知道？','把筷子放回去')
    await say(clerk,'小时候我怕你上夜班。你就包一只船，说船靠岸了，你也该回家了。','她伸手摸了摸你的额头')
    await hold(680)
    await say(mother,'小林？你头发怎么……这才几个钟头啊。','把寄存单的日期给她看')
    await say(clerk,'妈，我是后来那个小林。我今年已经比你大了。','等她认一认你')
    actor('linMother','counter','sad')
    await say(mother,'那我问你。家里那把备用钥匙，你藏在哪儿？','门口那只旧雨鞋里，左脚')
    actor('linMother','counter','happy')
    await say(mother,'右脚漏水。你小时候老忘，害我捞了好几回。',memory?.[6]?.note?.includes('第三座')?'带她到窗边第三座':'拉开窗边的椅子')
    shot('pair')
    table('alone')
    actor('linMother','seat')
    tray.position.set(2.02,.805,2.56)
    tray.scale.setScalar(.86)
    await say(mother,'你现在还在上夜班呀？','给她摆一双筷子')
    await say(clerk,'嗯。今天最后一次。要关店了。','把手机拿给她')
    const reply=await writeReply(game)
    const answered=Boolean(reply)
    if(answered) {
      await say('小林 · 迟了二十八年的回复',reply,'让她慢慢看完')
      await say(mother,'我看完了。先别收，让我再看一遍。','把屏幕的亮度调高一点')
    } else {
      await say('窗边','手机扣在桌面上。你把饭盒挪到两双筷子的正中间。','把第一只饺子夹给她')
      await say(mother,'这样也挺好的。你在这儿，我就不用一直看手机了。','安静地陪她吃')
    }
    actor('linMother','seat','happy')
    await say(mother,'别人问你吃没吃，你总说吃了。我一摸饭盒，沉甸甸的。今天可算让我逮着了。','把小船留到最后')
    outer.visible=false
    steam.visible=false
    await say(clerk,'要是这只船不吃完，你是不是就能再坐一会儿？','看看她')
    await say(mother,'那我就再坐一会儿。','陪她听一会儿雨')
    await hold(1500)
    const saveBoat=await say(mother,'车要来了。小船呢？',['一人一半','带上车，路上吃'])
    parcel.visible=Boolean(saveBoat)
    await say(mother,saveBoat?'盒子你拿着。下了车，记得找个地方把它洗干净。':'这回我吃船头，你吃船尾。好了，靠岸了。','喊一声妈妈')
    await say(clerk,'我回来了。','听她答应')
    await say(mother,'哎。鞋底先在门垫上蹭两下。','眨了一下眼睛')
    await cut('天快亮了',()=>{
      actor('linMother',null)
      table('hide')
      tray.visible=false
      shot('empty')
      clock(finalDate,'05:07','最后一次交班')
    })
    bell([392,494,587,659,587],.32,.09)
    if([1,2,3,4,5].some(n=>memory?.[n])){
      const memories=[
        memory[1]&&'小宇的'+memory[1].item,
        memory[2]&&'阿澈的纸月亮',
        memory[3]&&'周伯的便当券',
        memory[4]&&'顾川的磁带',
        memory[5]&&'王工画在窗边的那把椅子'
      ].filter(Boolean)
      await say('交班簿',memories.join('、')+'。每一个名字后面，都有你写下的领取日期。','签下自己的名字')
    }
    await say('朝夕便利店 · 交班小票','最后一份寄存已领取。未完成的约定，零。','撕下最后一张小票')
    shot('dark')
    await say('小林','谁把这盏灯打开的，我已经想不起来了。关掉它的人，是我。','关灯')
    lights(false)
    await hold(1100)
    shot('outside')
    await say('末班车','你走到门外，又折回来，在门垫上蹭了两下鞋底。','上车')
    sound('end')
    await hold(1320)
    return {
      item:'交班小票',
      ending:saveBoat?'开往明天的小船':answered?'迟到的年夜饭':'两双筷子',
      note:saveBoat?'车开了。你把温热的饭盒抱在膝上，等下一次靠岸。':answered?'二十八年后，你终于回了那条短信。朝夕便利店，今日打烊。':'你们一起吃完了最后一只饺子。她知道，你回家了。'
    }
  } finally {
    dispose()
  }
}
