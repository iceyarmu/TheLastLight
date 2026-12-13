import * as THREE from 'three'

// All the printed matter in the shop shares one 8 × 8 texture sheet.
const products = [
  ['山泉', 'SPRING', '#55b7d4', '#175580'],
  ['麦茶', 'BARLEY', '#ca6f37', '#623423'],
  ['白桃', 'PEACH', '#fa9698', '#bb3454'],
  ['冰柠', 'LEMON', '#9ead35', '#52782f'],
  ['雪原', 'MILK', '#497bb7', '#1d345e'],
  ['苏打', 'SODA', '#40bec9', '#164981'],
  ['焙茶', 'ROAST', '#a5654a', '#5b271e'],
  ['蜜橘', 'JUICE', '#f79d25', '#df4715'],
  ['初摘', 'GREEN TEA', '#719952', '#1c5f3e'],
  ['黑咖啡', 'DARK', '#534544', '#231e26'],
  ['可乐', 'POP!', '#ed443b', '#942338'],
  ['葡萄', 'GRAPE', '#8e699e', '#4e345d'],
  ['牛油饼', 'BUTTER', '#dfa531', '#99382d'],
  ['海盐', 'SALT', '#56a195', '#1e4b55'],
  ['脆薯', 'CHIPS', '#e5572e', '#8e2c24'],
  ['米饼', 'RICE', '#d8473d', '#972036'],
  ['桃心派', 'PEACH', '#f79a9f', '#984257'],
  ['海苔', 'NORI', '#5d9446', '#144a3a'],
  ['可可', 'COCOA', '#875449', '#522619'],
  ['果子', 'CANDY', '#78abca', '#344a89'],
  ['布丁', 'PUDDING', '#edac3d', '#8b4b19'],
  ['芝士', 'CHEESE', '#fc8f48', '#ae3e2b'],
]

