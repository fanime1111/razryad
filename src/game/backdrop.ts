// Пиксельный фон матча: тема локации задаёт покрытие, декор и набор предметов.
// Всё рисуется кодом, без внешних файлов: тайлы создаются один раз при старте матча.

import type { LocationTheme, PropKind } from './locations'

const GROUND_TILE = 128
const DECOR_TILE = 384
/** Один «пиксель» предмета в мировых координатах. */
const PX = 6

function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashCell(x: number, y: number, salt: number): number {
  let h = salt ^ Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return (h ^ (h >>> 16)) >>> 0
}

function makeGroundTile(theme: LocationTheme): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = GROUND_TILE
  canvas.height = GROUND_TILE
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  ctx.fillStyle = theme.base
  ctx.fillRect(0, 0, GROUND_TILE, GROUND_TILE)

  if (theme.style === 'planks') {
    // Паркет: доски в два оттенка, смещённые торцы, сучки и стыки.
    const plank = 16
    for (let row = 0; row < GROUND_TILE / plank; row += 1) {
      const y = row * plank
      ctx.fillStyle = row % 2 === 0 ? theme.slabA : theme.slabB
      ctx.fillRect(0, y, GROUND_TILE, plank - 1)

      // Фаска: светлая кромка сверху, тёмная снизу.
      ctx.fillStyle = 'rgba(255, 226, 175, 0.06)'
      ctx.fillRect(0, y, GROUND_TILE, 1)
      ctx.fillStyle = theme.seam
      ctx.fillRect(0, y + plank - 1, GROUND_TILE, 1)

      // Торец доски — смещается от ряда к ряду.
      const joint = (row * 29 + 11) % GROUND_TILE
      ctx.fillStyle = theme.grain
      ctx.fillRect(joint, y, 1, plank - 1)

      const random = mulberry32(937 + row * 71)
      for (let i = 0; i < 9; i += 1) {
        const x = Math.floor(random() * GROUND_TILE)
        const gy = y + 1 + Math.floor(random() * (plank - 3))
        const long = 3 + Math.floor(random() * 9)
        ctx.fillStyle = random() < 0.5 ? 'rgba(255, 220, 170, 0.05)' : 'rgba(0, 0, 0, 0.22)'
        ctx.fillRect(x, gy, long, 1)
      }
      for (let i = 0; i < 2; i += 1) {
        const kx = Math.floor(random() * (GROUND_TILE - 3))
        const ky = y + 3 + Math.floor(random() * (plank - 7))
        ctx.fillStyle = theme.grain
        ctx.fillRect(kx, ky, 2, 2)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)'
        ctx.fillRect(kx + 1, ky + 2, 1, 1)
      }
    }
  } else if (theme.style === 'concrete') {
    // Бетонные плиты 32×32 со швами, фаской, болтами и трещинами.
    const slab = 32
    for (let row = 0; row < GROUND_TILE / slab; row += 1) {
      for (let col = 0; col < GROUND_TILE / slab; col += 1) {
        const x = col * slab
        const y = row * slab
        // Оттенок плиты — детерминированный, без «шахматки» и провалов в чёрный.
        const h = (Math.imul(row + 1, 374761393) ^ Math.imul(col + 1, 668265263)) >>> 0
        ctx.fillStyle = (h >>> 13) % 2 === 0 ? theme.slabA : theme.slabB
        ctx.fillRect(x, y, slab, slab)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.03)'
        ctx.fillRect(x, y, slab, 1)
        ctx.fillRect(x, y, 1, slab)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.22)'
        ctx.fillRect(x, y + slab - 1, slab, 1)
        ctx.fillRect(x + slab - 1, y, 1, slab)

        // Болт в углу плиты.
        ctx.fillStyle = theme.grain
        ctx.fillRect(x + 2, y + 2, 2, 2)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)'
        ctx.fillRect(x + 2, y + 2, 1, 1)
      }
    }

    const random = mulberry32(1517)
    for (let i = 0; i < 60; i += 1) {
      const x = Math.floor(random() * GROUND_TILE)
      const y = Math.floor(random() * GROUND_TILE)
      ctx.fillStyle = random() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.2)'
      ctx.fillRect(x, y, 2 + Math.floor(random() * 4), 1)
    }
  } else if (theme.style === 'roof') {
    // Рубероид: широкие полосы, шов с наплывом и гравий. Без «кирпичной» кладки.
    const band = 32
    for (let row = 0; row < GROUND_TILE / band; row += 1) {
      const y = row * band
      ctx.fillStyle = row % 2 === 0 ? theme.slabA : theme.slabB
      ctx.fillRect(0, y, GROUND_TILE, band)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)'
      ctx.fillRect(0, y, GROUND_TILE, 1)
      // Шов: тёмная линия и светлый блик.
      ctx.fillStyle = theme.seam
      ctx.fillRect(0, y + band - 2, GROUND_TILE, 2)
      ctx.fillStyle = 'rgba(150, 170, 195, 0.07)'
      ctx.fillRect(0, y + band - 4, GROUND_TILE, 1)
    }

    const random = mulberry32(2711)
    for (let i = 0; i < 240; i += 1) {
      const x = Math.floor(random() * GROUND_TILE)
      const y = Math.floor(random() * GROUND_TILE)
      const tone = random()
      ctx.fillStyle = tone < 0.4
        ? 'rgba(150, 168, 190, 0.16)'
        : tone < 0.72
          ? 'rgba(0, 0, 0, 0.26)'
          : 'rgba(210, 222, 235, 0.09)'
      ctx.fillRect(x, y, 1 + Math.floor(random() * 2), 1)
    }
    // Пятна залитой мастики — едва заметные, чтобы не рябило.
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.06)'
      ctx.fillRect(
        Math.floor(random() * GROUND_TILE),
        Math.floor(random() * GROUND_TILE),
        18 + Math.floor(random() * 30),
        10 + Math.floor(random() * 16),
      )
    }
  } else {
    // Печатная плата: зелёная маска и мелкая стеклоткань.
    const random = mulberry32(7151)
    for (let i = 0; i < 120; i += 1) {
      const x = Math.floor(random() * GROUND_TILE)
      const y = Math.floor(random() * GROUND_TILE)
      const tone = random()
      ctx.fillStyle = tone < 0.5
        ? 'rgba(80, 170, 120, 0.13)'
        : tone < 0.8
          ? 'rgba(0, 0, 0, 0.18)'
          : 'rgba(150, 220, 180, 0.06)'
      ctx.fillRect(x, y, 2, 2)
    }
    for (let i = 0; i < 10; i += 1) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.025)'
      ctx.fillRect(Math.floor(random() * GROUND_TILE), Math.floor(random() * GROUND_TILE), 3, 1)
    }
  }

  return canvas
}

