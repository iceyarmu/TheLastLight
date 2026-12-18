import * as T from 'three'
import { group, box, cyl, mesh, shadow } from './art.js'
import { dragAcrossLine, foggyGlassWipe } from './interactions.js'

function createLunchbox(scene) {
  const tray = group(scene, 3.62, 0.97, 3.92)
  const lid = group(tray, 0, 0.118, 0)
  const meal = group(tray)
  const parcel = group(meal)
  const outer = group(meal)
  const steel = 0xb8bfbc, enamel = 0xb73829
  shadow(tray, 0, 0.001, 0, 0.56, 0.48)
  cyl(tray, enamel, 0, 0.059, 0, 0.137, 0.11, 0.117)
  cyl(tray, steel, 0, 0.111, 0, 0.139, 0.015)
  cyl(tray, 0xffe3b0, 0, 0.119, 0, 0.131, 0.008)
  cyl(lid, enamel, 0, 0.022, 0, 0.142, 0.044)
  cyl(lid, steel, 0, 0.007, 0, 0.143, 0.006)
  box(lid, 0x512821, 0, 0.071, 0, 0.126, 0.016, 0.03)
  for (const side of [-1, 1]) {
    box(lid, steel, 0.054 * side, 0.054, 0, 0.014, 0.024, 0.032)
    box(tray, steel, 0.135 * side, 0.08, 0, 0.018, 0.058, 0.037)
  }
  const dough = new T.SphereGeometry(1, 14, 10)
  for (let i = 0; i < 7; i++) {
    const dumpling = group(i === 6 ? parcel : outer)
    dumpling.rotation.y = i * Math.PI / 3
    if (i < 6) dumpling.translateZ(0.082)
    mesh(dumpling, dough, 0xffdb95, 0, 0.139, 0).scale.set(0.04, 0.021, 0.031)
    for (let j = -3; j <= 3; j++) {
      mesh(dumpling, dough, 0xffefc6, 0.011 * j, 0.157 - j * j * 0.0019, 0.002 * j * j).scale.set(0.009, 0.012, 0.008)
    }
  }
  const sauce = group(meal, 0.19, 0, -0.035)
  cyl(sauce, 0xffe5bf, 0, 0.026, 0, 0.05, 0.036, 0.032)
  cyl(sauce, 0x3b120a, 0, 0.046, 0, 0.043, 0.004)
  meal.visible = false
  tray.visible = false

  function dispose() {
    tray.removeFromParent()
    dough.dispose()
    tray.traverse(part => {
      if (part.geometry?.type === 'CylinderGeometry') part.geometry.dispose()
    })
  }
  return { tray, lid, meal, parcel, outer, dispose }
}

