import { box, cyl, face, group, print, shadow, word } from './art.js'
import { tap } from './sound.js'

// The same tea and notebook pass from the architect to his daughter.
function counterObjects(scene) {
  const root = group(scene, 1.55, .935, 1.26)
  const tea = group(root, .29, 0, -.075)
  tea.rotation.y = Math.PI - .17
  cyl(tea, 0x924312, 0, .113, 0, .064, .219)
  cyl(tea, 0xa85714, 0, .238, 0, .034, .037, .064)
  cyl(tea, 0xfcdd92, 0, .257, 0, .036, .01)
  cyl(tea, 0x20493f, 0, .275, 0, .038, .031)
  cyl(tea, 0xffeabc, 0, .128, 0, .065, .137)
  for (const y of [.032, .047, .207, .217]) cyl(tea, 0x713109, 0, y, 0, .065, .005)
  const label = print(228, 300, c => {
    c.fillStyle = '#ffe7b7'
    c.fillRect(0, 0, 228, 300)
    c.fillStyle = '#235545'
    c.fillRect(0, 0, 228, 60)
    word(c, '朝 夕 茶 房', 114, 31, 31, '#fff3d3')
    word(c, '乌龙', 114, 129, 83, '#295043', 'KaiTi')
    word(c, 'OOLONG', 114, 196, 33, '#703e26', 'Georgia')
    word(c, '无 糖', 114, 256, 39, '#b24f31')
  })
  face(tea, label, 0, .128, .065, .099, .136)
  shadow(tea, 0, .001, 0, .26, .29)

  const book = group(root, 0, 0, -.025)
  book.rotation.y = Math.PI + .13
  box(book, 0x2e5650, 0, .02, 0, .271, .036, .312)
  box(book, 0xe0c697, .01, .02, .005, .255, .025, .309)
  box(book, 0xd37836, .08, .033, .125, .018, .002, .15)
  const cover = print(440, 512, c => {
    c.fillStyle = '#2c5550'
    c.fillRect(0, 0, 440, 512)
    c.strokeStyle = '#d8bc7a'
    c.lineWidth = 3
    c.strokeRect(36, 21, 378, 470)
    word(c, '随  身  记', 221, 138, 62, '#fae2a2', 'KaiTi')
    word(c, '建 筑 手 稿', 221, 210, 31, '#fae2a2')
    c.strokeRect(152, 302, 138, 109)
    for (let i = 1; i <= 3; i++) {
      c.strokeRect(152 + i * 34, 302, 1, 109)
    }
  })
  face(book, cover, 0, .039, 0, .27, .312).rotation.x = -Math.PI / 2
  box(book, 0xa05625, -.123, .041, 0, .011, .005, .312)
  shadow(book, 0, .001, 0, .56, .58)
  tea.visible = book.visible = false

  function dispose() {
    // Art primitives share materials and unit geometries with the store.
    root.removeFromParent()
    for (const material of [label, cover]) {
      material.map.dispose()
      material.dispose()
    }
    root.traverse(m => {
      if (m.geometry?.type === 'CylinderGeometry') m.geometry.dispose()
    })
  }
  return {tea, book, dispose}
}

