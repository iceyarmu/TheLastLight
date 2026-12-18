import { luggageScaleCheck, bentoTasteAndSmile } from './interactions.js'

const zhou = '周伯'
const aqing = '阿晴 · 24 岁'
const singer = '背吉他的老头'

export async function night3(game) {
  const {
    say, cut, shot, clock, sound, sfx, actor, enter, leave, phone, hold,
    memories, rain, rainLevel, setAmbientMusic
  } = game

  // Seamless continuation from Night 2's cliffhanger!
  memories.setNightWindowOpen(false, 0)
  rain.drops.visible = false
  game.props.power(false)
  rain.syncAudio = () => rainLevel(0.02)
  rain.syncAudio()
  setAmbientMusic('night')

  clock('10.17', '20:40', '距关店还有 5 天', '手作便当 · 第二份半价', '当面过秤')
  actor('elder', 'counter', 'doubt')
  shot('adult', true)

  // === 3 秒爆笑打脸开局：周伯怀疑缺斤短两，当面拿秤验货！===
  await say(zhou, '别笑！拆迁前清仓搞「第二份半价」，十家店里有九家偷工减料！把你柜台边那把台秤拿出来，今天当着我的面称！', '笑着把两盒便当放上台秤')

  await luggageScaleCheck()

  actor('elder', 'counter', 'happy')
  shot('adult')
  await say(zhou, '……好吧，照烧鸡腿 480 克，番茄炒蛋 480 克，换个方向还是 480 克。算你小子实在！', '收完钱，周伯只拿走了鸡腿饭')
  await say(zhou, '鸡腿饭先帮我热着，我去路口交个搬家行李，二十分钟回来拿。至于这盒番茄炒蛋……我付过钱了，留这儿，谁爱吃给谁吃吧。', [
    '「周伯，您平时不是每晚都带两盒回家吗？」',
    '「这盒番茄炒蛋您怎么今天不带了？」'
  ])

  // === 笑声转扎心：老伴走了三年，最怕吃酸的人却买了三年番茄 ===
  actor('elder', 'counter', 'sad')
  shot('close')
  await say(zhou, '桂英走了整三年了。这三年我每晚买两盒，回家往桌上一摆、两双筷子一磕，听见那声动静我才敢按开客厅灯。吃不下的番茄炒蛋，第二天带去厂里当午饭。', '原来您特别爱吃番茄？')
  actor('elder', 'counter', 'happy')
  await say(zhou, '屁！我这辈子最怕吃酸！结婚四十年，番茄全是她抢着吃。下周就搬新街区了，总得学着一个人开灯……要是真有人领了这盒饭，麻烦你在米饭上摆两颗豌豆、一条海苔笑脸，桂英以前给我带饭就爱这么摆。', '答应周伯，送他去交行李')

  shot('arrival')
  await leave('elder', 950)

  // === 第二重现实冲突：被黑心饭店白嫖的姑娘，强装开心给妈报平安 ===
  await cut('十分钟后 · 门铃轻响', () => {
    clock('10.17', '20:52', '距关店还有 5 天', '已付便当 × 1', '等待有缘人')
    shot('arrival', true)
  })
  await enter('girl', 'counter', 'sad', 1100)
  shot('adult')
  await say(aqing, '老板，能借座机打一分钟电话吗？我手机刚才摔黑屏了，我妈说今晚必须给她报个平安。', '把听筒递过去')

  phone('held')
  actor('girl', 'counter', 'listen')
  sound('dial')
  shot('phone')
  await say('阿晴 · 强忍着哽咽装开心', '妈！我安顿好啦！新街区那家大饭店留我当厨师啦，包吃住！今晚大厨还请我吃了番茄炒蛋，可香了，你别操心，早点睡啊！', '她挂断电话，眼泪一下掉下来')

  phone('rest')
  actor('girl', 'counter', 'sad')
  shot('close')
  await say(aqing, '不好意思借用你电话……那个，三块钱，能买一个冷馒头吗？', '你把周伯留下的番茄炒蛋推到她面前')
  await say(aqing, '免费送的？不行不行我不要！我今天刚被黑心老板白嫖了三天试工，一分钱工钱没给，还骂我做大锅菜没数把我赶了出来……我已经够狼狈了，不能再白吃人家的饭！', [
    '激她：「谁说白吃？老顾客嫌这盒酸味不对，你是厨师，帮我调一下味！」',
    '诚恳说：「这是老街坊付过钱拜托我找人吃掉的，不吃真倒垃圾桶了。」'
  ])

  actor('girl', 'counter', 'happy')
  await say(aqing, '嫌酸味不对？！拿来我尝尝！你们店里有锅吗？……只有微波炉和白糖？行！给我找两个一模一样的杯子，今天我偏要证明我做菜有数！', '拿出杯子、白糖和热腾腾的米饭')

  // === 触感交互 2：双杯加糖对比 + 微波炉“叮！” + 亲手点豌豆摆海苔笑脸 ===
  shot('warmer')
  await bentoTasteAndSmile()

  // === 爽感反转高潮：周伯折返盲测 + 霸气包场 13 份订单！===
  shot('arrival')
  actor('girl', 'second', 'happy')
  await enter('elder', 'first', 'normal', 950)
  shot('two')
  await say(aqing, '大爷您回来正好！闭上眼盲测一下——左杯我加了一撮糖去酸，右杯是原味，您评评哪杯好吃！', '周伯闭上眼各尝了一口')
  actor('elder', 'first', 'happy')
  await say(zhou, '右杯。', '阿晴愣住了')
  await say(aqing, '啊？右杯没放糖，偏酸呀，大爷您这么爱吃酸番茄吗？', '周伯看着米饭上的笑脸，眼圈微微发红')
  await say(zhou, '我不爱吃酸……可这股味儿，我吃了三年，闭着眼都认得。姑娘，你这米饭上的笑脸，摆得真俊。', '周伯直接把最大块照烧鸡腿夹进阿晴碗里')

  await say(zhou, '别听那黑心饭店瞎扯淡！我厂里十一个搬家老伙计，今晚刚把宿舍锅全交了，明晚都没口热乎饭吃。你敢不敢借小林的保温柜，明晚给我们做番茄炒蛋？按市价结账，现钱！', '阿晴激动得掏出纸笔算账')
  await say(aqing, '您加上十一位工友，一共十二份——', '周伯伸手点点她鼻子')
  actor('girl', 'second', 'happy')
  await say(aqing, '十三份！算上我一份！小林师傅，你这台保温柜我借用几天，明晚准时出锅！', '点亮店里的暖黄保温柜')

  memories.warmer.visible = true
  shot('warmer')
  sfx('warm')
  clock('10.17', '21:35', '距关店还有 5 天', '保温柜已启用', '明日订餐 13 份')
  await say('热气腾腾的便利店', '周伯在楼道里回完十二个工友改口味的消息，头一回没靠两盒饭，自然而然推门按亮了屋里的灯。', '正准备收工，门铃猛地响了一声！')

  // === 短剧级下集钩子：顾川怒摔磁带进垃圾桶，阿晴当场认出神曲！===
  await leave('elder', 750)
  shot('arrival')
  await enter('singer', 'first', 'sad', 950)
  shot('two')
  sfx('switch')
  await say(singer, '老板，借你门口垃圾桶用一下！——唱了一辈子破歌屁用没有，拆迁前全扔了眼不见心不烦！', '老头狠狠把一盘裂了角的旧磁带扔进纸篓')
  await say(aqing, '大爷等一下！这磁带盒子上写着……《留一盏灯》？！', '阿晴一把从垃圾桶捡起磁带，声音直接拔高！')
  actor('girl', 'second', 'shock')
  await say(aqing, '词曲「顾川」？！您就是顾老师？！这首歌……我小时候在老街住院怕黑，整条街的护士和小孩都在唱啊！！', '沧桑老头猛地僵在门口')
  sound('end')

  return {
    item: '十三份订餐单',
    ending: '第二份，凭什么半价？',
    note: '两盒便当分毫不差 480 克，一场误会换来了十三份热饭和亮起的保温柜。\n而被狠狠扔进垃圾桶的那盘旧磁带，竟然藏着全街都会唱的旋律……'
  }
}