function makeDecorTile(theme: LocationTheme): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = DECOR_TILE
  canvas.height = DECOR_TILE
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const random = mulberry32(4211)

  if (theme.style === 'circuit') {
    // Печатная плата: связная сеть дорожек, площадки и шелкография.
    // Линии выходят за края тайла, поэтому соседние тайлы стыкуются в единую плату.
    const gold = '#d8a94a'
    const goldDark = '#a87f2c'
    const pad = (x: number, y: number, size = 5): void => {
      ctx.fillStyle = gold
      ctx.fillRect(x - size, y - size, size * 2, size * 2)
      ctx.fillStyle = theme.seam
      ctx.fillRect(x - 1, y - 1, 2, 2)
    }
    const hLine = (y: number, from: number, to: number): void => {
      ctx.fillStyle = goldDark
      ctx.fillRect(from, y + 1, to - from, 3)
      ctx.fillStyle = gold
      ctx.fillRect(from, y, to - from, 2)
    }
    const vLine = (x: number, from: number, to: number): void => {
      ctx.fillStyle = goldDark
      ctx.fillRect(x + 1, from, 3, to - from)
      ctx.fillStyle = gold
      ctx.fillRect(x, from, 2, to - from)
    }

    // Горизонтальные шины через весь тайл.
    for (let i = 0; i < 3; i += 1) {
      const y = 30 + Math.floor(random() * 26) + i * 118
      hLine(y, 0, DECOR_TILE)
      pad(24 + Math.floor(random() * 60), y + 1)
      pad(DECOR_TILE - 30 - Math.floor(random() * 50), y + 1)
    }
    // Вертикальные шины.
    for (let i = 0; i < 2; i += 1) {
      const x = 30 + Math.floor(random() * 40) + i * 168
      vLine(x, 0, DECOR_TILE)
      pad(x + 1, 30 + Math.floor(random() * 40))
    }
    // Г-образные трассы: с левого края уходят вверх или вниз.
    for (let i = 0; i < 2; i += 1) {
      const y = 40 + Math.floor(random() * (DECOR_TILE - 90))
      const x = 90 + Math.floor(random() * (DECOR_TILE - 180))
      hLine(y, 0, x)
      if (i % 2 === 0) vLine(x, 0, y)
      else vLine(x, y, DECOR_TILE)
      pad(x + 1, y + 1)
    }

    // Ряд контактных площадок — как у разъёма.
    for (let p = 0; p < 7; p += 1) {
      const px = 30 + p * 16
      const py = 316 + Math.floor(random() * 8)
      ctx.fillStyle = gold
      ctx.fillRect(px, py, 6, 10)
      ctx.fillStyle = '#0a2b1b'
      ctx.fillRect(px + 2, py + 3, 2, 4)
    }

    // Шелкография: контуры корпусов, выводы, подписи.
    for (let i = 0; i < 3; i += 1) {
      const x = 20 + Math.floor(random() * (DECOR_TILE - 110))
      const y = 20 + Math.floor(random() * (DECOR_TILE - 70))
      const w = 36 + Math.floor(random() * 40)
      const h = 22 + Math.floor(random() * 24)
      ctx.strokeStyle = 'rgba(225, 240, 230, 0.3)'
      ctx.lineWidth = 1
      ctx.strokeRect(x + 0.5, y + 0.5, w, h)
      // Ножки по бокам.
      for (let py = y + 3; py < y + h - 2; py += 6) {
        ctx.fillStyle = gold
        ctx.fillRect(x - 3, py, 4, 3)
        ctx.fillRect(x + w - 1, py, 4, 3)
      }
      ctx.fillStyle = 'rgba(225, 240, 230, 0.32)'
      ctx.fillRect(x + 4, y + 4, 10 + Math.floor(random() * 12), 2)
      ctx.fillRect(x + 4, y + 8, 6, 1)
    }

    // Одиночные переходные отверстия.
    for (let i = 0; i < 8; i += 1) {
      pad(
        10 + Math.floor(random() * (DECOR_TILE - 20)),
        10 + Math.floor(random() * (DECOR_TILE - 20)),
        3,
      )
    }

    for (let i = 0; i < 12; i += 1) {
      ctx.fillStyle = random() < 0.5 ? theme.decor.speckA : theme.decor.speckB
      ctx.fillRect(Math.floor(random() * DECOR_TILE), Math.floor(random() * DECOR_TILE), 2, 1)
    }
    return canvas
  }

  // Кабельные трассы: извилистые линии с редкими искрами.
  for (let cable = 0; cable < 3; cable += 1) {
    let x = Math.floor(random() * DECOR_TILE)
    let y = Math.floor(random() * DECOR_TILE)
    ctx.fillStyle = cable % 2 === 0 ? theme.decor.cableA : theme.decor.cableB
    for (let step = 0; step < 26; step += 1) {
      const dir = Math.floor(random() * 4)
      if (dir === 0) x += 3
      else if (dir === 1) x -= 3
      else if (dir === 2) y += 3
      else y -= 3
      x = (x + DECOR_TILE) % DECOR_TILE
      y = (y + DECOR_TILE) % DECOR_TILE
      ctx.fillRect(x, y, 2, 2)
    }
    ctx.fillStyle = cable === 0 ? theme.decor.glowA : theme.decor.glowB
    ctx.fillRect(x, y, 3, 3)
  }

  // Пятна и потёртости — крупные и мягкие, чтобы пол не был ватным.
  for (let i = 0; i < 5; i += 1) {
    const x = Math.floor(random() * DECOR_TILE)
    const y = Math.floor(random() * DECOR_TILE)
    const w = 26 + Math.floor(random() * 50)
    const h = 16 + Math.floor(random() * 30)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'
    ctx.fillRect(x, y, w, h)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)'
    ctx.fillRect(x + 6, y + 4, w - 12, h - 8)
  }

  // Светлые крапинки и мелкий мусор.
  for (let i = 0; i < 26; i += 1) {
    ctx.fillStyle = random() < 0.5 ? theme.decor.speckA : theme.decor.speckB
    ctx.fillRect(Math.floor(random() * DECOR_TILE), Math.floor(random() * DECOR_TILE), 2, 1)
  }

  return canvas
}