function drawAtlas() {
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 2048
  const ctx = sheet.getContext('2d')
  const white = '#fff7df'
  const tile = id => ctx.setTransform(1, 0, 0, 1, (id % 8) * 256, Math.floor(id / 8) * 256)
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  const dot = (x, y, r, color) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }
  const text = (label, x, y, size, color, width = 232) => {
    ctx.fillStyle = color
    ctx.font = '900 ' + size + 'px "Microsoft YaHei", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, x, y, width)
  }
  products.forEach(([name, en, base, dark], id) => {
    tile(id)
    rect(0, 0, 256, 256, base)
    rect(0, 0, 256, 12, dark)
    rect(0, 237, 256, 19, dark)
    if (id < 12) {
      for (let n = 0; n < 17; n++) dot((n * 43) % 256, (n * 33) % 220 + 15, n % 5 + 3, '#ffffff40')
      dot(128, 117, 93, white)
      dot(128, 61, 21, base)
      rect(112, 71, 32, 5, white)
      text(name, 128, 117, 62, dark, 182)
      text(en, 128, 166, 21, dark, 122)
      text('350 mL', 128, 225, 16, white)
    } else {
      ctx.save()
      ctx.translate(127, 81)
      ctx.rotate(-0.105)
      text(en, 0, -42, 20, white)
      ctx.shadowOffsetY = 5
      ctx.shadowColor = dark
      text(name, 0, 4, 72, white)
      ctx.restore()
      for (let n = 0; n < 3; n++) {
        const cx = 65 + n * 61
        const cy = n === 1 ? 190 : 170
        dot(cx, cy + 5, 38, dark)
        dot(cx, cy, 38, '#ffe5a2')
        dot(cx, cy, 31, id === 18 ? '#b57354' : '#f9c363')
        for (let i = 0; i < 6; i++) dot(cx + Math.sin(i * 1.05) * 19, cy + Math.cos(i * 1.05) * 19, 3, dark)
      }
    }
  })
  ;['远山', '散步', '电车', '光影', '夜行', '岛屿'].forEach((title, i) => {
    tile(22 + i)
    const [, , sky, ink] = products[i]
    rect(0, 0, 256, 256, sky)
    dot(70 + i * 21, 129, 40, white)
    for (let x = 0; x < 256; x += 4) {
      const horizon = 167 + Math.sin(x / 49 + i) * 18 + Math.sin(x / 20) * 7
      rect(x, horizon, 4, 256 - horizon, ink)
      if (x % 8 === 0) rect(x, horizon + 42, 7, 2, sky)
    }
    text(title, 128, 46, 75, white)
    text('WEEKLY    /    VOL. 0' + (i + 1), 128, 89, 16, white)
    rect(20, 222, 64, 22, white)
  })
  tile(28)
  const shine = ctx.createLinearGradient(0, 0, 240, 150)
  ;[[0, 0.08], [0.24, 0.03], [0.25, 0.18], [0.43, 0.1], [0.44, 0.02], [0.47, 0.03],
    [0.48, 0.12], [0.51, 0.12], [0.52, 0.02], [1, 0.08]].forEach(([t, a]) => {
    shine.addColorStop(t, 'rgba(175,240,255,' + a + ')')
  })
  rect(0, 0, 256, 256, shine)
  for (let i = 0; i < 8; i++) {
    tile(32 + i)
    rect(0, 0, 256, 256, i === 2 ? '#ffd045' : white)
    rect(0, 0, 256, 34, i === 2 ? '#ef3728' : '#f3ab52')
    for (let x = 14; x < 122; x += 6) rect(x, 143, x % 5 + 1, 88, '#282520')
    text('¥' + (i + 2) + '.50', 127, 91, 89, '#432a22')
    text('税込', 184, 190, 43, '#b03527')
  }
  const signs = [
    ['清凉饮品', 'COLD DRINKS', '#248aa4'],
    ['果汁鲜乳', 'JUICE & MILK', '#e36d31'],
    ['茶与咖啡', 'TEA & COFFEE', '#318470'],
    ['碳酸饮料', 'SPARKLING', '#477dc4'],
  ]
  signs.forEach(([name, en, hue], i) => {
    tile(40 + i * 2)
    rect(0, 0, 512, 256, '#fff5d8')
    rect(0, 212, 512, 24, hue)
    dot(62, 110, 36, hue)
    dot(450, 110, 36, hue)
    text(name, 256, 85, 90, hue, 288)
    text(en, 256, 167, 42, hue, 310)
  })
  for (let i = 0; i < 4; i++) {
    tile(48 + 2 * i)
    const [, , bg, ink] = products[14 + i]
    rect(0, 0, 512, 512, bg)
    rect(18, 18, 476, 476, white)
    dot(256, 247, 144, bg)
    text(['人气精选', '夏日限定', '午后推荐', '新刊上架'][i], 256, 75, 67, ink, 414)
    if (i === 0 || i === 2) {
      dot(242, 250, 95, '#833b18')
      dot(242, 244, 91, '#fc9949')
      dot(242, 239, 86, '#ffdf97')
      for (let k = 0; k < 8; k++) dot(242 + Math.cos(k * 2.4) * 8 * k, 239 + Math.sin(k * 2.4) * 8 * k, 10, ink)
    } else {
      rect(183, 168, 154, 173, white)
      rect(170, 157, 180, 25, ink)
      text('ICE', 262, 257, 61, ink)
    }
    text(i === 3 ? 'BOOKS' : '第二件半价', 256, 436, 59, ink, 434)
  }
  const atlas = new THREE.CanvasTexture(sheet)
  atlas.colorSpace = THREE.SRGBColorSpace
  atlas.anisotropy = 4
  return atlas
}

