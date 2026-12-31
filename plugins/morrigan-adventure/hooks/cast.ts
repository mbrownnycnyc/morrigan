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

const TOPICS: Record<Who, RegExp> = {
  woman: /\b(iac|infrastructure[- ]as[- ]code|terraform|opentofu|nixos|flakes?|ansible|helm|pipelines?|ci\/cd|gitops|delivery path)\b/gi,
  warrior: /\b(artrekha|artex|hexstrike|red (?:team|fleet|scope)|engagement)\b/gi,
  mask: /\b(antex|decept\w+|decoys?|honey\w+|canar(?:y|ies)|blue scope)\b/gi,
  crow: /\b(gtfo|fences?|blocklists?|firewalls?|pfsense|nftables|purple scope)\b/gi,
}

/** The character whose subject this text is about, or undefined when none leads. */
export function topicOf(text: string): Who | undefined {
  const scores = CYCLE.map(who => ({ who, n: (text.match(TOPICS[who]) ?? []).length }))
  scores.sort((a, b) => b.n - a.n)
  const [first, second] = scores
  return first && second && first.n > second.n ? first.who : undefined
}

export const after = (who: Who): Who => CYCLE[(CYCLE.indexOf(who) + 1) % CYCLE.length] ?? 'woman'

/** Casts the next `count` questions (at most three), never four in a row for one character. */
export function castQuestions(scene: Scene, count: number, text: string): Scene {
  const wanted = topicOf(text) ?? scene.who
  const isWornOut = wanted === scene.asker && scene.asked + count > MAX_QUESTIONS
  const who = isWornOut ? after(wanted) : wanted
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
