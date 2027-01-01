import type { Scene, Who } from '../types'

export const CYCLE: readonly Who[] = ['woman', 'warrior', 'mask', 'crow']
export const MAX_QUESTIONS = 3

export const START: Scene = {
  isActive: false,
  who: 'woman',
  text: '',
  isBubble: true,
  row: '',
  from: 'woman',
  past: {},
  asker: 'woman',
  asked: 0,
  total: 0,
}

const SERVICES: readonly (readonly [Who, RegExp])[] = [
  ['warrior', /\b(artrekha|artex|hexstrike|rules of engagement|engagement scope)\b/i],
  ['mask', /\b(antex|decoys?|honey(?:pots?|tokens?))\b/i],
  ['crow', /\b(gtfo|governed threat fence orchestrator|blocklists?|detection (?:engine|rules?)|log sources?|loki|elastic(?:search)?|kibana|siem)\b/i],
]
/** How the deployment is delivered and recorded is Morrigan's to ask, whichever service it names. */
const DELIVERY = /\b(iac|infrastructure[- ]as[- ]code|terraform|opentofu|nixos|flakes?|ansible|helm|pipelines?|ci\/cd|gitops|delivery path|repo(?:s|sitor(?:y|ies))?|merge requests?|pull requests?|ledger|roll(?:ed)?[- ]?back)\b/i

/** The sentences of a text that ask something, without the background around them. */
export const questionsIn = (text: string): string =>
  text.split(/(?<=[.?!])\s+/).filter(sentence => sentence.endsWith('?')).join(' ')

/** Who a text calls for, or undefined when it names neither a service nor the delivery. */
function calledBy(text: string): Who | undefined {
  if (DELIVERY.test(text)) return 'woman'
  const [only, another] = SERVICES.filter(([, words]) => words.test(text))
  return another ? 'woman' : only?.[0]
}

/**
 * One speaker for a dialog of one or more questions: the first question that calls for someone
 * decides, as it is the one on screen. Background counts only when no question does.
 */
export function askerOf(...questions: string[]): Who {
  for (const text of [...questions.map(questionsIn), ...questions]) {
    const who = calledBy(text)
    if (who) return who
  }
  return 'woman'
}

/**
 * Casts the next questions. After three in a row a service hands back to Morrigan, who has no
 * limit. A dialog cannot change speaker midway, so a service may open with a longer one.
 */
export function castQuestions(scene: Scene, count: number, ...questions: string[]): Scene {
  const wanted = askerOf(...questions)
  const before = wanted === scene.asker ? scene.asked : 0
  const isSpent = before > 0 && before + count > MAX_QUESTIONS
  const who = wanted !== 'woman' && isSpent ? 'woman' : wanted
  return {
    ...scene,
    who,
    asker: who,
    asked: who === scene.asker ? scene.asked + count : count,
    total: scene.total + count,
  }
}

/** Moves the live character to a new row; the row it leaves keeps a one-line quote. */
export const moveTo = (scene: Scene, row: string): Scene => ({
  ...scene,
  row,
  from: scene.who,
  past: scene.row ? { ...scene.past, [scene.row]: { who: scene.who, text: scene.text } } : scene.past,
})

/** Plain words for the speech bubble: no markdown, code blocks or control characters. */
export const spoken = (text: string): string =>
  text
    .replace(/```[\s\S]*?(```|$)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s*(#+|[-*]|\|)\s*/gm, '')
    .replace(/[*`|]/g, '')
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/ {2,}/g, ' ')
    .trim()

export function parseLedger(out: string) {
  const status = /^status: (\S+)/m.exec(out)?.[1] ?? 'none'
  const answers = Number(/^answers: (\d+)/m.exec(out)?.[1] ?? 0)
  const rows = [...out.matchAll(/^ {2}\S+ (\S+) (\S+)$/gm)]
  return { status, answers, changes: rows.length, undone: rows.filter(r => r[2] === 'ok').length }
}