// Batch static geometry once. Each shelf uses its own local front direction.
function createBatches(scene) {
  const atlas = drawAtlas()
  const solids = { box: [], cylinder: [], shoulder: [] }
  const surfaces = {
    print: { positions: [], uvs: [] },
    glow: { positions: [], uvs: [] },
    glass: { positions: [], uvs: [] },
  }
  function face(x, z, angle = 0) {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    function point(dx, y, dz) {
      return [x + dx * cos + dz * sin, y, z + dz * cos - dx * sin]
    }
    function solid(dx, y, dz, w, h, d, color, kind = 'box') {
      const matrix = new THREE.Matrix4().makeRotationY(angle)
      matrix.scale(new THREE.Vector3(w, h, d))
      matrix.setPosition(...point(dx, y, dz))
      solids[kind].push({ matrix, color })
    }
    function label(id, dx, y, dz, w, h, layer = 'print', radius = 0) {
      const { positions, uvs } = surfaces[layer]
      const width = id >= 40 ? 2 : 1
      const height = id >= 48 ? 2 : 1
      const strips = radius ? 8 : 1
      for (let i = 0; i < strips; i++) {
        for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
          const t = (i + u) / strips
          const theta = (t - 0.5) * 2.6
          const px = radius ? Math.sin(theta) * radius : (t - 0.5) * w
          const pz = radius ? Math.cos(theta) * radius : 0
          positions.push(...point(dx + px, y + (v - 0.5) * h, dz + pz))
          uvs.push((id % 8 + 0.021 + t * (width - 0.042)) / 8,
            1 - (Math.floor(id / 8) + 0.021 + (1 - v) * (height - 0.042)) / 8)
        }
      }
    }
    return { solid, label }
  }
  function finish() {
    const shapes = {
      box: new THREE.BoxGeometry(),
      cylinder: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
      shoulder: new THREE.CylinderGeometry(0.22, 0.5, 1, 12),
    }
    const paint = new THREE.MeshLambertMaterial()
    for (const [kind, list] of Object.entries(solids)) {
      const mesh = new THREE.InstancedMesh(shapes[kind], paint, list.length)
      list.forEach(({ matrix, color }, i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, new THREE.Color(color))
      })
      scene.add(mesh)
    }
    for (const [layer, { positions, uvs }] of Object.entries(surfaces)) {
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
      const material = new THREE.MeshBasicMaterial({
        map: atlas, transparent: layer === 'glass', depthWrite: layer !== 'glass',
      })
      material.color.setScalar(layer === 'glow' ? 1.65 : 0.92)
      scene.add(new THREE.Mesh(geometry, material))
    }
  }
  return { face, finish }
}

function fridge(batches) {
  const { solid, label } = batches.face(0, -3.95)
  solid(0, 1.28, 0.095, 9.78, 2.54, 0.19, '#263742')
  solid(0, 0.093, 0.4, 9.78, 0.18, 0.8, '#474944')
  solid(0, 0.155, 0.4, 9.78, 0.018, 0.805, '#cabfaa')
  solid(0, 2.375, 0.4, 9.78, 0.352, 0.8, '#efe4cb')
  for (let i = 0; i < 8; i++) {
    const cx = (i - 3.5) * 1.22
    label(40 + Math.floor(i / 2) * 2, cx, 2.38, 0.802, 1.21, 0.309, 'glow')
    solid(cx, 1.19, 0.226, 1.18, 2.02, 0.05, '#497281')
    label(28, cx, 1.19, 0.766, 1.182, 2.02, 'glass')
    const handle = cx + (i % 2 === 0 ? 0.54 : -0.54)
    solid(handle, 1.17, 0.791, 0.031, 0.58, 0.052, '#222930')
    solid(handle, 1.17, 0.819, 0.015, 0.54, 0.006, '#748287')
    for (let row = 0; row < 6; row++) {
      const base = 0.213 + row * 0.332
      solid(cx, base - 0.019, 0.496, 1.19, 0.038, 0.50, '#a6c7c9')
      solid(cx, base - 0.026, 0.749, 1.19, 0.028, 0.009, '#283e4c')
      const isBottle = row < 2 || row === 4
      const pitch = 1.104 / 9
      for (let k = 0; k < 9; k++) {
        const x = cx + (k - 4) * pitch
        const id = (i * 3 + row * 5 + Math.floor(k / 3)) % 12
        const [, , baseColor, dark] = products[id]
        const h = isBottle ? 0.189 : 0.209
        const diameter = isBottle ? 0.098 : 0.109
        solid(x, base + h / 2, 0.635, diameter, h, diameter, baseColor, 'cylinder')
        label(id, x, base + h * 0.52, 0.635, diameter, h * 0.86, 'glow', diameter * 0.517)
        if (isBottle) {
          solid(x, base + h + 0.027, 0.635, diameter, 0.055, diameter, baseColor, 'shoulder')
          solid(x, base + h + 0.075, 0.635, 0.045, 0.041, 0.045, dark, 'cylinder')
        } else {
          solid(x, base + h, 0.635, diameter, 0.011, diameter, '#d5e1de', 'cylinder')
        }
        if (k % 3 === 1) label(32 + id % 8, x, base - 0.021, 0.755, 0.132, 0.044)
      }
    }
  }
  for (let i = -4; i <= 4; i++) {
    solid(i * 1.22, 1.194, 0.49, 0.049, 2.04, 0.62, '#273441')
    solid(i * 1.22, 1.194, 0.802, 0.013, 2.03, 0.006, '#c8d7d9')
  }
}

