import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {texture, word} from './art.js'
import {bell} from './sound.js'

const ingredients = ['米饭', '番茄炒蛋', '青菜']

// The tray on the counter and the close-up use the same illustration.
function paintBento(c, parts, chicken = false) {
  const shape = (color, x, y, w, h, radius) => {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, y, w, h, radius)
    c.fill()
  }
  const dot = (color, x, y, rx, ry, angle = 0) => {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
    c.fill()
  }
  shape('#271c20', 0, 0, 600, 360, 38)
  shape('#b94632', 6, 5, 588, 345, 33)
  shape('#662921', 13, 12, 574, 330, 30)
  shape('#301e22', 24, 22, 248, 307, 21)
  shape('#301e22', 285, 22, 291, 210, 20)
  shape('#301e22', 285, 245, 291, 84, 20)
  if (parts.includes('米饭')) {
    shape('#eacf97', 31, 29, 234, 291, 25)
    for (let i = 0; i < 17; i++) {
      for (let j = 0; j < 20; j++) {
        const x = 45 + i * 13 + Math.cos(i * j) * 4
        const y = 44 + j * 13.6 + Math.sin(i * 8 + j) * 5
        dot(['#ffefcf', '#fff8ea', '#f7e1bb'][(i + j) % 3], x, y, 12, 7, i * 7 + j * 31)
      }
    }
    // Two peas and a bent strip of nori.
    for (const x of [109, 187]) {
      dot('#2a3d2a', x, 156, 10, 13)
      dot('#a4b763', x - 3, 151, 3, 4)
    }
    c.beginPath()
    c.arc(148, 168, 42, .48, 2.66)
    c.lineWidth = 8
    c.lineCap = 'round'
    c.strokeStyle = '#34452b'
    c.stroke()
  }
  if (parts.includes('番茄炒蛋')) {
    shape('#a93c26', 292, 29, 277, 194, 22)
    if (chicken) {
      for (let i = 0; i < 5; i++) {
        c.save()
        c.translate(320 + 54 * i, 129)
        c.rotate(.18)
        shape('#75321f', -27, -87, 60, 177, 25)
        shape('#c97136', -26, -85, 49, 164, 22)
        for (let j = 0; j < 5; j++) dot('#facc72', -16 + j * 6, Math.cos(i + j) * 64, 3, 7, j)
        c.restore()
      }
    } else {
      for (let i = 0; i < 7; i++) {
        for (let j = 0; j < 5; j++) {
          const x = 321 + i * 37 + 6 * Math.cos(j)
          const y = 54 + j * 36 + 6 * Math.sin(i)
          const red = (i + j * 2) % 4 < 2
          dot(red ? '#da4728' : '#e99a29', x, y, 31, 24, i + j)
          dot(red ? '#f55c31' : '#ffd55b', x - 2, y - 6, 28, 17, i + j)
          dot(red ? '#ffb46b' : '#ffed93', x - 5, y - 14, 15, 5, i + j)
        }
      }
      for (let i = 0; i < 17; i++) {
        dot('#529350', 431 + 110 * Math.sin(i * 3.4), 126 + 77 * Math.cos(i * 7), 6, 13, i)
      }
    }
  }
  if (parts.includes('青菜')) {
    for (let i = 0; i < 9; i++) {
      dot('#46733c', 318 + 29 * i, 288, 25, 34, -.38)
      dot('#78ab4b', 316 + 29 * i, 279, 20, 23, -.38)
      dot('#b6d876', 320 + 29 * i, 285, 3, 21, -.38)
    }
    for (const x of [357, 500]) {
      for (let i = 0; i < 5; i++) {
        const angle = i * 2 * Math.PI / 5
        dot('#ff9542', x + 13 * Math.cos(angle), 285 + 13 * Math.sin(angle), 12, 12)
      }
      dot('#ffcd69', x, 285, 8, 8)
    }
  }
}