/** Предмет на полу: координаты в «пикселях» PX, только прямоугольники. */
function drawProp(
  ctx: CanvasRenderingContext2D,
  kind: PropKind,
  theme: LocationTheme,
  random: () => number,
): void {
  const p = theme.prop
  const C = {
    o: p.dark,
    a: p.wood,
    b: p.woodLight,
    m: p.metal,
    l: p.metalLight,
    f: p.fabric,
    F: p.fabricLight,
    g: p.glow,
    w: '#dbe4ee',
    y: '#f2b84b',
    G: '#d8a94a',
    S: '#aab6c4',
    p: '#122019',
    P: '#3b5846',
    r: '#fb7185',
    c: '#67e8f9',
  }

  const r = (x: number, y: number, w: number, h: number, color: string): void => {
    ctx.fillStyle = color
    ctx.fillRect(
      Math.round(x) * PX,
      Math.round(y) * PX,
      Math.max(1, Math.round(w)) * PX,
      Math.max(1, Math.round(h)) * PX,
    )
  }

  switch (kind) {
    case 'rug': {
      const w = 16 + Math.floor(random() * 6)
      const h = 10 + Math.floor(random() * 3)
      r(-w / 2 + 1, -h / 2 + 1, w, h, 'rgba(0, 0, 0, 0.26)')
      r(-w / 2, -h / 2, w, h, C.f)
      r(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, C.F)
      r(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4, C.f)
      // Узор: рамка и ромбы.
      r(-w / 2 + 3, -h / 2 + 3, w - 6, 1, C.F)
      r(-w / 2 + 3, h / 2 - 4, w - 6, 1, C.F)
      for (let i = 1; i < 4; i += 1) {
        const cx = -w / 2 + 4 + i * ((w - 8) / 4)
        r(cx, -1, 2, 3, C.F)
        r(cx - 1, 0, 4, 1, C.F)
      }
      for (let i = -w / 2 + 1; i < w / 2 - 1; i += 2) {
        r(i, h / 2, 1, 1, C.F)
        r(i, -h / 2 - 1, 1, 1, C.F)
      }
      break
    }
    case 'papers': {
      const count = 2 + Math.floor(random() * 3)
      for (let i = 0; i < count; i += 1) {
        const x = (random() - 0.5) * 9
        const y = (random() - 0.5) * 6
        r(x - 3, y - 4, 7, 8, i % 2 === 0 ? '#9aa8ba' : '#78879a')
        r(x - 2, y - 2, 4, 1, '#4d5c70')
        r(x - 2, y, 3, 1, '#4d5c70')
        r(x - 2, y + 2, 4, 1, '#4d5c70')
      }
      break
    }
    case 'box': {
      const w = 9 + Math.floor(random() * 3)
      const h = 8 + Math.floor(random() * 2)
      r(-w / 2 + 1, h / 2 - 1, w, 1, 'rgba(0, 0, 0, 0.26)')
      r(-w / 2, -h / 2, w, h, C.b)
      r(-w / 2, -h / 2, w, 2, C.a)
      r(-w / 2, -h / 2 + 2, w, 1, 'rgba(0, 0, 0, 0.3)')
      r(-1, -h / 2, 2, h, 'rgba(222, 202, 160, 0.75)')
      r(-w / 2, h / 2 - 1, w, 1, C.a)
      break
    }
    case 'socket': {
      r(-3, -4, 6, 8, C.l)
      r(-2, -3, 4, 6, C.o)
      r(-1, -1, 1, 2, '#05090d')
      r(1, -1, 1, 2, '#05090d')
      r(-0.5, 2, 1, 1, C.g)
      break
    }
    case 'cable': {
      let x = -9 - random() * 3
      let y = (random() - 0.5) * 3
      const color = theme.decor.cableA
      for (let step = 0; step < 12; step += 1) {
        r(x, y, 1.5, 1.5, color)
        x += 1.2
        y += random() < 0.55 ? 0 : random() < 0.5 ? 1 : -1
      }
      r(-10, y - 1, 2, 3, C.m)
      r(x - 1, y, 1, 1, theme.decor.glowB)
      break
    }
    case 'toolbox': {
      r(-5, -2.5, 10, 6, C.m)
      r(-5, -3.5, 10, 2, C.l)
      r(-4, -3.5, 3, 1, C.o)
      r(-2, -5.5, 1, 2, C.l)
      r(1, -5.5, 1, 2, C.l)
      r(-2, -4.5, 4, 1, C.l)
      r(-1, -0.5, 2, 2, C.g)
      r(-5, 2.5, 10, 1, 'rgba(0, 0, 0, 0.3)')
      break
    }
    case 'crate': {
      const s = 10 + Math.floor(random() * 3)
      r(-s / 2 + 1, s / 2 - 0.5, s, 1, 'rgba(0, 0, 0, 0.26)')
      r(-s / 2, -s / 2, s, s, C.a)
      r(-s / 2, -s / 2, s, 1, C.b)
      r(-s / 2, s / 2 - 1, s, 1, C.b)
      r(-s / 2, -s / 2, 1, s, C.b)
      r(s / 2 - 1, -s / 2, 1, s, C.b)
      for (let i = 1; i < s - 1; i += 1) {
        r(-s / 2 + i, -s / 2 + i, 1, 1, C.b)
        r(s / 2 - 1 - i, -s / 2 + i, 1, 1, C.b)
      }
      break
    }
    case 'pipe': {
      const len = 20 + Math.floor(random() * 10)
      r(-len / 2, 2, len, 1.5, 'rgba(0, 0, 0, 0.26)')
      r(-len / 2, -3, len, 5, C.m)
      r(-len / 2, -3, len, 1, C.l)
      r(-len / 2, 1, len, 1, C.o)
      for (let i = -len / 2 + 2; i < len / 2 - 1; i += 7) {
        r(i, -4, 1, 7, C.l)
      }
      break
    }
    case 'puddle': {
      const shape: Array<[number, number]> = [
        [-3, 6],
        [-5, 10],
        [-6, 12],
        [-5, 10],
        [-3, 6],
      ]
      for (let i = 0; i < shape.length; i += 1) {
        r(shape[i][0], -2 + i, shape[i][1], 1, 'rgba(8, 20, 30, 0.6)')
      }
      r(-2, -1, 3, 1, theme.decor.glowA)
      r(1, 1, 2, 1, theme.decor.glowA)
      break
    }
    case 'barrel': {
      r(-4, 6, 8, 1, 'rgba(0, 0, 0, 0.26)')
      r(-4, -6, 8, 12, C.m)
      r(-4, -6, 2, 12, C.l)
      r(2, -6, 1, 12, 'rgba(0, 0, 0, 0.35)')
      r(-4, -3, 8, 1, C.o)
      r(-4, 2, 8, 1, C.o)
      r(-1, 0, 2, 2, C.g)
      break
    }
    case 'pallet': {
      r(-7, 5, 14, 1, 'rgba(0, 0, 0, 0.24)')
      for (let i = 0; i < 7; i += 1) {
        r(-7, -5 + i * 1.5, 14, 1, C.a)
      }
      r(-7, -5, 1, 10, C.b)
      r(6, -5, 1, 10, C.b)
      r(-7, 2.5, 14, 1, C.o)
      break
    }
    case 'vent': {
      r(-7, 5, 14, 1, 'rgba(0, 0, 0, 0.26)')
      r(-7, -5, 14, 10, C.m)
      r(-6, -4, 12, 8, C.o)
      for (let i = -2; i <= 2; i += 1) {
        r(-6, i, 12, 1, C.l)
      }
      r(-7, -5, 1, 1, C.l)
      r(6, -5, 1, 1, C.l)
      r(-7, 4, 1, 1, C.l)
      r(6, 4, 1, 1, C.l)
      break
    }
    case 'antenna': {
      r(-2, 3, 4, 1, 'rgba(0, 0, 0, 0.22)')
      r(-0.5, -15, 1, 17, C.m)
      r(-5, -14, 11, 1, C.m)
      r(-4, -11, 9, 1, C.m)
      r(-3, -8, 7, 1, C.m)
      r(-3, 2, 7, 1, C.l)
      r(-0.5, -16, 1, 1, C.g)
      r(-3, 3, 1, 1, C.m)
      r(2, 3, 1, 1, C.m)
      break
    }
    case 'chip': {
      r(-6, 6, 12, 1, 'rgba(0, 0, 0, 0.3)')
      // Контактная площадка под чипом.
      r(-6.5, -5, 13, 10, '#0e1a13')
      r(-6, -4.5, 12, 9, C.P)
      r(-5.5, -4, 11, 7.5, '#4d6d57')
      // Метка первого вывода и ключ.
      r(-5, -3.5, 1, 1, '#e2e8f0')
      r(-1, -4.5, 2, 1, C.p)
      // Ножки: золотые площадки с обеих сторон.
      for (let i = -3; i <= 3; i += 2) {
        r(-7, i, 1, 1, C.G)
        r(6, i, 1, 1, C.G)
        r(-7.5, i, 0.5, 1, C.S)
        r(7, i, 0.5, 1, C.S)
      }
      // Маркировка корпуса.
      r(-3, 0, 6, 1, '#d7e3da')
      r(-3, 2, 4, 1, C.G)
      break
    }
    case 'capacitor': {
      r(-3, 6, 6, 1, 'rgba(0, 0, 0, 0.28)')
      r(-2.5, -7, 1, 2, C.S)
      r(1.5, -7, 1, 2, C.S)
      r(-2.5, -5.5, 5, 11, '#1d3a4a')
      r(-2.5, -5.5, 1, 11, '#4f7484')
      r(1.5, -5.5, 1, 11, 'rgba(0, 0, 0, 0.4)')
      r(-2, -6, 4, 1, C.S)
      r(-2.5, 2.5, 5, 1.5, C.S)
      r(-0.5, -4, 1, 1, C.g)
      break
    }
    case 'resistor': {
      r(-3.5, 4, 7, 1, 'rgba(0, 0, 0, 0.24)')
      r(-6, 0, 2, 1, C.S)
      r(4, 0, 2, 1, C.S)
      r(-4.5, -2, 9, 4, '#d8b98a')
      r(-4.5, -2, 9, 1, '#efd9b4')
      r(-2.5, -2, 1, 4, '#7c3aed')
      r(-0.5, -2, 1, 4, '#dc2626')
      r(1.5, -2, 1, 4, C.y)
      break
    }
    case 'connector': {
      r(-5, 4, 10, 1, 'rgba(0, 0, 0, 0.26)')
      r(-5, -3, 10, 6, C.p)
      r(-5, -3, 10, 1, '#2c4436')
      for (let i = -4; i <= 4; i += 1.5) {
        r(i, -1.5, 1, 3, C.G)
      }
      r(-5, 2, 10, 1, C.S)
      break
    }
    case 'drain': {
      r(-5, 5, 10, 1, 'rgba(0, 0, 0, 0.28)')
      r(-5, -5, 10, 10, C.l)
      r(-4, -4, 8, 8, C.o)
      for (let i = -3; i <= 3; i += 2) {
        r(-3.5, i, 7, 1, C.l)
      }
      break
    }
    case 'lamp': {
      // Тёплое пятно света на полу и маленькое основание.
      r(-2, -1, 4, 4, C.m)
      r(-1, 0, 2, 2, theme.decor.glowA)
      r(-3, 3, 6, 1, 'rgba(0, 0, 0, 0.24)')
      break
    }
  }
}