function island(batches, z, index) {
  const center = -2.95
  const { solid } = batches.face(center, z)
  solid(0, 0.062, 0, 3.16, 0.124, 0.777, '#7a5743')
  solid(0, 0.72, 0, 3.14, 1.38, 0.053, '#885b40')
  for (const direction of [-1, 1]) {
    const side = batches.face(center, z, direction === 1 ? 0 : Math.PI)
    const end = batches.face(center + direction * 1.562, z, direction * Math.PI / 2)
    end.solid(0, 0.781, 0, 0.802, 1.38, 0.064, '#dba770')
    end.solid(0, 0.8, 0.035, 0.735, 1.266, 0.008, '#ffe7bf')
    end.label(48 + 2 * index, 0, 0.888, 0.042, 0.65, 0.85)
    end.solid(0, 0.346, 0.043, 0.736, 0.043, 0.008, '#ae4434')
    for (let row = 0; row < 4; row++) {
      const y = 0.168 + 0.332 * row
      side.solid(0, y - 0.023, 0.216, 3.076, 0.047, 0.388, '#f3d8ab')
      side.solid(0, y - 0.041, 0.411, 3.076, 0.009, 0.005, '#ed632f')
      const count = [15, 18, 15, 17][row]
      const pitch = 3.008 / count
      for (let n = 0; n < count; n++) {
        const x = (n + 0.5 - count / 2) * pitch
        const type = (Math.floor(n / 3) + index * 4 + direction + 2 + row * 3) % 10
        const id = type + 12
        const h = 0.218 + (type % 4) * 0.02
        const w = pitch * 0.913
        const dz = 0.37 - (n * 7 % 4) * 0.007
        side.solid(x, y + h / 2, dz - 0.088, w, h, 0.176, products[id][2])
        side.label(id, x, y + h / 2, dz + 0.0015, w, h)
        if (row === 3 || row === 0) {
          side.solid(x, y + h * 0.5, 0.111, w, h, 0.14, products[id][3])
        }
        if (n % 3 === 1) {
          side.label(32 + type % 8, x, y - 0.024, 0.416, 0.135, 0.046)
        }
      }
    }
  }
}

function newsstand(batches) {
  const { solid, label } = batches.face(-4.7, 2.45, Math.PI / 2)
  solid(0, 0.925, -0.184, 2.2, 1.85, 0.16, '#76503f')
  solid(0, 0.097, 0, 2.2, 0.19, 0.53, '#ae7748')
  for (let row = 0; row < 4; row++) {
    const y = 0.22 + row * 0.41
    const z = 0.197 - row * 0.045
    solid(0, y, z - 0.159, 2.18, 0.035, 0.4, '#ebd2a5')
    for (let n = 0; n < 8; n++) {
      const x = (n - 3.5) * 0.264
      solid(x, y + 0.184, z - 0.05, 0.251, 0.35, 0.1, '#f7efce')
      label(22 + (row * 3 + n * 5) % 6, x, y + 0.184, z + 0.002, 0.251, 0.35)
    }
    solid(0, y + 0.04, z + 0.031, 2.14, 0.019, 0.015, '#be9f77')
  }
}

export function buildStock(scene) {
  const batches = createBatches(scene)
  fridge(batches)
  island(batches, 0.3, 0)
  island(batches, -1.65, 1)
  newsstand(batches)
  batches.finish()
}
