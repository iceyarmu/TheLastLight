import { liveChoirMixer } from './interactions.js'

const singer = '顾川 · 64 岁'
const daughter = '顾禾 · 39 岁'
const aqing = '阿晴'
const wang = '王工'

export async function night4(game) {
  const {
    say, actor, enter, leave, shot, clock, hold, sound, sfx,
    softenRain, setAmbientMusic, memories, rain, rainLevel
  } = game

  memories.setNightWindowOpen(false, 0)
  rain.drops.visible = false
  game.props.power(false)
  rain.syncAudio = () => rainLevel(0.02)
  rain.syncAudio()
  setAmbientMusic('night')

  clock('10.18', '20:15', '距关店还有 4 天', '十三份热饭出锅', '广播风波')
  memories.warmer.visible = true
  memories.cableTags.visible = true
  actor('girl', 'leftCounter', 'happy')
  actor('singer', 'rightCounter', 'sad')
  shot('two', true)

  // === 3 秒直接爆发父女争执！承接第三夜阿晴从垃圾桶捡回磁带 ===
  await enter('daughter', 'first', 'doubt', 900)
  shot('two')
  await say(daughter, '爸！要不是阿晴刚才从垃圾桶里把这盘磁带捡回来给我打电话，你真打算把《留一盏灯》原带扔了？！明天老小学拆校，全班孩子等着你录最后一次合唱呢！', '顾川倔着脖子把头扭向一边')
  await say(singer, '录什么录！二十七岁那年我在街角唱了一宿，台下连一个鼓掌的都没有！在小学教了一辈子音乐，明天学校一拆，谁他妈还记得一个老头写过的破歌？！', [
    '把阿晴捡回的磁带递过去：「顾老师，阿晴刚才听见歌名直接喊出来了。」',
    '直接问顾禾：「这盘磁带里到底录着什么？」'
  ])

  await say(aqing, '顾老师您别瞎说！我小时候在老街住院怕黑，护士阿姨就天天教我们唱「天黑了吗，灯还亮呀」！外头排队等我打饭的周伯和孩子们，刚才听见我都跟着哼呢！', '顾禾一把拿起磁带塞进柜台广播机')
  await say(daughter, '小林师傅！第一夜小宇贴好彩色标签的那两根音频线，帮我把店内广播和门外喇叭全接上！今天我就让我爸听听，他到底有没有听众！', '按彩色标签接通两路广播')

  shot('radio')
  sfx('switch')
  const plan = await say('柜台广播台', '外头排队买饭的老街坊和老小学的孩子们都围到了玻璃门外！怎么录这场全街大合唱？', [
    '每唱完一段，让孩子们替阿晴顺便喊号发饭',
    '让阿晴把空饭盒发给孩子们，拍着饭盒打节拍'
  ])
  const rhythmTap = plan === 1
  actor('girl', 'leftCounter', 'happy')
  await say(aqing, rhythmTap ? '太带劲了！空饭盒管够，我这就出去发给孩子们当鼓敲！' : '好主意！孩子们喊的号肯定比我响亮！', '阿晴兴冲冲跑出去组织大家')
  await leave('girl', 850)

  // === 高能音乐反转 1：老头嘴硬抓抢拍，结果当场抓出是 27 岁的自己！===
  setAmbientMusic('off')
  softenRain(true)
  actor('singer', 'second', 'doubt')
  actor('daughter', 'first', 'happy')
  shot('adult')
  await say(daughter, '预备——先放我爸二十七岁那年留下的老磁带前奏，外面所有孩子和街坊一起接后半句！起！', '广播前奏响起，玻璃门外瞬间齐声唱起「灯还亮呀」！')
  await say(singer, '停！停停停！别胡闹——谁在抢拍？！老磁带唱到「天快亮啦」之前，明显有个人急了半拍！', '顾禾坏笑着把监听耳机扣在老爸头上')

  await liveChoirMixer({ mode: 'catch' })

  actor('singer', 'second', 'sad')
  shot('close')
  await hold(550)
  await say(singer, '……抢拍的，是我二十七岁那会儿自己啊。当年在街角唱，总怕台下的人听一半就走，越唱心里越慌，拍子越赶越急。', '顾禾红着眼揭开 B 面的秘密')
  await say(daughter, '爸，你以为这首歌没人听？小时候爷爷开末班公交，你每晚都守在楼道替他按着那盏一松手就灭的灯，所以二十七岁你写的是孤零零的「天快亮啦」。', '听她说下去')
  await say(daughter, '可我七岁住院怕黑，你在病房门外唱「天黑了吗」，我指着门缝底下的光回你「灯还亮呀」——你第二天就改了词，还教给了老小学一届又一届的孩子！', '顾川眼眶通红，小声纠正')
  actor('singer', 'second', 'happy')
  await say(singer, '胡说……是第三天改的，第二天我在病房陪你做检查呢。……好了小林！老磁带那条别删！帮我们把三个声部合在一起，今天就录这版！', '打开三轨混音台')

  // === 高能音乐反转 2：玩家亲手实时混出全街合唱，设为永久店内广播！===
  shot('radio')
  const mix = await liveChoirMixer({ mode: 'mix' })

  memories.radioGlow.visible = true
  setAmbientMusic('radio')
  shot('two')
  actor('singer', 'second', 'happy')
  actor('daughter', 'first', 'happy')
  clock('10.18', '21:40', '距关店还有 4 天', '《留一盏灯》', '全街合唱版广播中')
  await say(singer, '谢谢你们……小林，' + (mix.keepRollCall ? '多亏你把开录前孩子们嘻嘻哈哈点名那几秒留下来了。' : '记得把开录前孩子们点名那几秒也拷给我一份。') + '过几年，光听合唱，我怕分不清哪个声音是哪个孩子了。', '顾川珍重地收好磁带，和女儿笑着出门')

  await leave('daughter', 850)
  await leave('singer', 850)

  // === 短剧级下集钩子：王工进店买乌龙，女儿一打视频瞬间慌成做贼！===
  shot('arrival')
  await enter('regular', 'counter', 'normal', 950)
  shot('adult')
  sound('call')
  await say('角落里的老建筑师 · 王工', '小林，一瓶常温无糖乌龙——哎哟坏了！九点了，我闺女小满打视频来了！！', '刚才还稳重无比的老爷子瞬间慌得手忙脚乱')
  actor('regular', 'counter', 'doubt')
  shot('close')
  await say(wang, '嘘！别出声！——喂？小满呀！爸刚跟七八个老伙计吃完大餐，热闹得要命，听不见你说话！', '他做贼似的把手机摄像头死死抵在了便利店白墙上……')
  sound('end')

  return {
    item: '《留一盏灯》广播带',
    rhythmTap,
    keepRollCall: mix.keepRollCall,
    ending: '扔进垃圾桶的歌，全街都在唱',
    note: '抢拍的是当年害怕没人听的二十七岁顾川，接住他的是女儿和整条老街的合唱。\n而在柜台一角，慌忙把摄像头贴在白墙上的王工，藏着一个谁也没猜到的秘密……'
  }
}
