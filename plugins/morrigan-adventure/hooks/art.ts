import type { Who } from '../types'

export const ROWS = 20
export const COLUMNS = 44
export const SPEECH_ROWS = 3
/** Title, character and speech: reserved whole, so a new row never starts at no height. */
export const STAGE_ROWS = 1 + ROWS + SPEECH_ROWS

/** Rows to swap in, by 1-based row number. */
export type Patch = Readonly<Record<number, string>>
type Character = {
  title: string
  color: string
  base: readonly string[]
  /** [ticks, patch]: loops while silent. */
  idle: readonly (readonly [number, Patch])[]
  /** [ticks, columns to the right]: moves the whole drawing as one piece, speaking or not. */
  sway?: readonly (readonly [number, number])[]
  /** Loops while speaking. */
  talk: readonly Patch[]
}
const r = String.raw

const woman: Character = {
  title: 'MORRIGAN - The Glue',
  color: '#d6b56d',
  base: [
    r`       \  \   \   |   /   /  /`,
    r`     \  \  \   \  |  /   /  /  /`,
    r`      \  \__\___\_|_/___/__/  /`,
    r`      .-'  .-------------.  '-.`,
    r`     /   .'    \  |  /    '.   \ `,
    r`    /   /       \ | /       \   \ `,
    r`   |   /  ____   \|/   ____  \   |`,
    r`   |  | .'    '-.   .-'    '. |  |`,
    r`   |  |   .---.       .---.   |  |`,
    r`   |  |  < ( ) >     < ( ) >  |  |`,
    r`   |  |   '---'  | |  '---'   |  |`,
    r`   |  |          | |          |  |`,
    r`   |  |         (___)         |  |`,
    r`   |   \                     /   |`,
    r`   |   |\    .--._._.--.    /|   |`,
    r`   |   | \   '-._____.-'   / |   |`,
    r`   |   |  \               /  |   |`,
    r`   /   |   '.           .'   |   \ `,
    r`  /   /|     '-._____.-'     |\   \ `,
    r` /   / |      \   @   /      | \   \ `,
  ],
  idle: [
    [24, {}], // stare
    [2, { 9: r`   |  |   _____       _____   |  |`, 10: r`   |  |  <_( )_>     <_( )_>  |  |`, 11: r`   |  |          | |          |  |` }], // lids fall
    [3, { 9: r`   |  |                       |  |`, 10: r`   |  |  <----->     <----->  |  |` }], // shut
    [2, { 9: r`   |  |   _____       _____   |  |`, 10: r`   |  |  <_( )_>     <_( )_>  |  |`, 11: r`   |  |          | |          |  |` }], // lids rise
    [14, {}], // stare
    [9, { 10: r`   |  |  <( )  >     <( )  >  |  |` }], // looks left
    [9, { 10: r`   |  |  <  ( )>     <  ( )>  |  |` }], // looks right
    [10, {}], // stare
    [4, { 12: r`   )  |          | |          |  )`, 13: r`   )  |         (___)         |  )`, 14: r`   )   \                     /   )` }], // hair ripples
    [4, { 15: r`   )   |\    .--._._.--.    /|   )`, 16: r`   )   | \   '-._____.-'   / |   )`, 17: r`   )   |  \               /  |   )` }], // hair ripples
    [4, { 20: r` (   / |      \   @   /      | \   )` }], // hair ripples
    [12, {}], // stare
    [12, { 9: r`   |  |   _____       _____   |  |`, 10: r`   |  |  <_( )_>     <_( )_>  |  |`, 11: r`   |  |          | |          |  |`, 15: r`   |   |\    .---._.---.    /|   |`, 16: r`   |   | \   '---------'   / |   |` }], // eyes narrow, lips press
    [14, {}], // stare
    [8, { 9: r`   |  |  .-----.     .-----.  |  |`, 11: r`   |  |  '-----' | | '-----'  |  |` }], // eyes widen
    [8, {}], // stare
    [4, { 12: r`   )  |          | |          |  )`, 13: r`   )  |         (___)         |  )`, 14: r`   )   \                     /   )` }], // hair ripples
    [4, { 15: r`   )   |\    .--._._.--.    /|   )`, 16: r`   )   | \   '-._____.-'   / |   )`, 17: r`   )   |  \               /  |   )` }], // hair ripples
    [4, { 20: r` (   / |      \   @   /      | \   )` }], // hair ripples
  ],
  // Every eye and mouth row is named, so no idle pose shows through.
  talk: [
    { 9: r`   |  |   .---.       .---.   |  |`, 10: r`   |  |  < ( ) >     < ( ) >  |  |`, 11: r`   |  |   '---'  | |  '---'   |  |`, 15: r`   |   |\    .--._._.--.    /|   |`, 16: r`   |   | \   '-.-----.-'   / |   |` },
    { 9: r`   |  |   .---.       .---.   |  |`, 10: r`   |  |  < ( ) >     < ( ) >  |  |`, 11: r`   |  |   '---'  | |  '---'   |  |`, 15: r`   |   |\    .--.___.--.    /|   |`, 16: r`   |   | \   '. '---' .'   / |   |` },
    { 9: r`   |  |   .---.       .---.   |  |`, 10: r`   |  |  < ( ) >     < ( ) >  |  |`, 11: r`   |  |   '---'  | |  '---'   |  |`, 15: r`   |   |\    .-._____.-.    /|   |`, 16: r`   |   | \   '-.(___).-'   / |   |` },
    { 9: r`   |  |  .-----.     .-----.  |  |`, 10: r`   |  |  < ( ) >     < ( ) >  |  |`, 11: r`   |  |  '-----' | | '-----'  |  |`, 15: r`   |   |\    .--.___.--.    /|   |`, 16: r`   |   | \   '. '---' .'   / |   |` },
    { 9: r`   |  |  .-----.     .-----.  |  |`, 10: r`   |  |  < ( ) >     < ( ) >  |  |`, 11: r`   |  |  '-----' | | '-----'  |  |`, 15: r`   |   |\     .-'---'-.     /|   |`, 16: r`   |   | \    '-.___.-'    / |   |` },
    { 9: r`   |  |   .---.       .---.   |  |`, 10: r`   |  |  < ( ) >     < ( ) >  |  |`, 11: r`   |  |   '---'  | |  '---'   |  |`, 15: r`   |   |\    .---._.---.    /|   |`, 16: r`   |   | \   '---------'   / |   |` },
    { 9: r`   |  |   _____       _____   |  |`, 10: r`   |  |  <_( )_>     <_( )_>  |  |`, 11: r`   |  |          | |          |  |`, 15: r`   |   |\    .--._._.--.    /|   |`, 16: r`   |   | \   '-.-----.-'   / |   |` },
    { 9: r`   |  |   _____       _____   |  |`, 10: r`   |  |  <_( )_>     <_( )_>  |  |`, 11: r`   |  |          | |          |  |`, 15: r`   |   |\    .-._____.-.    /|   |`, 16: r`   |   | \   '-.(___).-'   / |   |` },
  ],
}