// This little elevation is printed on the inside of the notebook's cover.
// The second chair only appears when the player completes the pencil line.
function drawPlan(canvas, completed) {
  const c = canvas.getContext('2d')
  c.lineWidth = 3
  c.strokeStyle = '#305c65'
  c.fillStyle = '#315460'
  c.fillRect(0, 0, 850, 326)
  c.strokeStyle = '#52737b'
  c.lineWidth = 1
  c.beginPath()
  for (let x = 0; x < 850; x += 25) {
    c.moveTo(x, 0)
    c.lineTo(x, 326)
  }
  for (let y = 0; y < 326; y += 25) {
    c.moveTo(0, y)
    c.lineTo(850, y)
  }
  c.stroke()
  const ink = '#e7e7c9'
  const pencil = '#ffb87d'
  c.strokeStyle = ink
  c.lineWidth = 2
  c.strokeRect(22, 19, 806, 286)
  c.strokeRect(53, 47, 540, 203)
  c.strokeRect(59, 53, 528, 191)
  c.strokeRect(87, 144, 472, 11)
  c.strokeRect(99, 155, 8, 89)
  c.strokeRect(542, 155, 8, 89)
  c.strokeRect(176, 52, 6, 91)
  c.strokeRect(463, 52, 6, 91)
  c.strokeRect(609, 47, 196, 202)
  c.strokeRect(609, 140, 196, 45)
  c.strokeRect(300, 88, 20, 33)
  c.strokeRect(306, 80, 8, 8)
  c.strokeRect(300, 121, 20, 22)
  c.beginPath()
  c.moveTo(516, 73)
  c.lineTo(487, 103)
  c.moveTo(529, 80)
  c.lineTo(500, 110)
  c.stroke()
  function chair(x) {
    c.strokeRect(x - 42, 176, 84, 10)
    c.strokeRect(x - 5, 186, 10, 50)
    c.strokeRect(x - 30, 236, 60, 8)
  }
  chair(246)
  c.strokeStyle = pencil
  if (!completed) c.setLineDash([6, 6])
  chair(400)
  c.setLineDash([])
  word(c, '朝夕便利店', 708, 76, 28, ink, 'KaiTi')
  word(c, '窗边座位详图', 708, 114, 25, ink, 'KaiTi')
  word(c, '设计　王工', 708, 164, 24, ink, 'KaiTi')
  word(c, '1998.07', 708, 216, 24, ink, 'Consolas')
  word(c, '原图', 246, 277, 25, ink, 'KaiTi')
  word(c, completed ? '小满补绘' : '留空', 400, 277, 25, pencil, 'KaiTi')
}

