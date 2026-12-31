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
  ['crow', /\b(gtfo|governed threat fence orchestrator|blocklists?)\b/i],
]
/** How the deployment is delivered and recorded is Morrigan's to ask, whichever service it names. */
const DELIVERY = /\b(iac|infrastructure[- ]as[- ]code|terraform|opentofu|nixos|flakes?|ansible|helm|pipelines?|ci\/cd|gitops|delivery path|repo(?:s|sitor(?:y|ies))?|merge requests?|pull requests?|ledger|roll(?:ed)?[- ]?back)\b/i

/** Morrigan asks, unless the question is about exactly one service. */
export function askerOf(text: string): Who {
  if (DELIVERY.test(text)) return 'woman'
  const [only, another] = SERVICES.filter(([, words]) => words.test(text))
  return only && !another ? only[0] : 'woman'
}

/** Casts the next questions. After three in a row a service hands back to Morrigan, who has no limit. */
export function castQuestions(scene: Scene, count: number, text: string): Scene {
  const wanted = askerOf(text)
  const run = (wanted === scene.asker ? scene.asked : 0) + count
  const who = wanted !== 'woman' && run > MAX_QUESTIONS ? 'woman' : wanted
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