const warrior: Character = {
  title: 'ARTREKHA - The Guardrail',
  color: '#dc2626',
  base: [
    r`            ,/|||||||\,            /\ `,
    r`          ,/|||||||||||\,         /  \ `,
    r`         /|||||||||||||||\        \  /`,
    r`        |  .-----------.  |        ||`,
    r`        | /             \ |        ||`,
    r`        |/_______________\|        ||`,
    r`        ||  ___     ___  ||        ||`,
    r`        || <_o_>| |<_o_> ||        ||`,
    r`        ||      | |      ||        ||`,
    r`        | \     | |     / |        ||`,
    r`        |  \    |_|    /  |        ||`,
    r`        |  |\         /|  |        ||`,
    r`         \ | \ ===== / | /         ||`,
    r`          \|  '.___.'  |/         _||_`,
    r`        ___/\    |    /\___      (_||_)`,
    r`     .-'  /  \___|___/  \  '-.   / ||`,
    r`    /  o  |  =========  |  o  \_/  ||`,
    r`   |      |   \  X  /   |       __/||`,
    r`   |  /|  |    \   /    |  |\  |   ||`,
    r`   '-' '--'-----'-'-----'--' '-'   ||`,
  ],
  idle: [
    [18, {}],
    [2, { 8: r`        || <___>| |<___> ||        ||` }],
    [3, { 1: r`            ,/|||||||\,            /\  *`, 2: r`          ,/|||||||||||\,         / /\ ` }],
    [3, { 2: r`          ,/|||||||||||\,         /  \ +`, 3: r`         /|||||||||||||||\        \//` }],
    [12, { 16: r`     .-'  /  \__ | __/  \  '-.   / ||`, 17: r`    /  0  |  =========  |  0  \_/  ||` }],
    [14, {}],
  ],
  talk: [
    { 12: r`        |  |\  _____  /|  |        ||`, 13: r`         \ | \ \___/ / | /         ||` },
    {
      7: r`        ||  \__     __/  ||        ||`,
      12: r`        |  |\ .-----. /|  |        ||`,
      13: r`         \ | \|#####|/ | /         ||`,
      14: r`          \|  '-----'  |/         _||_`,
    },
    { 12: r`        |  |\  .---.  /|  |        ||`, 13: r`         \ | \ '---' / | /         ||` },
    { 13: r`         \ | \ -===- / | /         ||`, 17: r`    /  O  |  =========  |  O  \_/  ||` },
  ],
}

