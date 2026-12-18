import { dualPhoneTuner, pullTapeDrawer } from './interactions.js'

const wang = '王工'
const aning = '阿宁 · 街道办'
const xiaoman = '女儿小满 · 视频里'

export async function night5(game) {
  const {
    say, actor, enter, leave, shot, clock, hold, sound, sfx, phone,
    memories, rain, rainLevel, setAmbientMusic
  } = game

  // Seamless continuation right from Night 4's hilarious cliffhanger!
  memories.setNightWindowOpen(false, 0)
  rain.drops.visible = false
  game.props.power(false)
  rain.syncAudio = () => rainLevel(0.02)
  rain.syncAudio()
  setAmbientMusic('radio')

  clock('10.19', '21:00', '星期六 · 距关店 3 天', '常温无糖乌龙', '视频社死现场')
  actor('regular', 'counter', 'doubt')
  shot('close', true)

  // === 3 秒喜剧社死现场：女儿直接打进便利店座机，双机啸叫当场抓包！===
  await say(xiaoman, '爸，你别装了！镜头里白花花一片全是墙皮，哪儿有七八个老伙计？你把手机转过来让我看看你在哪儿！', '王工死死护着手机不肯转')
  await say(wang, '转什么转！包间信号不好，爸正往家走呢，先挂了啊——', '话没说完，柜台上的老座机突然狂响起来！')

  phone('ring')
  shot('phone')
  await say('柜台老座机', '小满根本没信，直接拿另一部手机打进了朝夕便利店！两部电话离得不到十厘米，瞬间爆出刺耳的尖锐啸叫！', '赶紧把两路电话分开！', 'phone')

  // === 触感交互 1：真实 Web Audio 除啸叫调谐 ===
  phone('held')
  await dualPhoneTuner()

  shot('close')
  await say(xiaoman, '小林师傅！果然在你们店里……我爸是不是又一个人在外面干坐着呀？他每次周六九点前都非说出去聚会，到底在躲什么啊？', '王工尴尬地低着头，你决定替他说句实话')

  const truth = await say('小林', '你知道王工每周六晚上八点四十三分，风雨无阻准时来便利店的真正原因。', [
    '如实告诉小满：「他一个人待久了怕嗓子哑，专门来练嗓子的」',
    '先打圆场，让王工自己把镜头转过来给女儿看'
  ])

  actor('regular', 'counter', 'sad')
  if (truth === 0) {
    await say('小林', '小满，老伴走后王工一个人住，整周不说话，一开口第一声「喂」总是哑的。他怕你听出来担心，每周六都提前一刻钟来找我聊十来分钟，把嗓子聊亮了才敢接你视频。', '视频那头瞬间安静了下来')
  } else {
    await say(wang, '……行行行，给你看！爸哪是在外面干坐着，我这不是顺手帮小林补店里漏风的窗缝嘛！我一个人待久了一开口嗓子哑，跟小林聊几句热热身！', '小满隔着镜头眯起眼睛')
  }

  // === 爆笑又扎心的第二重抓包：窗缝去年就补过了！===
  await say(xiaoman, '……爸，你把镜头再往左挪一点！窗边那条缝，不是去年打视频的时候你就说补好了吗？！怎么今年还在补？！', '王工瞬间心虚，朝你疯狂挤眉弄眼')

  // === 触感交互 2：拉开柜台抽屉，甩出「三年作案证据」===
  shot('counter')
  await pullTapeDrawer()

  memories.weatherstrip.visible = true
  memories.tapeRolls.visible = true
  shot('close')
  actor('regular', 'counter', 'happy')
  await say(wang, '好哇小林！你小子居然把证物全留着呢——你早就知道啦？！', '笑着拆穿老爷子')
  await say('小林', '前年、去年、今年，三卷密封条每卷就用了一小截。您去年补完，临走还偷偷拿美工刀给我划开了一条缝，好今年接着来当「免费维修工」。', '视频那头传出小满又哭又笑的声音')

  phone('rest')
  shot('nightWindow')
  await say(xiaoman, '爸，你真是个倔老头……今天不许挂视频！我把手机架在厨房灶台上，你看着我洗菜切丝，明早我请假开车过来接你搬家！', '扬声器里传来哗哗水声和父女拌嘴声')
  await say(wang, '刀放平！手指头往里蜷！……小林，趁着电话没挂，我顺手把这扇夜班小窗生锈的铰链也换了，推起来顺滑得多。', '整间便利店暖烘烘的，像极了谁家的客厅')

  await leave('regular', 950)

  // === 全剧终极炸雷钩子！阿宁撬开锁了二十年的第六个抽屉，直指主角小林！===
  clock('10.19', '21:55', '距关店还有 3 天', '拆迁清点', '第六个旧抽屉')
  shot('arrival')
  await enter('owner', 'counter', 'normal', 950)
  shot('lockers')
  await say(aning, '林远，明后天老街就要断电拆迁了。前五个寄存匣里的旧物你都帮大家清退干净了，老店长交代过，最后这个锁了二十年的第六格抽屉，今晚必须开锁登记！', '阿宁拿钥匙咔哒一声撬开了生锈的锁')

  sfx('clink')
  await hold(550)
  actor('owner', 'counter', 'shock')
  shot('close')
  await say(aning, '……等等！这里面怎么是一张二十年前的「拒收单」？！林远，你给我看清楚——', '阿宁脸色骤变，把发黄的单子重重拍在收银台上！')
  await say(aning, '「2006年除夕前夜 · 家属送餐 · 保温饭盒一只 · 拒收退回」——下面签着「本人不能离岗，不见」的「林远」……二十年前除夕夜，你亲手把你妈送来的年夜饭给赶走了？！', '你的大脑瞬间一片空白')
  sound('end')

  return {
    item: '三卷密封条',
    ending: '撒谎的老爸',
    note: '每周六提前一刻钟来聊几句，只为了接女儿电话时第一声「喂」不那么哑。\n而柜台下锁了二十年的第六格抽屉打开了——里面竟藏着小林自己藏了二十年的秘密……'
  }
}
