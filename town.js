import * as THREE from 'three'

// The same apartments stay lit across every visit to the street.
export function buildTown(scene) {
  let seed = 917
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }
  const pick = list => list[Math.floor(random() * list.length)]
  const town = new THREE.Group()
  town.name = '夜雨街区'
  scene.add(town)

  const shapes = []
  const transform = new THREE.Object3D()
  function block(x, y, z, width, height, depth, color, tilt = 0) {
    transform.position.set(x, y, z)
    transform.scale.set(width, height, depth)
    transform.rotation.set(tilt, 0, 0)
    transform.updateMatrix()
    shapes.push([transform.matrix.clone(), new THREE.Color(color)])
  }

  function paint(width, height, draw) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    draw(canvas.getContext('2d'), width, height)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    return texture
  }
  const facadeMatrices = new Map()
  function panel(map, x, y, z, w, h, rotation) {
    transform.position.set(x, y, z)
    transform.rotation.set(0, rotation, 0)
    transform.scale.set(w, h, 1)
    transform.updateMatrix()
    if (!facadeMatrices.has(map)) facadeMatrices.set(map, [])
    facadeMatrices.get(map).push(transform.matrix.clone())
  }

  const glowMap = paint(128, 128, ctx => {
    const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [radius, opacity] of [[0, 1], [.08, .6], [.24, .2], [.58, .052], [1, 0]]) {
      glow.addColorStop(radius, 'rgba(255,255,255,' + opacity + ')')
    }
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 128, 128)
  })
  function halo(x, y, z, color, size, opacity) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowMap, color, blending: THREE.AdditiveBlending,
      depthWrite: false, opacity, fog: false
    }))
    sprite.position.set(x, y, z)
    sprite.scale.set(size, size, 1)
    town.add(sprite)
  }

  // Paint individual blinds, rail shadows and patches of warm light into one
  // texture per facade. Only the balcony edges and parapets need geometry.
  function apartments(floors, columns) {
    return paint(columns * 128, floors * 128, (ctx, w, h) => {
      const wall = pick(['#10253b', '#172841', '#142036', '#112237'])
      ctx.fillStyle = wall
      ctx.fillRect(0, 0, w, h)
      for (let row = 0; row < floors; row++) {
        const top = row * 128
        const shadow = ctx.createLinearGradient(0, top, 0, top + 62)
        shadow.addColorStop(0, '#030b1cda')
        shadow.addColorStop(1, '#030c1900')
        ctx.fillStyle = shadow
        ctx.fillRect(0, top, w, 62)
        for (let column = 0; column < columns; column++) {
          const x = column * 128 + 19
          const y = top + 26
          ctx.fillStyle = '#061121'
          ctx.fillRect(x - 3, y - 4, 96, 78)
          const lit = random() < .265
          const tint = lit
            ? pick(['#85cbd2', '#6192bb', '#4a98a6', '#e9a673', '#ffcc90', '#e4bd92'])
            : pick(['#0a1524', '#10263b', '#122c42', '#092032'])
          ctx.fillStyle = tint
          ctx.fillRect(x, y, 90, 70)
          const shade = ctx.createLinearGradient(0, y, 0, y + 70)
          shade.addColorStop(0, '#09132300')
          shade.addColorStop(1, '#09132377')
          ctx.fillStyle = shade
          ctx.fillRect(x, y, 90, 70)
          if (lit) {
            ctx.fillStyle = '#05132855'
            if (random() < .5) {
              const blind = random() * 45
              for (let k = 0; k < blind; k += 4) ctx.fillRect(x, y + k, 90, 2)
            } else {
              const width = 10 + random() * 45
              ctx.fillRect(x, y, width, 70)
              ctx.fillRect(x + 72, y, 18, 70)
            }
          }
          ctx.fillStyle = '#071224'
          ctx.fillRect(x + 44, y, 3, 70)
          ctx.fillRect(x, y + 13, 90, 3)
          ctx.fillRect(x - 6, y + 52, 102, 3)
          for (let j = 0; j < 102; j += 9) ctx.fillRect(x - 6 + j, y + 52, 2, 26)
          ctx.fillStyle = '#25394d'
          ctx.fillRect(x - 7, y + 77, 104, 3)
          ctx.fillStyle = '#091526'
          ctx.fillRect(x - 7, y + 80, 104, 4)
        }
      }
    })
  }

  const wallMaps = Array.from({length: 5}, () => apartments(7, 4))
  const steel = 0x09172a
  function tower(x, z, width, height, depth, facing) {
    block(x, height / 2, z, width, height, depth, 0x11243a)
    const map = pick(wallMaps)
    panel(map, x, height / 2, z + facing * (depth / 2 + .012), width, height, facing > 0 ? 0 : Math.PI)
    panel(map, x - Math.sign(x) * (width / 2 + .012), height / 2, z, depth, height, -Math.sign(x) * Math.PI / 2)
    block(x, height, z, width + .2, .35, depth + .2, steel)
    block(x - 1, height + 1, z, 3, 2, 4, 0x0d1d30)
    block(x - 1, height + 3, z, .07, 4, .07, steel)
    block(x - 1, height + 5, z, .15, .15, .15, 0xe84d54)
  }
  for (let i = -4; i <= 4; i++) {
    tower(i * 10, -16 - random() * 8, 9.8, 11 + random() * 18, 10, 1)
    tower(i * 10, 32 + random() * 6, 9.9, 14 + random() * 16, 9, -1)
  }
  for (const x of [-43, 43]) tower(x, 9, 10, 22, 16, 1)

  function shop(x, front, side, floors, label, tint, lit) {
    const width = 7.6
    const height = floors * 2.85 + 3.25
    const z = front - side * 4
    const angle = side === 1 ? 0 : Math.PI
    block(x, height / 2 - .065, z, width, height + .13, 8, 0x102238)
    const map = apartments(floors, 3)
    panel(map, x, 3.25 + floors * 1.425, front + side * .01, width, floors * 2.85, angle)
    panel(map, x - Math.sign(x) * 3.81, 3.25 + floors * 1.425, z, 8, floors * 2.85, -Math.sign(x) * Math.PI / 2)
    for (let i = 0; i <= floors; i++) {
      const y = 3.25 + i * 2.85
      block(x, y, front, width + .06, .16, .58, 0x20384d)
      block(x, y - .12, front, width + .06, .09, .46, steel)
    }
    block(x, height + .13, z, width, .26, 8, steel)
    block(x + 1, height + .9, z, 2.45, 1.8, 2.3, 0x14293d)
    block(x + 1.1, height + 2.8, z, .045, 3.6, .045, steel)
    block(x + 1.1, height + 4, z, 1.38, .05, .05, steel)
    for (const offset of [-3.62, 3.62]) {
      block(x + offset, height / 2, front + side * .12, .12, height, .15, 0x293d50)
    }

    const store = paint(640, 256, (ctx, w, h) => {
      ctx.fillStyle = '#091426'
      ctx.fillRect(0, 0, w, h)
      if (lit) {
        const inside = ctx.createLinearGradient(0, 42, 0, h)
        inside.addColorStop(0, tint)
        inside.addColorStop(.6, '#2c4651')
        inside.addColorStop(1, '#101c30')
        ctx.fillStyle = inside
        ctx.fillRect(24, 53, 592, 180)
        for (let i = 0; i < 50; i++) {
          const y = 146 - 22 * random()
          ctx.fillStyle = pick(['#172131', '#253646', '#2c393e'])
          ctx.fillRect(24 + random() * 575, y, 4 + random() * 10, 148 - y)
        }
        ctx.fillStyle = '#101b28'
        ctx.fillRect(24, 148, 592, 9)
        for (let i = 0; i < 7; i++) ctx.fillRect(36 + i * 93, 215, 48, 30)
      } else {
        ctx.fillStyle = '#15283e'
        ctx.fillRect(24, 53, 592, 180)
        ctx.fillStyle = '#091628'
        for (let i = 56; i <= 233; i += 7) ctx.fillRect(24, i, 592, 2)
      }
      ctx.fillStyle = '#0a1423'
      for (let i = 34; i < 625; i += 96) ctx.fillRect(i, 53, 8, 190)
      ctx.fillStyle = lit ? tint : '#456079'
      ctx.font = 'bold 40px "Microsoft YaHei", sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(label, 320, 42)
    })
    panel(store, x, 1.47, front + side * .04, 7.1, 2.98, angle)
    block(x, 2.38, front + side * .46, 7.1, .16, .9, steel, side * .22)
    block(x, 2.19, front + side * .9, 7.1, .24, .05, lit ? 0x6a3442 : 0x16304b)
    if (lit) {
      const signX = x - side * 3.15
      const signZ = front + side * .92
      const board = paint(96, 384, (ctx, w, h) => {
        ctx.fillStyle = '#16293d'
        ctx.fillRect(0, 0, w, h)
        ctx.strokeStyle = ctx.fillStyle = tint
        ctx.lineWidth = 5
        ctx.strokeRect(5, 5, w - 10, h - 10)
        ctx.shadowColor = tint
        ctx.shadowBlur = 12
        ctx.font = 'bold 60px "Microsoft YaHei", sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        const letters = label.replaceAll(' ', '')
        for (let i = 0; i < letters.length; i++) ctx.fillText(letters[i], 48, (i + .5) * h / letters.length)
      })
      block(signX, 4.1, signZ, .89, 3.44, .24, steel)
      panel(board, signX, 4.1, signZ + side * .13, .85, 3.4, angle)
      halo(signX, 4.1, signZ + side * .23, tint, 5, .16)
      halo(x, 1.98, front + side * .6, tint, 6, .13)
    }
  }
  shop(-28, 2.35, 1, 3, '松 风 剧 场', '#ff8190', true)
  shop(-20, 1.25, 1, 4, '北 海 旅 馆', '#64e2ed', true)
  shop(-12.1, 2.48, 1, 2, '海 鸥 写 真 馆', '#ffac87', true)
  shop(16.1, 1.8, 1, 3, '白 鸟 书 店', '#79b5fb', true)
  shop(-19.5, 19.2, -1, 3, '理 发 店', '#ec858c', false)
  shop(-11.6, 19.65, -1, 2, '星 光 影 城', '#ec858c', true)
  shop(-3.5, 19.1, -1, 3, '月 见 食 堂', '#ffa570', false)
  shop(4.65, 19.9, -1, 4, '青 空 书 店', '#76e5eb', false)
  shop(12.6, 19.2, -1, 2, '回 声 唱 片', '#79cedf', true)
  shop(21.3, 19.8, -1, 5, '远 洋 旅 店', '#ffb595', false)

  const wires = []
  function utilityRow(xs, z, side) {
    xs.forEach((x, i) => {
      block(x, 3.96, z, .17, 8.2, .17, steel)
      block(x, .48, z, .26, 1.19, .26, 0x122339)
      for (let j = 0; j < 5; j++) block(x, 1.2 + .12 * j, z, .18, .05, .18, 0x836544)
      block(x + .12, 4.35, z, .46, .72, .35, 0x193248)
      block(x, 6.12, z, .11, .11, 1.65, steel)
      block(x, 7.63, z, .13, .14, 2.15, steel)
      for (let k = 0; k < 6; k++) {
        const top = k < 3
        const cableZ = z + (k % 3 - 1) * (top ? .89 : .62)
        const y = top ? 7.84 : 6.34
        block(x, y - .1, cableZ, .105, .21, .105, 0x304354)
        if (!i) continue
        const prev = xs[i - 1]
        const sag = .41 + random() * .75
        for (let j = 0; j < 20; j++) {
          for (const t of [j / 20, (j + 1) / 20]) {
            wires.push(prev + (x - prev) * t, y - 4 * sag * t * (1 - t), cableZ)
          }
        }
      }
      const lampZ = z + side * 1.04
      const cold = i % 2 === 1
      block(x, 5.29, z + side * .46, .084, .08, 1.1, steel, -side * .2)
      block(x, 5.4, lampZ, .36, .12, .84, steel)
      block(x, 5.314, lampZ, .31, .08, .79, cold ? 0xcdf6ff : 0xffe1af)
      halo(x, 5.2, lampZ, cold ? 0x74dfff : 0xffae68, 7, .53)
      halo(x, 5.285, lampZ, cold ? 0xcff8ff : 0xffcb8b, 1.5, .9)
    })
  }
  utilityRow([-38, -22.4, -7.32, 11.4, 26], 5.5, 1)
  utilityRow([-32, -16, -1.75, 14, 29], 17, -1)
  const lines = new THREE.BufferGeometry()
  lines.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3))
  town.add(new THREE.LineSegments(lines, new THREE.LineBasicMaterial({color: 0x081222})))

  const plane = new THREE.PlaneGeometry()
  for (const [map, matrices] of facadeMatrices) {
    const panels = new THREE.InstancedMesh(plane, new THREE.MeshBasicMaterial({map}), matrices.length)
    matrices.forEach((matrix, index) => panels.setMatrixAt(index, matrix))
    town.add(panels)
  }
  const buildings = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), shapes.length)
  shapes.forEach(([matrix, color], index) => {
    buildings.setMatrixAt(index, matrix)
    buildings.setColorAt(index, color)
  })
  town.add(buildings)
}
