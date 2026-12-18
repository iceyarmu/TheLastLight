import { outdoorObservation } from './interactions.js'

const aning = '阿宁 · 街道办'
const clerk = '小林'

export async function night6(game) {
  const {
    say, actor, enter, cut, shot, sound, sfx, clock, hold,
    slip, putAway, phone, memories, memory, rain, rainLevel, setAmbientMusic
  } = game

  // Seamless continuation from Night 5's bombshell cliffhanger!
  memories.setNightWindowOpen(false, 0)
  rain.drops.visible = true
  game.props.power(false)
  rain.syncAudio = () => rainLevel(0.11)
  rain.syncAudio()
  setAmbientMusic('radio')

  clock('10.20', '22:00', '距关店还有 2 天', '第六格旧抽屉', '二十年前的秘密')
  actor('owner', 'counter', 'shock')
  shot('lockers', true)

  // === 3 秒直接接炸雷：二十年前的拒收单拍在柜台上！===
  slip('refused', {
    date: '2006 / 01 / 28　除夕前夜',
    body: '寄存物　保温饭盒 × 1（家属送餐）<br>处理　拒收退回，本人不能离岗，不见<br>经手人　林远',
    stamp: '拒收归档'
  })
  await say(aning, '林远你老实告诉我——这二十年你死守着这家快拆迁的破便利店不肯走，是不是就是因为这张单子？！', '收起单子，低头沉默')
  putAway()

  shot('close')
  await say(clerk, '……是我写的。二十年前除夕前夜，我妈没跟我商量，直接跑到店里找老店长替我辞了夜班。可我已经答应替刚当爸爸的同事顶这个班，他车票差点都退了！', '指节攥得发白')
  await say(clerk, '老店长当着一屋子同事的面训我，叫我回家找大人去。我气得当场摔门，好不容易把班要回来，写下条子告诉代班同事：「她要是再来送饭直接退掉，我不见！」', '阿宁叹了口气')
  await say(clerk, '后来我去车站给同事送车票。回来听说她来过，我头都没抬，只问了句「退了吧？」……没几年她病重走了，我连一句对不起都没说出口。', '阿宁突然把单子翻了过来')

  // === 核弹级真相反转：背面藏着当年替班同事没交出去的回执！===
  slip('waiting', {
    date: '代班同事夹页回执 · 2006.01.28',
    body: '阿姨根本不是来吵架的！<br>她提着热饺子、带了<strong>两双筷子</strong>，在寒风里求我替你顶二十分钟柜台。<br>她说就在窗外吃，你一抬头就能看见店。<br>等了两小时饭彻底凉了，她红着眼提着饭盒走了，留下这枚老牌子，说：等他气消了，告诉他妈来过。',
    stamp: '待领取'
  })
  await say('夹页回执 · 二十年来从未读过的真相', '“她带了两双筷子，只求顶二十分钟柜台——说就在窗外吃，你一抬头就能看见店。”', '慢慢放下回执，眼眶彻底红了')
  putAway()

  shot('nightWindow')
  await hold(700)
  await say(clerk, '……我一直以为，她那天又是来逼我辞职回家的。后来她每次来给我缝窗帘，我一说要上班，她就赶紧收拾东西走……我一直以为她还在生我的气。', '声音发颤')
  await say(clerk, '她走了这么多年，我连她问我「吃了没有」，都快想不起是什么声音了……', '就在这时，自动门轰然滑开！')

  // === 全员集结高燃助攻！前五夜帮过的街坊全部涌进店里！===
  memories.neighborSchedule.visible = true
  shot('arrival')
  await enter('adult', 'rightCounter', 'happy', 700)
  await enter('visitor', 'door', 'happy', 700)
  await enter('girl', 'second', 'happy', 700)
  await enter('regular', 'leftCounter', 'happy', 700)
  shot('two')

  await say('小宇 & 阿澈 & 阿晴 & 王工', '小林师傅！门外我们都听见啦——别一个人扛着了！', '阿宁直接把一张写满名字的排班表贴上了玻璃门！')
  shot('doorBoard')
  await say(aning, '前几天看见你守店连晚饭都站着啃面包，我就悄悄拉着你帮过的老街坊签了这张「临时替班表」！收银广播我来、引路归小宇阿澈、热饭归阿晴周伯、现场调度是王工——', '阿宁笑着摘下你的工牌按在桌上')
  await say(aning, '明早最后半小时——四点四十到五点，这家店归我们七个人管！现在你先给我滚出去透二十分钟气，验收验收我们学会了没！', '第一次被大家推着走出自己的店门')

  // === 触感互动：第一次站在门外，隔着暖黄玻璃验收前五夜种下的所有善意！===
  await cut('门外 · 第一次隔着玻璃看自己的店', () => {
    actor('owner', 'behindCounter', 'happy')
    actor('girl', 'behindRight', 'happy')
    actor('visitor', 'door', 'happy')
    actor('regular', 'leftCounter', 'happy')
    actor('adult', 'rightCounter', 'happy')
    shot('outsideCenter', true)
  })
  sound('door')

  const guideName = memory[2]?.style === 'tape' ? '黄色胶带引导线' : '画到地面的蓝色海浪'
  await outdoorObservation(game, [
    {
      label: '看收银台 · 阿宁',
      shot: 'outsideCenter',
      text: '阿宁照着第一夜小宇贴好的彩色插头标签，稳稳接通了老街广播——再也没把话筒和电话切反过。'
    },
    {
      label: '看玻璃门 · 阿澈与小宇',
      shot: 'outsideWindow',
      text: `赶早班车的老街坊低头顺着你第二夜画的${guideName}，自己找到了上车队尾。阿澈隔着玻璃冲你竖起大拇指。`
    },
    {
      label: '看保温柜 · 阿晴与广播',
      shot: 'outsideBack',
      text: '阿晴从第三夜亮起的保温柜里端出第一盒热饭，盒盖上写着「林远」；店里正轻轻播着你第四夜混好的《留一盏灯》。'
    },
    {
      label: '看门口 · 王工',
      shot: 'outsideCenter',
      text: '「现场调度」王工利落地给轮椅老奶奶让出通道。窗缝严丝合缝，暖气一点也没跑。'
    }
  ])

  // === 终极钩子：第六号旧牌放进槽口，老座机响起「2006 除夕夜 · 妈妈」！===
  await cut('回到温暖的店里 · 午夜零点', () => {
    actor('girl', null)
    actor('visitor', null)
    actor('regular', null)
    actor('adult', null)
    actor('owner', 'counter', 'happy')
    memories.outsideChair.visible = true
    shot('nightWindow', true)
    clock('10.21', '00:00', '最后一天', '04:40 - 05:00', '林远：吃饭')
  })

  await say(aning, '明早四点四十，我们在店里等你。把这块第六号牌子收好——这二十分钟，去跟阿姨把那顿饭吃完。', '将第六号旧牌轻轻放入夜班窗铜槽', 'windowSlot')
  sfx('clink')
  await hold(450)
  phone('ring')
  shot('phone')
  await say('午夜零点 · 老座机响了', '就像第一夜小宇接通的那通电话一样——断了外线的老座机红灯狂闪，屏幕上清晰地跳出一行字：「2006.01.28 除夕前夜 · 妈妈」！', '准备迎接最后的二十分钟')
  phone('rest')
  sound('end')

  return {
    item: '第六号旧牌',
    ending: '二十年前，我亲手赶走了我妈',
    note: '原来那晚她不是来吵架的——她带了两双筷子，只想要你一抬头就能看见店的二十分钟。\n明早 04:40，整条街的街坊替你守店。'
  }
}