function createMeals(scene) {
  const root = new THREE.Group()
  root.position.set(1.56, .934, 1.24)
  root.rotation.y = Math.PI
  scene.add(root)

  function smallBox(parent, width, height, depth, color, y) {
    const item = new THREE.Mesh(
      new RoundedBoxGeometry(width, height, depth, 3, .013),
      new THREE.MeshStandardMaterial({color})
    )
    item.position.y = y
    parent.add(item)
  }

  function decal(parent, width, depth, y, map) {
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(width, depth),
      new THREE.MeshBasicMaterial({map, transparent: true})
    )
    label.rotation.x = -Math.PI / 2
    label.position.y = y
    parent.add(label)
  }

  function tray(chicken) {
    const meal = new THREE.Group()
    smallBox(meal, .326, .064, .193, 0x481e1a, .032)
    smallBox(meal, .346, .019, .21, 0x211b20, .064)
    decal(meal, .34, .204, .074, texture(600, 360, c => paintBento(c, ingredients, chicken)))
    meal.visible = false
    root.add(meal)
    return meal
  }
  const chicken = tray(true)
  const egg = tray(false)
  const coupon = new THREE.Group()
  root.add(coupon)
  decal(coupon, .232, .129, .002, texture(464, 258, c => {
    c.fillStyle = '#ffeabe'
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(464, 0)
    c.lineTo(464, 194)
    c.lineTo(400, 258)
    c.lineTo(0, 258)
    c.closePath()
    c.fill()
    c.clip()
    c.strokeStyle = '#b15334'
    c.lineWidth = 4
    c.setLineDash([12, 5])
    c.strokeRect(12, 12, 440, 234)
    word(c, '朝 夕 便 利 店', 232, 52, 30, '#8e482e')
    word(c, '便 当 券', 232, 127, 64, '#af4328')
    word(c, '2032.09.14   ·   001', 232, 204, 28, '#594630', 'Consolas')
  }))
  coupon.rotation.y = -.126
  coupon.visible = false

  function display(mode) {
    chicken.visible = mode === 'chicken' || mode === 'both'
    egg.visible = mode === 'egg' || mode === 'both'
    coupon.visible = mode === 'coupon'
    chicken.position.x = mode === 'both' ? -.192 : 0
    egg.position.x = mode === 'both' ? .192 : 0
  }

  function remove() {
    root.removeFromParent()
    root.traverse(obj => {
      if (!obj.isMesh) return
      obj.geometry.dispose()
      obj.material.map?.dispose()
      obj.material.dispose()
    })
  }
  return { display, remove }
}

function element(parent, tag, style, text = '') {
  const el = document.createElement(tag)
  el.style.cssText = style
  el.textContent = text
  parent.append(el)
  return el
}

function action(parent, text, onClick) {
  const button = element(parent, 'button', 'border:1px solid #ccae78;border-radius:5px;padding:.68em 1em;color:#ffdfa2;background:#102235;font-size:clamp(14px,2.5vw,17px)', text)
  button.onclick = onClick
  return button
}

function packLunch(root, done) {
  const parts = []
  const box = element(root, 'canvas', 'position:static;display:block;width:min(100%,48vh,450px);height:auto;margin:0 auto 1em;filter:drop-shadow(0 9px 9px #01080e77)')
  box.width = 600
  box.height = 360
  const c = box.getContext('2d')
  paintBento(c, parts)
  const bar = element(root, 'div', 'display:flex;flex-wrap:wrap;gap:.5em;justify-content:center')
  for (const food of ingredients) {
    const button = action(bar, food, () => {
      parts.push(food)
      button.disabled = true
      button.style.opacity = .48
      button.textContent = '✓ ' + food
      paintBento(c, parts)
      const notes = [392, 494, 587]
      bell([notes[parts.length - 1]], .19, .09)
      if (parts.length === ingredients.length) {
        bar.replaceChildren()
        const pack = action(bar, '包好便当', () => done())
        pack.style.background = '#ffdaa0'
        pack.style.color = '#3c2b24'
      }
    })
  }
}

function ledger(root, done, note) {
  const pages = [
    ['2035.09.14', '第一份', '番茄炒蛋一份。领餐人，晴。', note],
    ['2035.10.23', '第二份', '阿晴领了第一笔工钱。', '她买了两份，留下一份。'],
    ['2043.03.11', '第八百份', '晴记小馆开张。', '从今天起，每晚多煮一杯米。'],
    ['2062.09.14', '12,417 份', '二十七年，最后一本账。', '每一双筷子都有人拆开过。']
  ]
  const sheet = element(root, 'div', 'margin:0 auto 1.3em;max-width:440px;padding:1em 1.25em 1.3em;box-shadow:4px 5px #ceb589,8px 9px #a68d67;text-align:left;color:#56392d;background:#ffedc9;font:clamp(15px,2.5vw,21px)/1.8 KaiTi,serif')
  const bar = element(root, 'div', 'display:flex;justify-content:center')
  let page = 0
  const turn = action(bar, '往后翻', () => {
    if (page === pages.length - 1) return done()
    page++
    bell([587], .14, .07)
    render()
  })
  function render() {
    sheet.replaceChildren()
    const [date, count, detail, memo] = pages[page]
    element(sheet, 'div', 'font: .85em Consolas,monospace;letter-spacing:.07em;border-bottom:1px dashed #947252;padding-bottom:.65em', date)
    element(sheet, 'div', 'font-size:1.55em;color:#a8311d;margin:.24em 0', count)
    element(sheet, 'div', '', detail)
    element(sheet, 'div', '', memo)
    if (page === pages.length - 1) turn.textContent = '收起便当券'
    sheet.animate([{opacity:.5, transform:'translateX(8px)'}, {opacity:1, transform:'none'}], {duration:230})
  }
  render()
}

