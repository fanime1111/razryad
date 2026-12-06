// Пиксельные спрайты: рисуем из символьных карт в offscreen-canvas.
// Никаких внешних ассетов и анимаций — только статичные кадры, как в 16-бит играх.

interface PixelArt {
  rows: string[]
  palette: Record<string, string>
}

interface Sprite {
  canvas: HTMLCanvasElement
  white: HTMLCanvasElement
  width: number
  height: number
}

export type SpriteKey =
  | 'player'
  | 'charger'
  | 'incandescent'
  | 'standby_tv'
  | 'kettle_scale'
  | 'open_fridge'
  | 'old_cable'
  | 'boiler'
  | 'transformer'
  | 'overload_boss'
  | 'boss_blackout'
  | 'miniboss_shortcircuit'
  | 'miniboss_surge'
  | 'miniboss_phantom'
  | 'miniboss_brownout'
  | 'spark'
  | 'capacitor'
  | 'chest'
  | 'bolt'

const ART: Record<SpriteKey, PixelArt> = {
  player: {
    palette: {
      p: '#0b3b4a',
      c: '#22d3ee',
      b: '#67e8f9',
      w: '#f0fdff',
      k: '#062a33',
    },
    rows: [
      '....pppp....',
      '..ppccccpp..',
      '.pcbbbbbbcp.',
      'pcbwwwwwwbcp',
      'pcbwwwwwwbcp',
      'pcbwkwwkwbcp',
      'pcbwwwwwwbcp',
      'pcbwwwwwwbcp',
      '.pcbbbbbbcp.',
      '..ppccccpp..',
      '....pppp....',
      '............',
    ],
  },
  charger: {
    palette: {
      o: '#3a2a08',
      y: '#f6c453',
      d: '#c98f1e',
      w: '#fff3c4',
      g: '#94a3b8',
      s: '#1f2937',
    },
    rows: [
      '..g....g....',
      '..g....g....',
      '.oooooooooo.',
      '.oyyyyyyyyo.',
      '.oywwwwwwyo.',
      '.oyyyyyyyyo.',
      '.oyddddddyo.',
      '.oyyyyyyyyo.',
      '.oyooooooyo.',
      '.oyoyyyyoyo.',
      '.oooooooooo.',
      '...ssssss...',
    ],
  },
  incandescent: {
    palette: {
      o: '#4a2a10',
      y: '#fb923c',
      l: '#fed7aa',
      w: '#fff7ed',
      g: '#9ca3af',
    },
    rows: [
      '....oooo....',
      '...oyyyyo...',
      '..oyllllyo..',
      '.oyllwwwlyo.',
      '.oyllwwwlyo.',
      '.oyllllllyo.',
      '..oyllllyo..',
      '..oyyyyyyo..',
      '...oyyyyo...',
      '...oggggo...',
      '...oggggo...',
      '...oooooo...',
      '............',
      '............',
    ],
  },
  standby_tv: {
    palette: {
      o: '#2b1015',
      r: '#f87171',
      d: '#7f1d1d',
      s: '#1f2937',
      w: '#fecaca',
    },
    rows: [
      'oooooooooooo',
      'orrrrrrrrrro',
      'orooooooooro',
      'orowwwwwwwro',
      'orowwwwwwwro',
      'orooooooooro',
      'orrrrrrrrrro',
      'oooooooooooo',
      '..ss....ss..',
    ],
  },
  kettle_scale: {
    palette: {
      o: '#1a2e05',
      g: '#a3e635',
      d: '#4d7c0f',
      l: '#ecfccb',
      s: '#64748b',
    },
    rows: [
      '......oo......',
      '.....oggo.....',
      '....oggggo....',
      '...oooooooo...',
      '..oggggggggo..',
      '.oggllllllggo.',
      '.oggllllllggo.',
      '.oggggggggggo.',
      '.ogggddddgggo.',
      '.oggggggggggo.',
      '..oggggggggo..',
      '...oooooooo...',
      '....o....o....',
      '...oo....oo...',
    ],
  },
  open_fridge: {
    palette: {
      o: '#0c2a3d',
      b: '#38bdf8',
      l: '#bae6fd',
      w: '#e0f2fe',
      s: '#64748b',
      k: '#0f172a',
    },
    rows: [
      'oooooooooooo',
      'obbbbbbbbbbo',
      'obllllllllbo',
      'obllllllllbo',
      'obllllllllbo',
      'obllllllllbo',
      'oboooooooobo',
      'obllllllllbo',
      'oblllllllsbo',
      'oblllllllsbo',
      'obllllllllbo',
      'obllllllllbo',
      'obllllllllbo',
      'oboooooooobo',
      'obllllllllbo',
      'obllllllllbo',
      'obllllllllbo',
      'obllllllllbo',
      'obbbbbbbbbbo',
      'oooooooooooo',
    ],
  },
  old_cable: {
    palette: {
      o: '#1c1917',
      c: '#3f2d1c',
      y: '#fbbf24',
      w: '#fef3c7',
      d: '#78350f',
    },
    rows: [
      '..............',
      '...oooooo.....',
      '..occcccco....',
      '..oco..oco....',
      '..oco..oco....',
      '..occcccco....',
      '..occcccco....',
      '..occyycco....',
      '.oooywwyoo....',
      '...oooooo.....',
    ],
  },
  boiler: {
    palette: {
      o: '#3b1a0c',
      w: '#e5e7eb',
      m: '#9ca3af',
      r: '#f97316',
      y: '#fbbf24',
    },
    rows: [
      '...oooooo...',
      '..owwwwwwo..',
      '..owrrrrwo..',
      '..owryyrwo..',
      '..owrrrrwo..',
      '..owwwwwwo..',
      '..owmmmmwo..',
      '..owwwwwwo..',
      '..owwwwwwo..',
      '..owwwwwwo..',
      '..owwwwwwo..',
      '..owwwwwwo..',
      '..owmmmmwo..',
      '..owwwwwwo..',
      '..owwwwwwo..',
      '..owwwwwwo..',
      '..owwwwwwo..',
      '..oooooooo..',
      '...o....o...',
      '..oo....oo..',
    ],
  },
  transformer: {
    palette: {
      o: '#241a3d',
      p: '#a78bfa',
      d: '#6d28d9',
      m: '#64748b',
      y: '#fbbf24',
      w: '#ede9fe',
    },
    rows: [
      '..m..........m..',
      '..m..........m..',
      '.oooooooooooooo.',
      '.opwwwwwwwwwwpo.',
      '.oppppppppppppo.',
      '.oppooooooooppo.',
      '.oppoyyyyyyoppo.',
      '.oppooooooooppo.',
      '.oppppppppppppo.',
      '.oppppppppppppo.',
      '.opppddddddpppo.',
      '.oppppppppppppo.',
      '.oooooooooooooo.',
      '...o........o...',
      '..oo........oo..',
      '................',
    ],
  },
  overload_boss: {
    palette: {
      o: '#3b0a12',
      r: '#fb7185',
      d: '#9f1239',
      w: '#ffe4e6',
      k: '#160208',
      y: '#f2b84b',
    },
    rows: [
      '..o..............o..',
      '.ooo............ooo.',
      '.orry..........yrro.',
      '.orrry........yrrro.',
      '..orrrrooooooorrrro.',
      '...orrrrrrrrrrrro...',
      '..orrrrrrrrrrrrrro..',
      '.orrrrrrrrrrrrrrrro.',
      'orrrrwwrrrrrrwwrrrro',
      'orrrwwwwrrrrwwwwrrro',
      'orrrwwkwwrrwwkwwrrro',
      'orrrwwwwrrrrwwwwrrro',
      'orrrrrwwwwwwwwrrrrro',
      '.orrrrrrrrrrrrrrrro.',
      '.orrrrrrkkkkrrrrrro.',
      '..orrrrkkkkkkrrrro..',
      '..orrrrkkkkkkrrrro..',
      '...orrrkkkkkkrrro...',
      '....orrrrrrrrrro....',
      '.....orrrrrrrro.....',
      '......oooooooo......',
    ],
  },
  boss_blackout: {
    palette: {
      o: '#2a0616',
      p: '#f472b6',
      d: '#9d174d',
      w: '#fce7f3',
      k: '#12010a',
      y: '#f2b84b',
    },
    rows: [
      '..o............o..',
      '.ooo..........ooo.',
      '.oppo........oppo.',
      '.opppoooooooopppo.',
      '.oppppppppppppppo.',
      '..oppppppppppppo..',
      '.oppppppppppppppo.',
      'oppppppppppppppppo',
      'opppwwppppppwwpppo',
      'oppwwwwppppwwwwppo',
      'oppwwkkwppwwkkwppo',
      'opppwwppppppwwpppo',
      '.oppppppppppppppo.',
      '..oppppkkkkkkppo..',
      '..oppppkkkkkkppo..',
      '...oppkkkkkkkppo..',
      '....opppppppppo...',
      '.....opppppppo....',
      '......oooooooo....',
    ],
  },
  miniboss_shortcircuit: {
    palette: {
      o: '#3a2a08',
      y: '#facc15',
      w: '#fffbe6',
      d: '#b45309',
    },
    rows: [
      '..o........o..',
      '..oo......oo..',
      '...oyyyyyyo...',
      '..oywwwwwwyo..',
      '.oywwyyyywwyo.',
      '.oywyyyyyywyo.',
      '.oywwyyyywwyo.',
      '..oywwwwwwyo..',
      '...oyyyyyyo...',
      '..oo..yy..oo..',
      '.oo...yy...oo.',
      '....oyyyyo....',
    ],
  },
  miniboss_surge: {
    palette: {
      o: '#0c2a3d',
      b: '#38bdf8',
      w: '#e0f2fe',
      d: '#0369a1',
    },
    rows: [
      '..o........o..',
      '.ooo......ooo.',
      '.obbo....obbo.',
      '..obbo..obbo..',
      '...obboobbo...',
      '..obbbbbbbbo..',
      '.obwwwwwwwwbo.',
      '.obwbbbbbbwbo.',
      '.obwwwwwwwwbo.',
      '..obbbbbbbbo..',
      '...obbbbbbo...',
      '..o..obbo..o..',
      '.oo...oo...oo.',
    ],
  },
  miniboss_phantom: {
    palette: {
      o: '#241a3d',
      p: '#a78bfa',
      w: '#ede9fe',
      k: '#1e1b4b',
    },
    rows: [
      '....oooooo....',
      '...oppppppo...',
      '..oppppppppo..',
      '.oppppppppppo.',
      '.oppwwwwwwppo.',
      '.oppwkkkkwppo.',
      '.oppwwwwwwppo.',
      '.oppppppppppo.',
      '.oppppppppppo.',
      '.oppppppppppo.',
      '.opp.oooo.ppo.',
      '.oo...oo...oo.',
    ],
  },
  miniboss_brownout: {
    palette: {
      o: '#3a2a08',
      y: '#fbbf24',
      w: '#fef3c7',
      g: '#78716c',
      k: '#1c1917',
    },
    rows: [
      '.....oooo.....',
      '....oyyyyo....',
      '...oywwwwyo...',
      '..oywwwwwwyo..',
      '..oywwkkwwyo..',
      '..oywwwwwwyo..',
      '...oywwwwyo...',
      '...oyyyyyyo...',
      '....oggggo....',
      '...oggggggo...',
      '....oooooo....',
      '.....o..o.....',
    ],
  },
  spark: {
    palette: {
      c: '#22d3ee',
      w: '#e0feff',
    },
    rows: [
      '..cc..',
      '.cwwc.',
      'cwwwwc',
      'cwwwwc',
      '.cwwc.',
      '..cc..',
    ],
  },
  capacitor: {
    palette: {
      y: '#f2b84b',
      w: '#fff3c4',
    },
    rows: [
      '..yy..',
      '.ywwy.',
      'ywwwwy',
      'ywwwwy',
      '.ywwy.',
      '..yy..',
    ],
  },
  chest: {
    palette: {
      o: '#3b2a06',
      y: '#f2b84b',
      l: '#fff3c4',
      k: '#422006',
    },
    rows: [
      'oooooooooooo',
      'oyyyyyyyyyyo',
      'oyllllllllyo',
      'oyyyyyyyyyyo',
      'oooooooooooo',
      'oyyyyoooyyyo',
      'oyyyyokoyyyo',
      'oyyyyoooyyyo',
      'oyyyyyyyyyyo',
      'oooooooooooo',
    ],
  },
  bolt: {
    palette: {
      r: '#ffe4e6',
      w: '#ffffff',
    },
    rows: [
      '..r..',
      '.rrr.',
      'rwwrr',
      'rwwrr',
      '.rrr.',
      '..r..',
    ],
  },
}

