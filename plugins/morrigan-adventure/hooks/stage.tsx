import type { ClientSurface } from 'claude-code'

import type { Who } from '../types'
import { CAST, COLUMNS, MORPH_TICKS, ROWS, SPEECH_ROWS, frame, idlePatch, morph, morphColor, swayOf, talkPatch } from './art'

type Props = { who: Who; from: Who; text: string; isBubble: boolean }
type Live = {
  props: Props
  shown: Who
  /** The color on screen, and the one the transition set out from. */
  color: string
  fromColor: string
  from: string[]
  morphAt: number
  revealed: number
  tick: number
  drawn: string[]
}

const SPEECH_COLUMNS = 76
const CHARACTERS_A_TICK = 4
const lives = new WeakMap<object, Live>()

export function wrapWords(text: string, width: number): string[] {
  const lines: string[] = []
  let line = ''
  for (let word of text.split(' ')) {
    while (word.length > width) {
      if (line) lines.push(line)
      lines.push(word.slice(0, width))
      word = word.slice(width)
      line = ''
    }
    if (line && line.length + 1 + word.length > width) {
      lines.push(line)
      line = word
    } else line = line ? `${line} ${word}` : word
  }
  if (line) lines.push(line)
  return lines
}

export function Stage(props: Props, surface: ClientSurface<number>) {
  const { Box, Text } = surface.elements
  let live = lives.get(surface)

  if (!live) {
    const first: Live = {
      props, shown: props.who,
      color: CAST[props.from ?? props.who].color, fromColor: CAST[props.from ?? props.who].color,
      from: props.from ? frame(props.from) : Array.from({ length: ROWS }, () => ' '.repeat(COLUMNS)),
      morphAt: props.from === props.who ? MORPH_TICKS : 0, revealed: 0, tick: 0, drawn: [],
    }
    live = first
    lives.set(surface, first)
    surface.every(80, () => {
      first.tick += 1
      if (first.morphAt < MORPH_TICKS) first.morphAt += 1
      else if (first.revealed < first.props.text.length) {
        // Catch up when far behind, so speech never trails the reply by much.
        const behind = first.props.text.length - first.revealed
        first.revealed += Math.max(CHARACTERS_A_TICK, Math.ceil(behind / 40))
      }
      surface.setState(first.tick)
    })
  }

  // Text that grew is the same speech; anything else starts over.
  if (!props.text.startsWith(live.props.text)) live.revealed = 0
  live.props = props
  if (props.who !== live.shown) {
    live.from = live.drawn.length ? live.drawn : live.from
    live.fromColor = live.color
    live.shown = props.who
    live.morphAt = 0
  }

  const isStill = surface.isMotionReduced
  const isMorphing = !isStill && live.morphAt < MORPH_TICKS
  const isTalking = !isStill && !isMorphing && live.revealed < props.text.length
  const own = CAST[live.shown].color
  live.color = isMorphing ? morphColor(live.fromColor, own, live.morphAt) : own
  const patch = isStill
    ? {}
    : { ...idlePatch(live.shown, live.tick), ...(isTalking ? talkPatch(live.shown, live.tick) : {}) }
  const target = frame(live.shown, patch, isStill ? 0 : swayOf(live.shown, live.tick))
  live.drawn = isMorphing ? morph(live.from, target, live.morphAt) : target

  const width = Math.min(SPEECH_COLUMNS, Math.max(16, (surface.columns || COLUMNS) - 2))
  const said = isStill ? props.text : props.text.slice(0, live.revealed)
  const speech = wrapWords(said, width).slice(-SPEECH_ROWS)
  while (speech.length < SPEECH_ROWS) speech.push('')
  const { title } = CAST[live.shown]
  const { color } = live

  return (
    <Box flexDirection="column">
      <Text bold color={color} wrap="truncate-end">{title}</Text>
      {live.drawn.map(row => <Text color={color} wrap="clip">{row}</Text>)}
      {speech.map(line => <Text italic wrap="clip">{(props.isBubble && line) || ' '}</Text>)}
    </Box>
  )
}
