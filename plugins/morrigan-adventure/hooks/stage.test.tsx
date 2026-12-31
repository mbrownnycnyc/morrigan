import type { ClientSurface } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { CAST, MORPH_TICKS, SPEECH_ROWS, STAGE_ROWS, between } from './art'
import { Stage, fitSpeech, speechWidth, wrapWords } from './stage'

test('the stage draws every tick of a change, at one height, ending in the new color', () => {
  let tick = () => {}
  const make = (type: string) => (props: object) => ({ type, props })
  const surface = {
    elements: { Box: make('Box'), Text: make('Text') },
    state: undefined, columns: 80, rows: STAGE_ROWS, isMotionReduced: false, isWindowFocused: true, beneath: [],
    setState: () => {}, post: () => {}, onKey: () => () => {}, onPointer: () => () => {},
    every: (_: number, fn: () => void) => { tick = fn; return () => {} },
  } as unknown as ClientSurface<number>
  const draw = (who: 'woman' | 'warrior') =>
    JSON.stringify(Stage({ who, from: 'woman', text: 'What ground?', isBubble: true }, surface))
  const colorOf = (tree: string) => /"color":"(#[0-9a-f]+)"/.exec(tree)?.[1]

  expect(colorOf(draw('woman'))).toBe(CAST.woman.color)
  const seen = new Set<string | undefined>()
  for (let i = 0; i <= MORPH_TICKS; i++) {
    seen.add(colorOf(draw('warrior')))
    tick()
  }
  expect([...seen]).toEqual([CAST.woman.color, ...between(CAST.woman.color, CAST.warrior.color), CAST.warrior.color])
})

test('a question of six lines is shown whole', () => {
  const lines = Array.from({ length: 6 }, (_, i) => `line${i} ${'word '.repeat(13).trim()}`)
  const make = (type: string) => (props: object) => ({ type, props })
  const surface = {
    elements: { Box: make('Box'), Text: make('Text') },
    state: undefined, columns: 80, rows: STAGE_ROWS, isMotionReduced: true, isWindowFocused: true, beneath: [],
    setState: () => {}, post: () => {}, onKey: () => () => {}, onPointer: () => () => {}, every: () => () => {},
  } as unknown as ClientSurface<number>
  const tree = JSON.stringify(Stage({ who: 'woman', from: 'woman', text: lines.join(' '), isBubble: true }, surface))
  for (let i = 0; i < 6; i++) expect(tree.includes(`line${i}`)).toBe(true)
})

test('speech is wide, but never the full width', () => {
  expect([40, 80, 120, 200].map(speechWidth)).toEqual([38, 76, 96, 120])
})

test('speech too long for its rows keeps the questions, and always its start', () => {
  const aside = 'This is background that the dialog below shows in full anyway. '.repeat(3)
  const four = ['Which systems?', 'Existing IaC?', 'How is it applied?', 'Which host?']
  expect(fitSpeech(four.map(q => `${q} ${aside}`).join(''), 76)).toBe(four.join(' '))

  for (const long of ['statement '.repeat(100).trim(), `First ${'word '.repeat(150)}last?`]) {
    const lines = wrapWords(fitSpeech(long, 76), 76)
    expect(lines.length).toBe(SPEECH_ROWS)
    expect(lines[0]).toBe(wrapWords(long, 76)[0])
    expect(lines[5]?.endsWith('…')).toBe(true)
  }
})