const cache = new Map<SpriteKey, Sprite>()

function buildSprite(key: SpriteKey): Sprite {
  const art = ART[key]
  const height = art.rows.length
  const width = art.rows.reduce((max, row) => Math.max(max, row.length), 0)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D недоступен для спрайтов')

  for (let y = 0; y < height; y += 1) {
    const row = art.rows[y]
    for (let x = 0; x < row.length; x += 1) {
      const color = art.palette[row[x]]
      if (!color) continue
      ctx.fillStyle = color
      ctx.fillRect(x, y, 1, 1)
    }
  }

  const white = document.createElement('canvas')
  white.width = width
  white.height = height
  const whiteCtx = white.getContext('2d')
  if (!whiteCtx) throw new Error('Canvas 2D недоступен для спрайтов')
  whiteCtx.drawImage(canvas, 0, 0)
  whiteCtx.globalCompositeOperation = 'source-in'
  whiteCtx.fillStyle = '#ffffff'
  whiteCtx.fillRect(0, 0, width, height)

  return { canvas, white, width, height }
}

function getSprite(key: SpriteKey): Sprite {
  let sprite = cache.get(key)
  if (!sprite) {
    sprite = buildSprite(key)
    cache.set(key, sprite)
  }
  return sprite
}

export interface SpriteDrawOptions {
  /** Мигание после урона: спрайт вспыхивает белым. */
  flash?: boolean
  alpha?: number
  /** Отразить по горизонтали. */
  flip?: boolean
}

