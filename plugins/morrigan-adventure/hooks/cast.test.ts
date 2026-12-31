import { describe, expect, test } from 'claude-code/testing'

import { CAST, COLUMNS, MORPH_TICKS, ROWS, SHADES, between, frame, idlePatch, morph, morphColor, swayOf, talkPatch } from './art'
import { CYCLE, START, castQuestions, parseLedger, spoken, topicOf } from './cast'

describe('art', () => {
  test('every frame is 20 rows and fits, and each character has idle and talking loops', () => {
    for (const who of CYCLE) {
      const c = CAST[who]
      expect(c.base.length).toBe(ROWS)
      for (const row of c.base) expect(row.trimEnd().length <= COLUMNS).toBe(true)
      for (const patch of [...c.idle.map(i => i[1]), ...c.talk])
        for (const [n, row] of Object.entries(patch)) {
          expect(Number(n) >= 1 && Number(n) <= ROWS).toBe(true)
          expect(row.trimEnd().length <= COLUMNS).toBe(true)
        }
      const loop = c.idle.reduce((sum, [ticks]) => sum + ticks, 0)
      const idle = new Set(Array.from({ length: loop }, (_, t) => frame(who, idlePatch(who, t)).join('\n')))
      const talk = new Set(Array.from({ length: 16 }, (_, t) => frame(who, talkPatch(who, t)).join('\n')))
      expect(idle.size >= 4).toBe(true)
      expect(talk.size).toBe(c.talk.length)
    }
  })
  test('crown and helmet are metal: they never move', () => {
    const metal = { woman: [7, 44], warrior: [6, 27] } as const
    for (const who of ['woman', 'warrior'] as const) {
      const [rows, columns] = metal[who]
      const top = (patch = {}) => frame(who, patch).slice(0, rows).map(r => r.slice(0, columns).trimEnd()).join('\n')
      for (const patch of [...CAST[who].idle.map(i => i[1]), ...CAST[who].talk]) expect(top(patch)).toBe(top())
    }
  })
  test('the mask is rigid: its eyes keep one shape and it moves as one piece', () => {
    const shape = (rows: string[]) => rows.slice(0, 14).join('\n').replace(/[.o]{3}(?=-')/g, '***')
    const still = shape(frame('mask'))
    const shifts = new Set<number>()
    const wrong: string[] = []
    for (let t = 0; t < 2000; t++) {
      const patch = { ...idlePatch('mask', t), ...(t % 3 ? talkPatch('mask', t) : {}) }
      const by = swayOf('mask', t)
      const base = frame('mask', patch)
      shifts.add(by)
      if (shape(base) !== still) wrong.push(`eyes at ${t}`)
      const isRigid = frame('mask', patch, by).every((row, y) => {
        const from = base[y] ?? ''
        return row.trim() === from.trim() && row.trimEnd() === (by < 0 ? from.slice(-by) : ' '.repeat(by) + from).trimEnd()
      })
      if (!isRigid) wrong.push(`sway at ${t}`)
    }
    expect(wrong).toEqual([])
    expect([...shifts].sort((p, q) => p - q)).toEqual([-1, 0, 1])
  })
  test('a transition starts at one character, ends at the next, and differs between', () => {
    const [a, b] = [frame('woman'), frame('crow')]
    expect(morph(a, b, 0)).toEqual(a)
    expect(morph(a, b, MORPH_TICKS)).toEqual(b)
    const mid = morph(a, b, 8)
    expect(mid.length).toBe(ROWS)
    expect(mid.join() !== a.join() && mid.join() !== b.join()).toBe(true)
  })
})

test('a color change passes through eight others while the character changes', () => {
  for (const from of CYCLE) for (const to of CYCLE) {
    if (from === to) continue
    const [a, b] = [CAST[from].color, CAST[to].color]
    const seen = [...new Set(Array.from({ length: MORPH_TICKS + 1 }, (_, t) => morphColor(a, b, t)))]
    expect(seen).toEqual([a, ...between(a, b), b])
    expect(SHADES).toBe(8)
    expect(seen.length).toBe(SHADES + 2)
    // Each is plainly unlike the one before it.
    const rgb = (hex: string | undefined) => [1, 3, 5].map(i => parseInt((hex ?? '').slice(i, i + 2), 16))
    const steps = seen.slice(1).map((hex, i) => {
      const [p, q] = [rgb(seen[i]), rgb(hex)]
      return Math.hypot(...p.map((v, k) => v - (q[k] ?? 0)))
    })
    expect(Math.min(...steps) > 35).toBe(true)
  }
})

describe('casting', () => {
  test('subjects choose their character', () => {
    expect(topicOf('Which Terraform repo and CI/CD pipeline?')).toBe('woman')
    expect(topicOf('Which ARTREKHA engagement targets?')).toBe('warrior')
    expect(topicOf('Which service should ANTEX front with decoys?')).toBe('mask')
    expect(topicOf('How does pfSense poll the GTFO blocklist?')).toBe('crow')
    expect(topicOf('Continue?')).toBe(undefined)
    expect(topicOf('ANTEX, GTFO and ARTREKHA?')).toBe(undefined)
  })
  test('no character ever asks more than three questions in a row', () => {
    const texts = ['ANTEX decoys', 'GTFO firewall', 'terraform', 'ARTREKHA', 'yes?']
    let seed = 7
    const pick = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n
    let scene = START
    let run = { who: 'none', n: 0 }
    for (let i = 0; i < 5000; i++) {
      const n = 1 + pick(3)
      scene = castQuestions(scene, n, texts[i % 3 === 0 ? pick(5) : 0] ?? '')
      run = scene.who === run.who ? { who: run.who, n: run.n + n } : { who: scene.who, n }
      expect(run.n <= 3).toBe(true)
    }
  })
})

test('words and ledger are read', () => {
  expect(spoken('## Hi\n- **a** `b` [c](http://d)\n```sh\nx\n```')).toBe('Hi a b c')
  expect(parseLedger('status: open\npath: /x\nanswers: 4\nactions (id, result, undo):\n  a ok -\n  b ok ok\n')).toEqual({
    status: 'open', answers: 4, changes: 2, undone: 1,
  })
})