export async function night7(game) {
  const {
    clock, actor, shot, cut, say, hold, sound, sfx, lights,
    memories, memory, rain, rainLevel, setAmbientMusic
  } = game

  const mother = '妈妈 · 2006 年除夕前夜'
  const clerk = '小林'
  const boxObj = createLunchbox(game.scene)

  try {
    memories.setNightWindowOpen(false, 0)
    memories.outsideChair.visible = true
    rain.drops.visible = true
    rain.syncAudio = () => rainLevel(0.11)
    rain.syncAudio()
    setAmbientMusic('radio')

    clock('10.21', '04:40', '最后二十分钟', '05:10 老街末班车', '全街坊替班中')
    actor('owner', 'behindCounter', 'happy')
    shot('counter', true)

    await say('阿宁', '四点四十啦！围裙后面打死结了，别动，我替你解。快坐到雨棚下去——这最后二十分钟，朝夕便利店交给我们所有人！', '走出玻璃门，坐到夜班窗外')

    await cut('雨棚下 · 夜班小窗', () => {
      actor('owner', 'behindLeft', 'happy')
      actor('girl', 'behindRight', 'happy')
      actor('regular', 'door', 'happy')
      shot('outsideWindow', true)
    })

    // === 二十年前的除夕夜灯光在窗内亮起 ===
    sfx('clink')
    memories.setNightWindowOpen(true, 1)
    game.props.power(true)
    actor('linMother', 'windowInside')
    boxObj.tray.visible = true
    await hold(550)

    clock('2006.01.28', '18:21', '二十年前的除夕前夜', '红搪瓷饭盒 × 1', '两双筷子')
    await say(mother, '小伙子，麻烦你替小林顶二十分钟柜台行吗？我打听过了，他那个刚当爸爸的同事赶上车了！我来跟他说一声，车票钱我出，别让他破费。', '你红着眼轻声接话：「他不会要的。」')
    await say(mother, '我知道这小子倔！所以我特意换成零钱，偷偷塞他外套兜里了。', '你忍不住笑出声')
    await say(clerk, '洗衣机里搅得全是纸屑。我捞了一晚上。', '她猛地愣住，摘下被热气蒙住的眼镜擦了擦')

    actor('linMother', 'windowInside', 'doubt')
    await hold(580)
    await say(mother, '……你把耳朵转过来一下。', '照她说的微微侧过头')
    await say('窗边的暖灯', '她的手指穿过窗口，轻轻在你耳后蹭了两下。', '「妈，那是颗痣。」')
    actor('linMother', 'windowInside', 'sad')
    await hold(680)
    await say(mother, '出门的时候，你这儿还长着颗痘呢，我叫你别挤你还嫌我烦……小远，你头发怎么白了这么多呀？', '轻声说：「妈，二十年过去了，我如今比你年纪还大。」')

    // === 把饭盒停在窗沿刻线正中，拆开两双筷子 ===
    await say('红搪瓷饭盒', '她刚要把饭盒递过来，你扫见窗沿那道刻线，连忙按住：「放中间吧，咱俩一人一边！」', '掀开饭盒盖，热气腾起')
    sfx('latch')
    boxObj.lid.visible = false
    boxObj.meal.visible = true

    await say(mother, '店长说你把班要回来了，还当众说了你一顿？难为你了吧？', '低头咬了一口热饺子')
    await say(clerk, '他当着一屋子同事的面，叫我回家把大人找来。', '她慢慢把嘴里的饺子咽下去')
    await say(mother, '……那是挺丢人的。', '你的筷子瞬间停在半空')

    // === 全剧最杀情绪爆发：一句「那是挺丢人的」击碎二十年心结 ===
    await hold(650)
    await say(clerk, '妈，我练了二十年怎么跟你吵。我想着你要说「我还不都是为了你」，连下一句怎么顶回去都背熟了……你这一句就讲完了，我后面那么多话怎么办啊。', '她把窗又往上推了推，身子往前凑')
    actor('linMother', 'windowInside', 'happy')
    await say(mother, '我听着呢。你说什么妈都听。', '对她说出心里那句话')

    const talk = await say('迟到了二十年的年夜饭', '热气在两个人之间慢慢散开。', [
      '「妈，对不起……那晚我真混蛋。」',
      '「妈，这些年我把这家店守得可好了。」',
      '什么也不说，低头安静陪她把饺子吃完'
    ])
    if (talk === 0) {
      await say(mother, '傻孩子，妈也有错，不该不问你就替你做主。我在楼道里站了好久，手抖得不敢敲门，就怕你在气头上真不见我。', '把一只胖饺子夹进她碗里')
    } else if (talk === 1) {
      await say(mother, '看出来啦，店里亮堂又暖和，街坊都喜欢你。……可往后不管去哪儿，别老仗着年轻不按点吃饭。', '笑着给她夹了一只饺子')
    } else {
      await say('窗边的温柔', '她拿筷子把粘在一起的两只饺子轻轻分开，把皮破了的那只夹到自己碟里；你伸筷子，又把破的那只夹了回来。', '她看着你吃下去，眉眼弯了起来')
    }

    // === 三声门铃：证明你终于可以安心放手 ===
    sfx('door')
    await say('身后的门铃 · 第一声', '你下意识回头——玻璃里，阿宁冲你大力摆摆手，示意你别管店里。', '转回来看妈妈')
    sfx('door')
    await say('身后的门铃 · 第二声', '阿晴正端着热腾腾的便当递给赶早班车的老街坊，店里亮堂得像白天。', '听妈妈絮叨家里的事')
    await say(mother, '对了，阳台那盆小葱今年长得可旺了，你要是懒得做饭，拌面抓一把就香……', '第三声门铃响起时，你没有再回头')

    // === 04:58 最后一只小船饺子 & 无倒计时告别 ===
    boxObj.outer.visible = false
    clock('10.21', '04:58', '时钟已暂停', '最后一只小船', '不设倒计时')
    await say(clerk, '盒里就剩最后一只两头尖尖的小船了。小时候怕你上夜班，你说小船靠岸你就回家……我能留着这只吗？', '她笑着扣上盖子')
    boxObj.lid.visible = true
    sfx('latch')
    await say(mother, '能啊，给你装上，带路上吃。', '她把饭盒往窗外推了一寸')

    await say('窗沿刻线', '盒底刚碰到刻线，她的声音瞬间变远——就像第一夜小宇挂断电话一样。你一把按住搪瓷盒沿，往回推了半寸：「我接过去，你就走了。」', '她愣了一下，手轻轻缩了回去')
    actor('linMother', 'windowInside', 'sad')
    await hold(700)
    await say(mother, '……原来这扇窗是这个规矩呀。小远，我走了以后，谁替你看店？', '让她看看身后满屋子的老街坊')

    let lookingAtStore = false
    await dragAcrossLine({
      title: '二十分钟 · 时钟已为你暂停',
      hint: '没有倒计时。你可以随时回头看看替你值班的老街坊，等真正准备好了，再慢慢把饭盒接过窗沿。',
      itemLabel: '🍱 妈妈的红搪瓷饭盒',
      lineLabel: '窗沿刻线 · 接过即告别',
      confirmText: '「妈，我吃好了。」接过饭盒',
      extraAction: {
        label: '回头看看店里的大家',
        onClick: (btn, msg) => {
          lookingAtStore = !lookingAtStore
          shot(lookingAtStore ? 'outsideBack' : 'outsideWindow')
          btn.textContent = lookingAtStore ? '转回来看妈妈' : '回头看看店里的大家'
          msg.textContent = lookingAtStore
            ? '阿宁套着你的围裙，阿晴端着热便当，王工搬着行李，小宇和阿澈在门口引路，广播正唱着《留一盏灯》。'
            : '妈妈隔着窗看着他们，轻轻笑了一声：“那我就放心了。妈再陪你坐一会儿。”'
        }
      },
      onMove: (k, msg) => {
        rain.syncAudio = () => rainLevel((1 - k) * 0.14)
        rain.syncAudio()
        if (k > 0.86) {
          msg.textContent = '妈妈照旧拿拇指压了压松掉的盒盖边：“哎。路上慢点，鞋底蹭干净。”（可以接过了）'
        } else if (k > 0.45) {
          msg.textContent = '搪瓷盒擦过刻线，二十年前的灯光渐渐变淡……往回推一点，她还在。'
        } else {
          msg.textContent = '妈妈的手一直托着盒底，温热透过搪瓷传过来。你想坐多久都可以。'
        }
      }
    })

    shot('outsideWindow')
    actor('linMother', null)
    boxObj.tray.visible = false
    memories.setNightWindowOpen(false, 0)
    rain.drops.visible = false
    game.props.power(false)
    await hold(850)

    await cut('05:07 · 天快亮了', () => {
      actor('owner', null)
      actor('girl', null)
      actor('regular', null)
      shot('empty', true)
      clock('10.21', '05:07', '最后一次交班', '未完成的约定 · 0', '朝夕打烊')
    })

    const collected = [
      memory[1] && '小宇贴好的插头标签',
      memory[2] && '阿澈低到地面的路标',
      memory[3] && '阿晴和周伯的保温柜',
      memory[4] && '顾川与全街的合唱广播',
      memory[5] && '王工补好的窗缝'
    ].filter(Boolean)

    await say('装满七夜记忆的朝夕便利店', (collected.length ? collected.join('、') + '。' : '') + '六个旧抽屉全部清空。最后一张交班单上写着：未完成的约定，零。', '走到配电箱前，关掉老街最后一盏灯')
    shot('dark')
    await say(clerk, '谁把这盏灯打开的，我已经想不起来了。关掉它的人，是我。', '拉下总闸，关灯')
    sfx('switch')
    setAmbientMusic('off')
    lights(false)
    await hold(1300)

    shot('outside', true)
    await say('05:10 · 老街末班车', '车开过旧医院街口。你把温热的红搪瓷饭盒抱在膝上打开一角，热气在车窗上蒙了一片白雾。', '用袖口擦开车窗，再看最后一眼')

    await foggyGlassWipe({
      title: '再看最后一眼朝夕便利店',
      hint: '用袖口擦开车窗上的热气',
      action: '驶过转弯处',
      onProgress: () => {}
    })

    await say('世界最后一家便利店 · 完', '透过擦清的那一点地方，暗下去的便利店越来越小，缓缓消失在街角转弯处。……黑暗里，只听见一声很轻的饭盒搭扣声。', '靠岸')
    sfx('latch')
    await hold(650)
    sound('end')
    await hold(850)

    return {
      item: '红搪瓷饭盒',
      ending: '妈，这顿饭我迟到了二十年',
      note: '六个旧抽屉全部清退，未完成的约定：零。\n老街班车驶向天明，膝上的红搪瓷饭盒还温热着。\n谢谢你陪朝夕便利店值完最后七个夜班。'
    }
  } finally {
    boxObj.dispose()
  }
}