/** Рисует спрайт по центру в мировых координатах. width — ширина в пикселях мира. */
export function drawSprite(
  ctx: CanvasRenderingContext2D,
  key: SpriteKey,
  x: number,
  y: number,
  width: number,
  options: SpriteDrawOptions = {},
): void {
  const sprite = getSprite(key)
  const height = (width * sprite.height) / sprite.width
  const smoothing = ctx.imageSmoothingEnabled
  ctx.imageSmoothingEnabled = false
  if (options.alpha !== undefined) ctx.globalAlpha = options.alpha
  if (options.flip) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(-1, 1)
    ctx.drawImage(options.flash ? sprite.white : sprite.canvas, -width / 2, -height / 2, width, height)
    ctx.restore()
  } else {
    ctx.drawImage(
      options.flash ? sprite.white : sprite.canvas,
      x - width / 2,
      y - height / 2,
      width,
      height,
    )
  }
  ctx.imageSmoothingEnabled = smoothing
}

/** Пиксельная тень под спрайтом: три прямоугольника вместо сглаженного эллипса. */
export function drawShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
): void {
  ctx.save()
  ctx.fillStyle = 'rgba(3, 6, 11, 0.45)'
  ctx.fillRect(x - width / 2, y - 2, width, 4)
  ctx.fillStyle = 'rgba(3, 6, 11, 0.28)'
  ctx.fillRect(x - width * 0.38, y - 4, width * 0.76, 8)
  ctx.restore()
}