const mask: Character = {
  title: 'ANTEX - The Deceiver',
  color: '#3b82f6',
  base: [
    r`            _.-------._`,
    r`        .-'             '-.`,
    r`      .'                   '.`,
    r`     /                       \ `,
    r`    /                         \ `,
    r`   |                           |`,
    r`   |                           |`,
    r`   |                           |`,
    r`   |    .-"""-.     .-"""-.    |`,
    r`   |    '-.o.-'     '-.o.-'    |`,
    r`   |                           |`,
    r`   |                           |`,
    r`    |          (_._)          |`,
    r`    |                         |`,
    r`     \       _.--v--._       /`,
    r`      \        '---'        /`,
    r`       \                   /`,
    r`        '.               .'`,
    r`          '-.         .-'`,
    r`             '-------'`,
  ],
  // Rigid: the eyes keep one shape and only the pupils slide. The mouth alone shows feeling.
  idle: [
    [26, {}], // stare
    [12, { 10: r`   |    '-o..-'     '-o..-'    |` }], // glance
    [10, {}], // stare
    [22, { 15: r`     \      '-._____.-'      /`, 16: r`      \                     /` }], // smile, staring ahead
    [14, { 10: r`   |    '-..o-'     '-..o-'    |`, 15: r`     \      '-._____.-'      /`, 16: r`      \                     /` }], // smile, looking aside
    [16, {}], // stare
    [14, { 15: r`     \          .-.          /`, 16: r`      \        (   )        /`, 17: r`       \        '-'        /` }], // surprise, mouth alone
    [12, {}], // stare
    [18, { 10: r`   |    '-o..-'     '-o..-'    |`, 15: r`     \       .------._       /`, 16: r`      \                     /` }], // crooked, looking aside
    [14, {}], // stare
    [18, { 15: r`     \        .-"""-.        /`, 16: r`      \      '       '      /` }], // frown
    [12, { 10: r`   |    '-..o-'     '-..o-'    |` }], // glance
  ],
  sway: [[80, 0], [18, 1], [80, 0], [18, -1]],
  talk: [
    { 15: r`     \        .-~v~-.        /`, 16: r`      \       '-___-'       /` },
    { 15: r`     \        .--v--.        /`, 16: r`      \       (     )       /`, 17: r`       \       '---'       /` },
    { 15: r`     \         .-v-.         /`, 16: r`      \        (   )        /`, 17: r`       \        '-'        /` },
    { 15: r`     \       _.-----._       /`, 16: r`      \        "---"        /` },
  ],
}

const crow: Character = {
  title: 'GTFO - The Watch and the Reckoning',
  color: '#a855f7',
  base: [
    r`                .-"""""-.`,
    r`              .'         '.`,
    r`             /   .--.      \ `,
    r`            |   ( () )      |___`,
    r`            |    '--'    .-'    '''--.._`,
    r`             \          |  _____________'>`,
    r`              \         '-'------------'`,
    r`              /'.         .'`,
    r`            .'   '-------'  \ `,
    r`          .'   \\   \\       |`,
    r`        .'  \\   \\   \\     |`,
    r`       /  \\  \\   \\   \\   |`,
    r`      / \\  \\  \\   \\      /`,
    r`     / \\ \\  \\  \\       .'`,
    r`    /_\\_\\ \\  \\     _.-'`,
    r`   //////  '-._____.-'`,
    r`  /////        | |  | |`,
    r` ////        __|_|__|_|__`,
    r`'''     ====/_/_\=/_/_\=======`,
    r`           ~~~~~~~~~~~~~~~`,
  ],
  idle: [
    [16, {}],
    [2, { 4: r`            |   ( -- )      |___` }],
    [6, { 17: r`  //////       | |  | |`, 18: r`  /////      __|_|__|_|__`, 19: r`  '''   ====/_/_\=/_/_\=======` }],
    [10, { 3: r`             /    .--.     \ `, 4: r`            |    ( ()|      |___`, 5: r`            |     '--'   .-'    '''--.._` }],
    [8, { 11: r`       .'  //   \\   \\      |`, 12: r`      /  //  //   \\   \\    |`, 13: r`     / //  //  \\   \\       /`, 14: r`    / // //  \\  \\        .'` }],
    [2, { 4: r`            |   ( -- )      |___` }],
  ],
  talk: [
    { 5: r`            |    '--'    .-'    '''--.._'>`, 6: r`             \          | ----------'''`, 7: r`              \         '-.___________>` },
    {
      1: r`                .\\|||//.`,
      4: r`            |   ( () )      |__..--''''>`,
      5: r`            |    '--'    .-'_.--''''`,
      6: r`             \          |  <~~`,
      7: r`              \         '-._'''--.._`,
      8: r`              /'.         .'''--..__'>`,
    },
    { 4: r`            |   ( () )      |___..--.`, 5: r`            |    '--'    .-'  ___...-'>`, 6: r`             \          |  <--`, 7: r`              \         '-._____'''-->` },
    { 9: r`            /'   '-------' .\ `, 10: r`         .'    \\   \\       |` },
  ],
}

