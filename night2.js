import { rubSunDrawing, wheelchairGuideEditor } from './interactions.js'

const painter = '阿澈 · 36 岁'
const xiaoyu = '小宇 · 36 岁'
const passenger = '坐轮椅的老奶奶'
const zhou = '拎便当的老头'

export async function night2(game) {
  const {
    actor, enter, leave, cut, shot, clock, say, sound, sfx, hold,
    picture, showPrint, putAway, memories, rain, rainLevel, setAmbientMusic
  } = game

  // Seamless continuation right from the cliffhanger at the end of Night 1!
  memories.setNightWindowOpen(false, 0)
  memories.cableTags.visible = true
  memories.brassDish.visible = true
  rain.drops.visible = true
  game.props.power(false)
  rain.syncAudio = () => rainLevel(0.09)
  rain.syncAudio()
  setAmbientMusic('night')

  clock('10.16', '00:28', '距关店还有 6 天', '朝夕便利店 · 24H', '冤家路窄')
  actor('visitor', 'first', 'choke')
  actor('adult', 'second', 'doubt')
  shot('two', true)

  // === 3 秒无缝开吵！直接接上第一夜阿澈认出小宇 ===
  await say(xiaoyu, '等等——合着当年我八岁那晚，穿着灌满水的雨鞋在这儿干坐七个小时，就是因为你小子拉着我妈袖口死活不撒手？！', '阿澈脸一下涨红了')
  await say(painter, '我那时候也才八岁啊！我爸妈在高速上出车祸送进来抢救，病房黑漆漆的，我一松手就怕他们回不来了……', [
    '劝一句：「行了，你俩当年都是八岁小孩」',
    '看热闹：「小宇，人家可找了阿姨二十八年呢」'
  ])

  await say(xiaoyu, '行行行，算你当时吓坏了。可你大半夜淋着大雨、背这么大个画筒跑来老街干嘛？', '阿澈泄了气，把画筒往柜台上一放')
  actor('visitor', 'first', 'sad')
  shot('close')
  await say(painter, '别提了！街道办找我给老街拆迁班车站画告别墙画。刚才甲方打电话把我骂了一顿，说我画的都是些老房子、大太阳，太土、没高级感，让我明天换稿，不然就滚蛋！', '他从画筒里抽出一张皱巴巴的旧画纸')
  await say(painter, '我连当年出院画给阿姨的原稿都带在身边找灵感，结果人家说土得掉渣……算了，扔了吧！', '一把拦住他，接过那张旧画')

  // === 触感反转 1：正面爆笑「长着两只脚的黄太阳」，背面拓印出妈妈 28 年前的回信！===
  memories.sunDoodle.visible = true
  shot('wallet')
  await rubSunDrawing()

  shot('two')
  actor('adult', 'second', 'happy')
  await say(xiaoyu, '噗哈哈哈哈！等会儿！你画这颗长着两条腿、站起来又蹲下去的黄太阳……画的是我？！', '阿澈理直气壮地指着窗外')
  actor('visitor', 'first', 'happy')
  await say(painter, '废话！那晚阿姨指着街对面说，有颗小太阳在等她回家！我贴着病房玻璃死盯半宿，只看见一团黄雨衣一会儿冒头、一会儿消失，全靠盯着你才熬过那一夜！', '小宇笑得直拍柜台')
  await say(xiaoyu, '那是因为玻璃起雾了！我踮着脚拿袖口擦雾，擦累了就蹲下去歇会儿！……不过背面这行字，真是我妈的笔迹。', '气氛彻底从火药味变成老友重逢')

  await say(painter, '她真的叫我「阿澈小画家」……还让我多画点亮堂的画。妈的，什么狗屁甲方高级感！明早我就在你店门口，给老街坊画一块最亮堂的班车指路墙画！', '约定明天傍晚来验收')

  // === 次日晚：现实打脸高潮（轮椅视角顿悟！）===
  await cut('第二天晚上 · 墙画完工', () => {
    rain.drops.visible = false
    rain.syncAudio = () => rainLevel(0.02)
    rain.syncAudio()
    clock('10.16', '20:30', '距关店还有 6 天', '老街班车站', '墙画完工')
    actor('visitor', 'first', 'happy')
    actor('adult', 'rightCounter', 'happy')
    shot('highSign', true)
  })

  await say(painter, '大功告成！巨幅灯塔配海浪，这回甲方总挑不出毛病了吧？小林，拿你柜台那台老拍立得帮我拍张完工照交差！', '刚举起相机，自动门滑开了')

  shot('arrival')
  await enter('reader', 'door', 'sad', 1200)
  shot('highSign')
  await say(passenger, '小伙子，麻烦问一嘴……明早去新街区的搬家班车，到底从哪边开始排队呀？我推着轮椅在门口绕了两圈，愣是没找见牌子。', '阿澈愣住了')
  actor('visitor', 'first', 'doubt')
  await say(painter, '奶奶，就在您正前方墙上呀！那么大一幅蓝色海浪指着门口呢——', '试着蹲下来，用老奶奶的高度看一眼')

  // === 触感反转 2：真实把 3D 镜头压低到 0.88 米，一眼看见痛点！===
  const chosenStyle = await wheelchairGuideEditor({
    onHeightToggle: low => {
      shot(low ? 'wheelchair' : 'highSign')
    },
    onSelectStyle: style => {
      memories.guideWave.visible = style === 'wave'
      memories.guideTape.visible = style === 'tape'
    }
  })

  memories.guideWave.visible = chosenStyle === 'wave'
  memories.guideTape.visible = chosenStyle === 'tape'

  shot('wheelchair')
  if (chosenStyle === 'wave') {
    await say(painter, '靠……站着看气派得要命，坐到轮椅高度一看，全被门口大家堆的搬家纸箱挡死了！把海浪一路画低到地面，浪尖直接指着车门——这才是真正给坐车的人画的画！', '老奶奶笑着拍手')
  } else {
    await say(xiaoyu, '少听甲方瞎指挥！拿我工具包里的亮黄色绝缘胶带，沿着地板直接铺一条发光路线！低头一眼就看见，谁也挡不住！', '老奶奶笑着拍手')
  }

  actor('reader', 'door', 'happy')
  await say(passenger, '哎哟这回清清楚楚啦！明早不用怕找不到队尾了，谢谢你们几个好孩子！', '送老奶奶出门')
  await leave('reader', 1000)

  // === 爽感收尾：低角度拍立得完工照直接交差！===
  shot('wheelchair')
  await say(painter, '小林，就蹲这个高度按快门！管他什么甲方，我今天就交这张满地都是纸箱、球鞋和低处路标的完工照！', '举起相机取景拍照')
  await picture([0.65, 0.78, 2.35], [-0.45, 0.42, 3.35], '低角度拖动取景，拍下这条人人都能看见的路')
  showPrint('new')
  await say('完工照发给了街道办', '五分钟后街道办主任直接回电：“这才是老街坊要的设计！那个挑刺的审美顾问我已经换了，尾款今晚打给你！”', '把照片收好，俩人击掌大笑')
  putAway()

  shot('two')
  actor('visitor', 'first', 'happy')
  actor('adult', 'rightCounter', 'happy')
  await say(xiaoyu, '哈哈哈可以啊大画家！对了，那幅「长脚小太阳」贴小林柜台边吧，我拿手机拍张锁屏——', '阿澈一把抢过手机')
  await say(painter, '喂！你干嘛把我右下角的署名给裁了？！给我缩回来！', '正笑闹着，玻璃门突然被人用力推开！')

  // === 短剧级下集钩子：无缝引出第三夜周伯拍桌质疑！===
  await leave('visitor', 750)
  await leave('adult', 750)
  shot('arrival')
  await enter('elder', 'counter', 'doubt', 950)
  shot('adult')
  sfx('switch')
  await say(zhou, '老板！你门口刚贴的「手作便当 · 第二份半价」——我拎手里怎么觉得第二盒轻飘飘的？！你小子是不是把肉偷偷减了一半？！', '周伯把两盒便当重重拍在收银台上')
  sound('end')

  return {
    item: chosenStyle === 'wave' ? '蓝海浪地标' : '黄胶带地标',
    style: chosenStyle,
    ending: '当年霸占我妈的，就是你？',
    note: '二十八年前隔街相望的两个孩子终于笑骂和解。\n蹲到 0.88 米的高度，才画出了真正亮堂的路标；而柜台前，一场关于「第二份半价」的风波刚拉开序幕……'
  }
}