export async function night3(game) {
  const {say, cut, shot, clock, sound, actor, phone, puzzle, hold} = game
  const meals = createMeals(game.scene)
  const {display} = meals
  const old = '周伯'
  const young = '阿晴 · 22 岁'
  const chef = '阿晴 · 49 岁'
  const clerk = '店员 · 小林'

  try {
    await cut('第三夜　·　第二份半价', () => {
      clock('2032.09.14', '20:40', '周伯的老规矩')
      actor('elder', 'aisle')
      shot('arrival')
    })
    sound('door')
    await say(old, '小林，老规矩。一份照烧鸡腿，一份番茄炒蛋。筷子记得给两双。', '取出两盒便当')
    actor('elder', 'counter')
    display('both')
    shot('counter')
    const heat = await say('收银台', '今晚第二份半价。周伯从口袋里数出一把硬币，按面额排成三摞。', ['替他热两份', '问他热哪一份'])
    shot('adult')
    await say(old, heat === 0 ? '哎哎，番茄那盒别热。就热我的。' : '鸡腿，我这份。番茄那盒，放这儿就好。', '把鸡腿饭放进微波炉')
    display('egg')
    shot('camera')
    await say('微波炉 · 还剩 60 秒', '番茄炒蛋的盒盖起了一层雾。周伯拿指腹在上面抹出两只眼睛，弯弯的一张嘴。', '您爱人在家等您吃饭？')
    actor('elder', 'counter', 'sad')
    shot('close')
    await say(old, '桂英走了。今天……快三年了。', '把零钱推回去')
    await say(old, '别退。饭我是要买的。回去摆两份，钥匙一拧，我就敢开灯了。', '听他说完')
    await say(old, '吃不下的那份，我转天带去厂里当午饭。工友们都以为我特别爱吃番茄。', '您不爱吃吗？')
    actor('elder', 'counter', 'happy')
    await say(old, '我最怕酸！结婚四十年，番茄都归她。就今天，九月十四号，我们领的证。', '微波炉响了')
    bell([820, 820], .2, .085)
    display('both')
    shot('counter')
    await say(old, '刚才我看见门口写着能寄存。今天这份，想给一个跟我一样，到了饭点不想回家的人。', '沿着虚线撕下便当券的一角')
    display('coupon')
    shot('wallet')
    const message = await say(clerk, '这份钱先存着。等有人领了，咱们现做。券上不用写名字，您想留句话吗？', ['饭多了一份，帮我吃掉吧。', '靠窗有空位，坐一会儿吧。'])
    const note = message === 0 ? '饭多了一份，帮我吃掉吧。' : '靠窗有空位，坐一会儿吧。'
    shot('adult')
    await say(old, '对，就这么写。领饭的时候，您给米饭也摆个笑脸行吗？桂英以前给我带的饭，掀开盖子就有。', '在存根上画一个笑脸')
    await say(old, '还有……领走以后，能在存根上写个“吃完了”吗？', '答应他')
    display('chicken')
    shot('counter')
    await say('周伯 · 走到门口又折回来', '小林，少拿一双筷子吧。今晚一双就够了。', '替他收回一双')

    await cut('三年后　·　一通报平安的电话', () => {
      actor('elder', null)
      display('hide')
      clock('2035.09.14', '22:06', '夜班结束以后')
      actor('girl', 'counter', 'sad')
      shot('adult')
    })
    sound('door')
    await say(young, '能借电话吗？我手机没电了。我妈说，到了宿舍要给她报个平安。', '把听筒递过去')
    shot('phone')
    phone('held')
    actor('girl', 'counter', 'listen')
    sound('dial')
    await say('阿晴 · 压低声音', '妈，我到啦。后厨挺好的，管饭呢。今天吃了……', '她望向便当柜')
    shot('adult')
    await say(young, '番茄炒蛋。嗯，吃得干干净净。', '接回听筒')
    phone('rest')
    actor('girl', 'counter', 'sad')
    await say(young, '对不起，刚才说得有点大声。那个……三块钱可以买一个白馒头吗？', '问问她今天的晚饭')
    shot('close')
    await say(young, '试工没过。行李寄在车站，我想等天亮再给家里打电话。', '翻到周伯留下的便当券')
    display('coupon')
    shot('wallet')
    await say('便当券 · 001', '“' + note + '”纸角上有个笑脸。', '把便当券转向她')
    shot('adult')
    const invitation = await say(young, '可我不认识这个人呀。万一他回来了呢？', ['他托我找个人，帮他解决这份饭', '告诉她周伯也怕一个人吃饭'])
    await say(young, invitation === 0 ? '那……我能替他把盒子也洗了吗？' : '他也不想回家呀。那他现在，有人陪他吃饭了吗？', '掀开热食柜')
    display('hide')
    shot('camera')
    await puzzle('装一盒番茄炒蛋饭', '点选三样热食。周伯叮嘱过，米饭上要留一个笑脸。', packLunch)
    display('egg')
    bell([523, 659, 784], .16, .07)
    await say('刚出锅的便当', '两粒豌豆，一条海苔。周伯说，要把嘴角朝上摆。', '把筷子放在盒子旁边')
    shot('window')
    await say(young, '我想坐窗边第三把椅子。从这儿看出去，窗框正好避开那扇亮着灯的窗。', '给她倒一杯水')
    actor('girl', 'counter', 'sad')
    shot('close')
    await say(young, '我能再打个电话吗？', '把电话放到她手边')
    actor('girl', 'counter', 'listen')
    phone('held')
    await say(young, '妈，刚才骗你了。店里没留我。', '陪她坐一会儿')
    await hold(750)
    await say(young, '不过，番茄炒蛋是真的。现在就在我面前。', '等她吃完')
    phone('rest')
    actor('girl', 'counter', 'happy')
    display('coupon')
    shot('counter')
    await say(young, '谢谢。等我找到活儿，能不能也给谁留一份？', '在存根上写“吃完了”')

    await cut('又过了二十七年　·　晴记小馆', () => {
      actor('girl', null)
      actor('owner', 'counter', 'happy')
      display('hide')
      clock('2062.09.14', '22:06', '老账本')
      shot('adult')
    })
    sound('door')
    await say('系围裙的客人', '小林，借一下电话。想跟我妈说声，我吃过了。', '番茄炒蛋？')
    await say(chef, '还记得啊！今天也吃得干干净净。这回没骗她。', '看看她抱着的旧账本')
    shot('counter')
    display('coupon')
    await say(chef, '我开了家小饭馆。墙上挂着阿澈画的纸月亮。客人喜欢听顾川唱歌，一到副歌，连后厨都在跟着哼。', '翻开封面')
    await say(chef, '每晚打烊之前，我们送一趟便当来。你翻翻，有人只吃过一回，也有人吃完，又送回来一百份。', '从第一张便当券看起')
    await puzzle('晴记小馆 · 寄存簿', '最里面夹着一张褪了色的便当券。', (root, done) => ledger(root, done, note))
    shot('close')
    await say(chef, '一万二千四百一十七份。第一盒的那两粒豌豆，我一直留到最后才吃。', '告诉她周伯托付的那三个字')
    actor('owner', 'counter', 'sad')
    await say(chef, '“吃完了”……您替我再添一句行吗？', '把笔递给她')
    const reply = message === 0 ? '以后多出来的那份，我来做。' : '窗边的灯，往后我来开。'
    await say('阿晴的笔迹', '吃完了。' + reply, '把这张存根送回三十年前')

    await cut('2032 年　·　门铃又响了一次', () => {
      actor('owner', null)
      actor('elder', 'counter')
      clock('2032.09.14', '20:48', '一双筷子')
      shot('adult')
    })
    sound('door')
    await say(old, '忘了拿钥匙……怎么就有人领了？我才走到路口。', '把存根递给他')
    shot('wallet')
    await say('存根背面', '“吃完了。' + reply + '”那三个字旁边，阿晴也画了个笑脸。', '告诉他后来一共多少份')
    actor('elder', 'counter', 'happy')
    shot('close')
    await say(old, '一万二……这么多人。桂英啊，你那份，我可给你买得太划算了。', '看他把存根折好')
    display('chicken')
    shot('counter')
    await say(old, '小林，刚才退给你那双筷子……再给我吧。', '您要带回家？')
    await say(old, '鸡腿还热着呢。你坐下来，咱俩一人一半。', '拉开窗边另一张椅子')
    shot('window')
    return {item:'便当券', note:'吃完了。' + reply, message:note}
  } finally {
    meals.remove()
    phone('rest')
    actor('elder', null)
    actor('girl', null)
    actor('owner', null)
  }
}