/** Компактные пары/кучки, чтобы предметы лежали по смыслу, а не россыпью. */
const CLUSTERS: Partial<Record<PropKind, PropKind[]>> = {
  rug: ['papers', 'socket', 'lamp'],
  box: ['toolbox', 'cable'],
  crate: ['box', 'papers'],
  pallet: ['barrel', 'crate'],
  vent: ['pipe', 'cable'],
  antenna: ['pipe'],
  chip: ['capacitor', 'resistor'],
  connector: ['resistor'],
  drain: ['pipe', 'puddle'],
}

/** Фон рисуется в мировых координатах и скроллится вместе с камерой. */
export class Backdrop {
  private readonly theme: LocationTheme
  private readonly salt: number
  private ground: CanvasPattern | null = null
  private decor: CanvasPattern | null = null

  constructor(theme: LocationTheme) {
    this.theme = theme
    let salt = 2166136261
    for (let i = 0; i < theme.style.length; i += 1) {
      salt = Math.imul(salt ^ theme.style.charCodeAt(i), 16777619)
    }
    this.salt = salt >>> 0
  }

  init(ctx: CanvasRenderingContext2D): void {
    if (this.ground) return
    this.ground = ctx.createPattern(makeGroundTile(this.theme), 'repeat')
    this.decor = ctx.createPattern(makeDecorTile(this.theme), 'repeat')

    // Крупнее пиксель покрытия: тайлы рисуются в 2 раза больше.
    if (typeof DOMMatrix !== 'undefined') {
      const matrix = new DOMMatrix([2, 0, 0, 2, 0, 0])
      this.ground?.setTransform(matrix)
      this.decor?.setTransform(matrix)
    }
  }