function openNotebook(game, greeting, tea, farewell) {
  const pages = [
    {
      date:'3 月 1 日',
      entry: greeting === 0
        ? '今天换了个店员。明明只要说句“欢迎光临”，偏问我窗边冷不冷。\n我坐了那么些年，头一回伸手摸摸，果然有点漏风。'
        : '今天换了个店员。收钱时没催我，帮我把硬币一枚枚排好，正面朝上。\n小满小时候也爱这么排，最大的摆头一个。'
    },
    {
      date:'3 月 8 日',
      entry: tea === 0
        ? '我还没开口，那瓶乌龙就推到我面前了。常温，无糖。\n我原以为，退休以后，只有家里那台烧水壶还认得我。'
        : '小林认得我，茶倒是给拿错了。\n他说“下次记住了”。我们说好了，下次。'
    },
    {
      date:'3 月 15 日',
      entry: farewell === 0
        ? '今天一整天都没跟人说话。\n小林隔着柜台喊我“王工”。我走出去好远，又把这两个字默念了一遍。\n幸好今天是星期三。'
        : '今天一整天都没跟人说话。\n小林叫我下星期三还来。我说，好。\n在去车站的路上，又大声说了一次，好。'
    },
    {
      date:'3 月 22 日',
      entry:'住院第一周。八点五十，我练习了一遍“喂”。\n往常都是去店里，说过几句话才敢接小满的电话。\n一个人待久了，嗓子一开口就哑。怕她听了担心。'
    }
  ]

  return game.puzzle('王工的随身记','沿着茶渍翻到最后一页。', (root, done) => {
    root.innerHTML = `
      <style>
        .wed-notes {max-width:590px;margin:auto;color:#35464b;text-align:left}
        .wed-notes article {position:relative;border-left:12px solid #244b49;border-radius:3px 9px 9px 3px;
          background:linear-gradient(90deg,#ab906655,#eeddb533 6%,transparent 8%),#f8e9c8;
          padding:clamp(16px,4vw,32px);box-shadow:0 4px #b9a283,0 7px #ead8b5,0 12px #264a46;isolation:isolate}
        .wed-notes article:after {content:"";position:absolute;right:7%;bottom:7%;width:20%;aspect-ratio:1;z-index:-1;
          border:4px solid #ad683422;border-bottom:7px solid #ad683435;border-radius:50%;transform:rotate(40deg)}
        .wed-notes header {display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #40555059;
          font:14px Georgia,serif;letter-spacing:.06em;padding-bottom:10px;color:#25555e}
        .wed-notes header b {font:24px KaiTi,STKaiti,var(--serif)}
        .wed-notes p {white-space:pre-line;margin:14px 0 4px;font:clamp(18px,2.4vw,22px)/1.75 KaiTi,STKaiti,var(--serif);
          min-height:8.75em;background:repeating-linear-gradient(transparent 0 calc(1.75em - 1px),#4e70622e calc(1.75em - 1px) 1.75em)}
        .wed-notes canvas {position:static;height:auto;width:100%;margin:16px 0 6px}
        .wed-notes footer {display:flex;gap:10px;align-items:center;justify-content:space-between;margin:32px 0 5px}
        .wed-notes footer span {color:#dacead;font:15px Georgia,serif}
        .wed-notes footer button {background:#ffdfac;color:#203848;padding:11px 18px;border-radius:5px;font-size:15px;min-height:44px}
        .wed-notes footer button:first-child {background:none;color:#ffe5bd;border:1px solid #bca17f}
        .wed-notes footer button:disabled {opacity:.35;cursor:default}
        .wed-notes footer button:hover:enabled {background:#ffeac9;color:#243a45}
        .wed-notes small {font:16px/1.55 KaiTi,STKaiti,var(--serif)}
        @media(max-width:440px) {
          .wed-notes article {padding:14px;border-left-width:8px}
          .wed-notes header b {font-size:19px}
          .wed-notes header {font-size:12px}
          .wed-notes footer button {font-size:14px;padding:8px 10px}
        }
      </style>
      <div class="wed-notes">
        <article aria-live="polite">
          <header><b></b><span></span></header>
          <p></p>
          <canvas width="850" height="326" aria-label="窗边座位图，第二把椅子尚未描实"></canvas>
          <small></small>
        </article>
        <footer><button type="button">上一页</button><span></span><button type="button">下一页</button></footer>
      </div>`
    const article = root.querySelector('.wed-notes article')
    const canvas = article.querySelector('canvas')
    const text = article.querySelector('p')
    const caption = article.querySelector('small')
    const [prev, next] = root.querySelectorAll('.wed-notes footer button')
    let page = 0
    let traced = false
    function render() {
      const drawing = page === pages.length
      prev.disabled = page === 0
      next.textContent = drawing ? (traced ? '取出图纸' : '描出第二把椅子') : '下一页'
      root.querySelector('.wed-notes footer span').textContent = (page+1)+' / '+(pages.length+1)
      article.querySelector('b').textContent = drawing ? '封底夹页' : pages[page].date
      article.querySelector('header span').textContent = drawing ? '1998 · 初稿' : '2034　星期三'
      canvas.hidden = caption.hidden = !drawing
      text.hidden = drawing
      if (drawing) {
        drawPlan(canvas, traced)
        canvas.setAttribute('aria-label', traced ? '小满补上了第二把椅子' : '窗边座位图，第二把椅子尚未描实')
        caption.textContent = traced
          ? '两张凳子挨得很近，刚好够两个人一起看雨。'
          : '小满，右边这把一直没描。爸爸答应过你，这张图咱俩一块儿画完。'
      } else {
        text.textContent = pages[page].entry
      }
      article.animate([{transform:'perspective(700px) rotateY(-9deg)',opacity:.75},{transform:'none',opacity:1}], {duration:250})
    }
    prev.onclick = () => {
      if (page > 0) {
        tap(.08)
        page--
        render()
      }
    }
    next.onclick = () => {
      tap(.08)
      if (page < pages.length) page++
      else if (!traced) traced = true
      else return done(true)
      render()
    }
    render()
  })
}

