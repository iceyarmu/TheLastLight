import { rhythmKnockPad, dragAcrossLine } from './interactions.js'

const xiaoyu = '小宇 · 36 岁'
const mother = '电话那头 · 1998 年的妈妈'
const ache = '背画筒的男人'

export async function firstNight(game) {
  const {
    shot, say, actor, enter, hold, phone, clock, prop, milk, straw, draw,
    paintMemoryPhoto, showPrint, putAway, slip, sound, sfx, lights, memories, rain,
    rainLevel, setAmbientMusic, knock
  } = game

  // Setup: rainy midnight, 7 days left before demolition, old hospital across street is dark
  memories.setNightWindowOpen(false, 0)
  rain.drops.visible = true
  game.props.power(false)
  rain.syncAudio = () => rainLevel(0.12)
  rain.syncAudio()
  setAmbientMusic('night')

  clock('10.15', '23:59', '距关店还有 7 天', '朝夕便利店 · 24H', '大雨')
  shot('arrival', true)

  // === 黄金 3 秒开局：零废话，直接冲突进场！===
  await enter('adult', 'counter', 'doubt', 820)
  milk('counter')
  prop('wallet', true)
  shot('adult')
  sfx('switch')
  await say('浑身湿透的男人', '你们店长呢？！这破店是不是搞诈骗的？我妈上个月刚走，谁他妈半夜给我发消息，说这儿存着她的东西？！', [
    '「先别急，把消息和东西给我看看。」',
    '「我刚值夜班，你先说说你妈存了什么？」'
  ])

  // === 冲突直给：说人话，30 秒讲清二十八年心结！===
  shot('wallet')
  await say(xiaoyu, '你自己看！这是我妈用了二十多年的旧钱包！里面夹着你们店的旧小票，背面盖着个章——「未接来电寄存 · 收话人：小宇」！人都走了，还寄存电话？骗鬼呢！', '拿起钱包里的旧照片和小票', 'wallet')

  paintMemoryPhoto('小太阳')
  showPrint('worn')
  await say('泛黄的旧照片 · 1998.07.16', '照片里，八岁穿黄雨衣的小宇和穿白大褂、头发别着五瓣黄花的妈妈，正一人一根吸管喝同一盒纯牛奶。', '看看背面夹着的寄存单')
  slip('stored', {
    date: '1998 / 07 / 16　凌晨 03:30',
    body: '来电　市立医院 · 儿科值班室<br>状态　雷雨断线 · 未接通<br>收话人　小宇（八岁）',
    stamp: '未领来电'
  })
  await say('泛黄的寄存单', '1998 年 7 月 16 日凌晨三点半，市立医院儿科打来过一通电话，被雷雨震断了。', '收起单子，看小宇的反应')
  putAway()

  actor('adult', 'counter', 'sad')
  shot('close')
  await say(xiaoyu, '呵，这张照片我妈逢人就炫耀！可她从来没跟别人说过——1998年那天是她生日，她说“五分钟来接你”，结果我穿双灌满水的雨鞋，在这破店里从晚上九点干坐到凌晨四点！', '听他说下去')
  const push = await say(xiaoyu, '小时候我等她，长大还是等她！前年过年她又替人顶班，后来她给我打了几十通电话，我全盯着屏幕挂断了！我凭什么要原谅她？！', [
    '「可她把这张照片贴身放了二十八年。」',
    '「既然恨她，你今晚冒着大雨冲过来干嘛？」'
  ])
  await say(xiaoyu, push === 0 ? '放了二十八年有什么用？！我当年一个八岁小孩冻得直哆嗦的时候，她在哪儿？！' : '我……我就想弄明白！这破纸条上写个“未接来电”到底什么意思！', '把小票轻轻压在柜台老座机旁')

  // === 高能转折：拔了线的老电话轰然响起，旧医院亮灯！===
  clock('10.16', '00:00', '午夜零点 · 异常来电', '1998.07.16 03:30', '市立医院儿科')
  lights(false)
  sfx('clink')
  await hold(320)
  lights(true)
  memories.setNightWindowOpen(true, 1)
  game.props.power(true)
  rain.syncAudio = () => rainLevel(0.22)
  rain.syncAudio()

  shot('window')
  await say('街对面', '一声闷雷！对面早已搬空断电的老市立医院三楼，那扇贴着纸月亮的儿科值班室，竟然在暴雨里亮起了暖黄的灯！', '柜台上的老座机突然响了！')

  phone('ring')
  shot('phone')
  await say('断线的老座机', '那台昨天就被拆掉外线的老电话，红灯狂闪，铃声刺耳地响了起来！', '接起听筒', 'phone')

  phone('held')
  actor('adult', 'counter', 'doubt')
  shot('adult')
  await say(xiaoyu, '行啊！还搞声光电演戏是吧？连对面废楼的灯都提前接好了？行，我倒要听听你花钱请的演员怎么装我妈！', '小宇一把抢过听筒贴在耳边')

  // === 打脸名场面：自由敲听筒验证 ===
  actor('adult', 'counter', 'listen')
  shot('close')
  await say(mother, '喂？您好！麻烦看看窗边穿黄雨衣的小男孩还在吗？他叫小宇，八岁……我急诊走不开，他是不是已经生气回家了？', '小宇脸色骤变')

  actor('adult', 'counter', 'shock')
  await hold(420)
  await say(xiaoyu, '怎么可能……这是我妈年轻时候的声音！不对，这肯定是 AI 合成的录音！你要真是我妈，少废话——我现在敲几下听筒，你给我数出来！', '替他敲听筒验证')

  const count = await rhythmKnockPad(hold)

  await say(mother, '敲了' + count + '下呀，节奏清清楚楚的！怎么这么大脾气，现在换妈妈问你咯。', '听听筒那头敲回来')
  await knock(2)

  actor('adult', 'counter', 'choke')
  shot('tears')
  await say(xiaoyu, '……两下？！全天下只有我们母子知道——她上夜班怕吵醒我，打电话总是先敲两下问我睡没睡，我回一下，她就知道我还醒着……', '轻轻回敲一下')
  await knock(1)
  await say(mother, '哎呀，我们小宇原来还醒着呀！妈妈说再等五分钟……其实妈妈也不知道几点能走开。', '小宇彻底压不住火气了')

  // === 正面情绪大爆发 → 核弹级真相反转！===
  await say(xiaoyu, '我没睡！我哪敢睡啊！你每次都说五分钟、五分钟！你知不知道我鞋里灌了多少水？！七个小时！那晚到底是谁比你亲儿子还重要？！', '听筒里瞬间一片死寂')

  setAmbientMusic('off')
  rain.syncAudio = () => rainLevel(0.05)
  rain.syncAudio()
  await hold(900)

  await say('听筒那头 · 病房里孩子的哭喊', '“阿姨别走！！我爸妈在高速上出车祸了，我害怕……你别丢下我一个人！！”', '小宇浑身一震')
  await say(mother, '六床的小阿澈别怕，阿姨不走！阿姨就跟儿子说两句话！', '听筒里传来她带着哭腔的声音')
  await say(mother, '对不起小宇……今晚刚送来个跟你一样大的孩子，他爸妈在高速上出事还没赶来。他醒了就死死攥着我袖口，我一动他就哭。我也想冲过去给你过生日啊……可他睁眼的时候，旁边不能没人啊！', '把老照片翻到背面推到小宇眼前')

  // === 第二重暴击：照片背面藏了 28 年的真话 ===
  actor('adult', 'counter', 'cry')
  showPrint('back')
  await say('照片背面 · 妈妈藏了二十八年的字', '「小宇嘴硬说刚到，其实鞋里倒出半斤水。是我最对不起他，可他还是把唯一一盒牛奶留了一半给我。——这辈子收到过最好的生日礼物。」', '放下照片')
  putAway()

  shot('tears')
  await hold(1300)
  await say(xiaoyu, '妈……对不起！前年过年你打那几十通电话，我都看见了……我就是赌气想让你也等我一次！我以为……我以为还有下一通……', '听妈妈的回答')
  await say(mother, '傻孩子，怎么突然哭得这么伤心呀？没关系，妈妈先不挂。等你哭完了，咱俩去桥头买两根热油条，妈背你回家。', '听筒开始滋滋作响，雷声要来了')

  // === 最高级克制告别交互：亲手放下听筒 ===
  await dragAcrossLine({
    title: '线路快断了 · 慢慢放回听筒',
    hint: '慢慢向右拖动听筒挂断。往回拉一点，还能再听一会儿她的声音。',
    itemLabel: '☎ 1998 年的听筒',
    lineLabel: '放回座机 · 结束通话',
    confirmText: '轻轻挂断电话',
    onMove: (k, msg) => {
      rain.syncAudio = () => rainLevel((1 - k) * 0.2)
      rain.syncAudio()
      if (k > 0.86) msg.textContent = '小宇擦干眼泪：「妈，我鞋脱了。你先陪好六床那孩子，慢慢来，我等你。」'
      else if (k > 0.45) msg.textContent = '声音渐渐变轻……往回拉一点，还能再听见她。'
      else msg.textContent = '妈妈：「油条要一根还是两根呀？……小宇？」'
    }
  })

  sound('disconnect')
  phone('rest')
  memories.setNightWindowOpen(false, 0)
  game.props.power(false)
  rain.syncAudio = () => rainLevel(0.08)
  rain.syncAudio()
  setAmbientMusic('night')

  // Insert the two straws on the milk carton & restore cables
  await straw(0)
  await straw(1)
  draw(0)
  memories.cableTags.visible = true
  memories.brassDish.visible = true
  actor('adult', 'second', 'recover')
  shot('counter')
  await say(xiaoyu, '谢了兄弟……要不是你，我这辈子都解不开这个结。你柜台后面松掉的电话线我顺手接牢、贴好标签了——这台老电话千万别拆！', '正要送小宇出门，玻璃门猛地滑开！')

  // === 短剧级爆燃下集钩子（Cliffhanger）！===
  shot('arrival')
  await enter('visitor', 'first', 'normal', 880)
  shot('two')
  await say(ache, '老板拿瓶矿泉水，雨太大了——哎等等！', '他的目光死死钉在了柜台那张旧照片上！')
  actor('visitor', 'first', 'shock')
  shot('close')
  await say(ache, '兄弟！照片里这个头发上别着五瓣黄花的护士阿姨……她是你妈？！', '小宇愣住了')
  actor('adult', 'second', 'doubt')
  shot('two')
  await say(xiaoyu, '对，那是我妈。你谁啊？', '背画筒的男人一把抓住小宇的胳膊，红了眼眶')
  actor('visitor', 'first', 'choke')
  await say('阿澈 · 36 岁', '我叫阿澈！1998年儿科六床，那个死活攥着你妈袖口不放的小屁孩——就是我！我找了她整整二十八年！！', '空气瞬间凝固')
  sound('end')

  return {
    item: '1998 旧照片',
    shape: '小太阳',
    ending: '你到底为什么不回家？',
    note: '二十八年的误会，在一通断线电话里彻底解开。\n而当年六床那个攥着妈妈袖口的小男孩，此刻正站在小宇面前……'
  }
}