  draw(
    ctx: CanvasRenderingContext2D,
    left: number,
    top: number,
    right: number,
    bottom: number,
  ): void {
    const width = right - left
    const height = bottom - top

    ctx.fillStyle = this.theme.base
    ctx.fillRect(left, top, width, height)
    const smoothing = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = false

    if (this.ground) {
      ctx.fillStyle = this.ground
      ctx.fillRect(left, top, width, height)
    }
    if (this.decor) {
      ctx.fillStyle = this.decor
      ctx.fillRect(left, top, width, height)
    }

    ctx.imageSmoothingEnabled = smoothing
    this.drawProps(ctx, left, top, right, bottom)
  }

  /** Предметы по мировым ячейкам: редко, но кучками и с тенью. */
  private drawProps(
    ctx: CanvasRenderingContext2D,
    left: number,
    top: number,
    right: number,
    bottom: number,
  ): void {
    const kinds = this.theme.props
    if (kinds.length === 0) return

    const circuit = this.theme.style === 'circuit'
    // На плате детали — часть рисунка, поэтому их чуть больше. На полу — реже.
    const cell = circuit ? 430 : 520
    const skipChance = circuit ? 0.12 : 0.28
    const clearRadius = circuit ? 150 : 200

    const startX = Math.floor(left / cell) - 1
    const endX = Math.floor(right / cell) + 1
    const startY = Math.floor(top / cell) - 1
    const endY = Math.floor(bottom / cell) + 1

    ctx.save()
    ctx.imageSmoothingEnabled = false
    for (let cy = startY; cy <= endY; cy += 1) {
      for (let cx = startX; cx <= endX; cx += 1) {
        const random = mulberry32(hashCell(cx, cy, this.salt))
        if (random() < skipChance) continue

        const kind = kinds[Math.floor(random() * kinds.length)]
        const x = cx * cell + 70 + random() * (cell - 140)
        const y = cy * cell + 70 + random() * (cell - 140)
        // Не заваливаем стартовую площадку.
        if (Math.hypot(x, y) < clearRadius) continue

        this.drawPropAt(ctx, kind, x, y, random)

        const partners = CLUSTERS[kind]
        if (partners && partners.length > 0 && random() < 0.5) {
          const mate = partners[Math.floor(random() * partners.length)]
          const angle = random() * Math.PI * 2
          const distance = 48 + random() * 44
          this.drawPropAt(
            ctx,
            mate,
            x + Math.cos(angle) * distance,
            y + Math.sin(angle) * distance,
            random,
          )
        }
      }
    }
    ctx.restore()
  }

  private drawPropAt(
    ctx: CanvasRenderingContext2D,
    kind: PropKind,
    x: number,
    y: number,
    random: () => number,
  ): void {
    ctx.save()
    ctx.translate(Math.round(x / PX) * PX, Math.round(y / PX) * PX)

    // Мягкая тень под предметом, чтобы он не «плавал» на полу.
    if (kind !== 'lamp' && kind !== 'puddle' && kind !== 'cable') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)'
      ctx.fillRect(-4 * PX, 1.5 * PX, 8 * PX, 2 * PX)
    }

    if (kind === 'lamp') {
      // Радиальное световое пятно — единственное сглаженное место, оно про свет.
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 9 * PX)
      glow.addColorStop(0, 'rgba(242, 184, 75, 0.22)')
      glow.addColorStop(0.55, 'rgba(242, 184, 75, 0.09)')
      glow.addColorStop(1, 'rgba(242, 184, 75, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(0, 0, 9 * PX, 0, Math.PI * 2)
      ctx.fill()
    }

    drawProp(ctx, kind, this.theme, random)
    ctx.restore()
  }
}