export async function night5(game) {
  const {scene, actor, shot, clock, cut, say, sound, hold, memory} = game
  const props = counterObjects(scene)
  const visitor = '常来的先生'
  const architect = '王工'
  const reader = '小满'
  const desk = '店员 · 小林'
  const hasSong = memory?.[4]?.item === '磁带'
  const familiarWindow = Boolean(memory?.[2])

  try {
    await cut('第五夜　·　星期三的陌生人', () => {
      clock('2034.03.01','20:43','星期三')
      shot('empty')
    })
    sound('door')
    actor('regular','aisle')
    shot('arrival')
    await say(visitor,'打扰一下，窗边那张桌子刚擦过？我带了报纸，可以垫一下。','把抹布收起来')
    actor('regular','counter')
    shot('adult')
    props.tea.visible = true
    await say(visitor,'一瓶乌龙。无糖，常温。零钱在这儿，您数数。','收下零钱')
    const greeting = await say(desk,'他用指甲一点点抠出钱包夹层的硬币。',['问问窗边冷不冷','帮他把硬币排好'])
    actor('regular','counter','happy')
    await say(visitor, greeting === 0
      ? '我摸摸看。哟，有点风。右边那道窗缝，早晚得再打一圈胶。'
      : '哎，你也把最大的排在前头。我闺女小时候说，这是小鸭子跟着妈妈过马路。','递给他乌龙茶')
    props.tea.visible = false
    actor('regular','seat')
    shot('pair')
    await say(visitor,'八点四十三。好，还够坐一刻钟。','借给他一支笔')
    await say(desk,'他在本子上画了两三笔。八点五十八分，准时起身。','把笔放回原处')

    await cut('七天后　·　还是这个点', () => {
      actor('regular','aisle')
      clock('2034.03.08','20:43','星期三')
      shot('arrival')
    })
    sound('door')
    const tea = await say(desk,'他还在门口收伞。趁他进来前，替他拿一瓶。',['常温无糖乌龙','冰镇蜂蜜绿茶'])
    actor('regular','counter','happy')
    shot('adult')
    if (tea === 0) {
      props.tea.visible = true
      await say(visitor,'我还没说呢！这店一天多少人进来，你还能记住我？','告诉他，你认得那本绿本子')
    } else {
      await say(visitor,'绿茶是我闺女爱喝的。我嘛，还是常温无糖乌龙。','换一瓶，答应下次记住')
      props.tea.visible = true
    }
    props.book.visible = true
    await say(visitor,'给你看。窗边那张桌子，八十五公分高。连靠墙那一指宽的缝，我都能背出来。','问他怎么这么熟')
    shot('wallet')
    await say(visitor,'我画过这家店的图纸。工地上的人管我叫王工。','请他在本子上签个名')
    shot('close')
    actor('regular','counter','sad')
    await say(architect,'王工……退休以后，人家都喊我老王了。','看看墙上的钟')
    actor('regular','counter')
    await say(architect,'都八点五十八了。笔我还你。下礼拜见！','替他扶一下门')

    await cut('又一个星期三', () => {
      clock('2034.03.15','20:43','老位置')
      props.book.visible = false
      actor('regular','counter')
      shot('adult')
    })
    sound('door')
    await say(architect,'今天还没开口，茶又放好了。小林，你这记性！','把常温乌龙递给王工')
    props.tea.visible = false
    actor('regular','seat')
    shot('pair')
    await say(architect,'借根铅笔。我再画一遍窗边。第三把椅子得往左挪半格，避开窗框。','陪他看一会儿雨')
    shot('window')
    await hold(530)
    clock('2034.03.15','20:58','一刻钟到了')
    actor('regular','aisle')
    shot('arrival')
    const farewell = await say(desk,'他合上本子。门一开，一阵凉风吹进来。',['王工，路上慢点儿','下星期三还来啊'])
    actor('regular','aisle','happy')
    await say(architect, farewell === 0 ? '……哎！' : '好！','目送他过马路')

    await cut('三月二十二日　·　雨没停', () => {
      actor('regular',null)
      clock('2034.03.22','20:43','星期三')
      props.tea.visible = true
      shot('milk')
    })
    await say(desk,'常温。无糖。','再等一刻钟')
    clock('2034.03.22','20:58','空座位')
    shot('empty')
    await hold(890)
    await say(desk,'八点五十八分。门一次也没有响。','把茶放回货架')
    props.tea.visible = false

    await cut('一年后　·　春分前夕', () => {
      clock('2035.03.14','20:43','星期三')
      actor('reader','counter')
      shot('adult')
    })
    sound('door')
    await say('年轻女人','你好。能给我一瓶乌龙吗？常温，无糖。','从身后取出一瓶')
    props.tea.visible = true
    await say('年轻女人','我叫王小满。你是不是……每星期三，都会把茶摆在这儿？','问她是不是王工的女儿')
    actor('reader','counter','sad')
    await say(reader,'嗯。去年三月他住院，后来就没能回来。整理东西的时候，我找到一本这个。','接过那本绿皮本子')
    props.book.visible = true
    shot('wallet')
    await say(reader,'后面几十页都是星期三。你陪我读几页好不好？','翻开有茶渍的那页')
    await openNotebook(game,greeting,tea,farewell)

    shot('close')
    await say(reader,'我每个星期三，晚上九点给他打电话。','等她慢慢说')
    await say(reader,'我一问他在哪儿，他就说，“刚跟朋友说完话，正往家走呢。”','回想八点五十八分')
    await say(reader,'有一次我听见你们的门铃。我还说呢，爸，怎么你们的聚会都在便利店啊。','递给她纸巾')
    await say(reader,'爸说，你们店有个朋友，' + (farewell === 0 ? '还肯叫他一声王工。' : '每回走都约他下个礼拜三再来。'),'把乌龙茶拧开')
    shot('adult')
    await say(reader, hasSong
      ? '你这儿也有顾川老师的磁带！小时候，每周三爸都在窗边等我上完顾老师的音乐课。'
      : '小时候，每周三爸都在窗边等我上完音乐课。教我唱歌的顾川老师，有时也会来坐一会儿。','再看看图纸上的两把椅子')
    if (familiarWindow) {
      await say(reader,'爸说他给一个叫阿澈的孩子改过画，给窗边添了把椅子。自己这张，倒一直等我来添。','把铅笔递给她')
    }
    actor('reader','counter','happy')
    await say(reader,'我六岁的时候答应他，会跟他一起画一座房子。今天算不算交了作业？','请她在图纸上签名')
    const signature = await say(reader,'你说，设计人那一栏，怎么填好？',['王工和小满','星期三的客人'])
    const credit = signature === 0 ? '王工和小满' : '星期三的客人'
    await say(reader,'那就写“'+credit+'”。图纸留在这里吧。谁要改这家店，得替我留着这两个位子。','收好原图，把本子还给她')
    props.book.visible = props.tea.visible = false
    actor('reader','seat','happy')
    shot('pair')
    clock('2035.03.14','20:58','窗边')
    await say(reader,'小林，今天你几点下班？','问她怎么了')
    await say(reader,'还有两分钟才到九点。我想……先跟朋友说会儿话。','拉过她旁边的椅子')
    sound('end')
    return {
      item:'图纸',
      note:'窗边多了一把椅子。设计人写着“'+credit+'”。',
      credit, greeting, tea, farewell
    }
  } finally {
    props.dispose()
    actor('regular',null)
    actor('reader',null)
  }
}