export const CAST: Record<Who, Character> = { woman, warrior, mask, crow }

const fit = (row: string) => row.slice(0, COLUMNS).padEnd(COLUMNS)

export function frame(who: Who, patch: Patch = {}, shift = 0): string[] {
  return CAST[who].base.map((row, i) => {
    const line = patch[i + 1] ?? row
    return fit(shift < 0 ? line.slice(-shift) : ' '.repeat(shift) + line)
  })
}

/** What a loop of [ticks, value] steps shows at this tick. */
function at<T>(steps: readonly (readonly [number, T])[], tick: number, none: T): T {
  let left = tick % Math.max(1, steps.reduce((sum, [ticks]) => sum + ticks, 0))
  for (const [ticks, value] of steps) {
    if (left < ticks) return value
    left -= ticks
  }
  return none
}

export const idlePatch = (who: Who, tick: number): Patch => at<Patch>(CAST[who].idle, tick, {})
export const swayOf = (who: Who, tick: number): number => at(CAST[who].sway ?? [], tick, 0)

/** Two ticks to a mouth shape. */
export function talkPatch(who: Who, tick: number): Patch {
  const shapes = CAST[who].talk
  return shapes[Math.floor(tick / 2) % shapes.length] ?? {}
}

export const SHADES = 8
/** Two ticks to each color, the old and the new included. */
export const MORPH_TICKS = 2 * (SHADES + 2)
const noise = (x: number, y: number) => {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return n - Math.floor(n)
}

/** One character scatters like feathers, top first, while the next gathers in its place. */
export function morph(from: readonly string[], to: readonly string[], tick: number): string[] {
  if (tick <= 0) return [...from]
  if (tick >= MORPH_TICKS) return [...to]
  const at = (tick / MORPH_TICKS) * 1.5
  return to.map((row, y) =>
    [...row].map((cell, x) => {
      const start = noise(x, y) * 0.75 + (y / ROWS) * 0.45
      const old = from[y]?.[x] ?? ' '
      if (at < start) return old
      if (at >= start + 0.3) return cell
      if (old === ' ' && cell === ' ') return noise(y + tick, x) > 0.93 ? '.' : ' '
      return "+*~:'. "[Math.floor(((at - start) / 0.3) * 7)] ?? cell
    }).join(''),
  )
}

const toHsl = (hex: string): [number, number, number] => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return [0, 0, l]
  const h = max === r ? (g - b) / d : max === g ? 2 + (b - r) / d : 4 + (r - g) / d
  return [(h * 60 + 360) % 360, d / (1 - Math.abs(2 * l - 1)), l]
}
const toHex = (h: number, s: number, l: number): string => {
  const part = (n: number) => {
    const k = (n + h / 30) % 12
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
  }
  return `#${[part(0), part(8), part(4)].map(v => v.toString(16).padStart(2, '0')).join('')}`
}

/** The colors between two, the long way round the color wheel: near neighbours such as blue and
 * purple would otherwise give shades too alike to see. */
export function between(from: string, to: string): string[] {
  const [a, b] = [toHsl(from), toHsl(to)]
  const short = ((b[0] - a[0] + 540) % 360) - 180
  const turn = short > 0 ? short - 360 : short + 360
  return Array.from({ length: SHADES }, (_, i) => (i + 1) / (SHADES + 1)).map(t =>
    toHex((a[0] + turn * t + 360) % 360, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t))
}

/** The old color, then those between while the sparkles fly, then the new one. */
export function morphColor(from: string, to: string, tick: number): string {
  if (from === to) return to
  const shades = [from, ...between(from, to), to]
  return shades[Math.max(0, Math.min(SHADES + 1, Math.floor(tick / 2)))] ?? to
}
