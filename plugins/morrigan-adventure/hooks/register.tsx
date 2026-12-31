import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Scene } from '../types'
import { CAST, STAGE_ROWS } from './art'
import { MAX_QUESTIONS, START, castQuestions, moveTo, parseLedger, spoken, topicOf } from './cast'
const scene = atom({ plugin: 'morrigan-adventure', key: 'scene' } as const, START, { shape: 'scene-2' })
const ledger = atom(
  { plugin: 'morrigan-adventure', key: 'ledger' } as const,
  { status: 'none', answers: 0, changes: 0, undone: 0 },
  { shape: 'ledger-1' },
)

const INVOKED = /invoke morrigan-deployment-operator|^\s*\/morrigan-rollback\b/i
const LEDGER = '.claude/hooks/ledger.sh'
const GREETING = 'I am Morrigan. Three guard your door: ANTEX, GTFO and ARTREKHA. Tell me how you build, and I will raise them your way.'
const DEMO_HEADER = 'Demo'
const BEAT_MS = 2000
// Subject, question, options. The title already names the speaker, so nobody introduces themselves.
const DEMO: readonly (readonly [string, string, readonly string[]])[] = [
  ['terraform', 'Where should this deployment live: an existing Terraform repo, or a new one?', ['An existing repo', 'A new private repo']],
  ['artrekha', 'What ground may I fight on?', ['Only the test range', 'Nowhere, until a second hand signs']],
  ['antex', 'Which door shall I stand before?', ['The login page', 'The public API']],
  ['antex', 'What decoys shall I leave for a thief?', ['A false SSH server', 'A false Redis', 'Both']],
  ['antex', 'Who must always see the real house?', ['My monitors', 'My monitors and crawlers']],
  ['antex', 'A fourth question about the mask. Did it step aside for another?', ['Yes, it did', 'No, it stayed']],
  ['gtfo', 'When a thief is named, how long shall the Governed Threat Fence Orchestrator hold the fence?', ['One hour', 'One day', 'Until you open it']],
]

const isOn = async ($: EngineInterface) => (await read($, scene)).isActive

/** Stands the character at the end of the conversation, once `change` has said who and what. */
async function enter($: EngineInterface, change: (scene: Scene) => Scene) {
  const row = `scene-${await $.clock.now()}`
  // Place first, still empty: the one write then shrinks the old row and fills the new one
  // together, so the conversation keeps its height instead of dropping and jumping back.
  await $.ui.place({ id: row })
  await update($, scene, s => ({ ...change(moveTo(s, row)), isBubble: true }))
}

const opening = (text: string) => (s: Scene): Scene => ({
  ...START, row: s.row, from: s.from, past: s.past, isActive: true, text,
})

async function count($: EngineInterface) {
  try {
    if (!(await $.fs.exists(LEDGER))) return
    const { exitCode, stdout } = await $.process.run([LEDGER, 'status'])
    if (exitCode === 0) await update($, ledger, () => parseLedger(stdout))
  } catch {
    // The counts are decoration: never let them get in the way of the deployment.
  }
}

// Claude may send several asks at once; their dialogs show one at a time, in order.
type Ask = { id: string; n: number; about: string; words: string }

async function present($: EngineInterface, ask: Ask | undefined) {
  if (ask) await enter($, s => ({ ...castQuestions(s, ask.n, ask.about), text: ask.words }))
}

async function playDemo($: EngineInterface, isCurrent: () => boolean) {
  for (const [subject, question, options] of DEMO) {
    if (!isCurrent()) return
    // Nothing has been said below the character, so it changes where it stands: a new row would
    // redraw the thread. The next box waits for the change, or it would shut and reopen at once.
    await update($, scene, s => ({ ...castQuestions(s, 1, subject), text: question }))
    await $.clock.sleep(BEAT_MS)
    if (!isCurrent()) return
    try {
      await $.ui.ask(question, { options, header: DEMO_HEADER })
    } catch {
      break // dismissed with Esc
    }
  }
  if (isCurrent()) {
    await update($, scene, (s): Scene => ({ ...s, who: 'woman', text: 'So ends the rehearsal. Nothing was built, and nothing was changed.' }))
  }
}

export const register: Register = on => {
  // Counts up whenever a demo starts or must stop, so an older one ends itself.
  let run = 0
  let asks: Ask[] = []

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'morrigan-adventure',
      description: 'Morrigan adventure: summon the narrator, "demo" to be asked a few practice questions, "off" to dismiss it',
    })
    return next(e)
  })

  on('command.run', { command: 'morrigan-adventure' }, async ($, e) => {
    const word = e.args.trim().toLowerCase()
    run += 1
    const mine = run
    if (/^(off|end|stop|exit|quit)$/.test(word)) {
      await update($, scene, s => ({ ...s, isActive: false }))
      return { text: 'The Morrigan withdraws.' }
    }
    await enter($, opening(GREETING))
    if (word === 'demo') {
      // After the greeting has been spoken, and outside this command's own time.
      $.clock.after(4000, () => playDemo($, () => run === mine))
    }
    return { text: word === 'demo' ? 'Meet the cast.' : 'The Morrigan is watching.' }
  })

  on('prompt.submit', async ($, e, next) => {
    if (INVOKED.test(e.text)) {
      run += 1
      asks = []
      await enter($, opening('You have called, and I have come. Let me read the ground before we begin.'))
    }
    return next(e)
  })

  // Speak the reply as it streams, and let its subject choose the speaker.
  on('turn.step', async function* ($, e, next) {
    if (e.agentId !== undefined || !(await isOn($))) return yield* next(e)
    let said = ''
    let shown = 0
    const say = async (isDone: boolean) => {
      const text = spoken(said).slice(-1200)
      const topic = isDone ? topicOf(text) : undefined
      shown = said.length
      if (text && asks.length === 0) await update($, scene, s => ({ ...s, text, isBubble: false, who: topic ?? s.who }))
    }
    const stream = next(e)
    for await (const chunk of stream) {
      if (chunk.kind === 'text') {
        said += chunk.text
        if (said.length - shown > 60) await say(false)
      }
      yield chunk
    }
    if (said) await say(true)
    return await stream.result
  })

  on('tool.call', { tool: 'AskUserQuestion' }, async ($, e, next) => {
    if (e.agentId !== undefined || !(await isOn($))) return next(e)
    const { questions } = e
    // The demo has already cast its own.
    if (questions.every(q => q.header === DEMO_HEADER)) return next(e)
    if (questions.length > MAX_QUESTIONS) {
      return {
        deny: `Morrigan adventure mode: ask at most ${MAX_QUESTIONS} questions in one AskUserQuestion call. Ask these again, split over several calls.`,
      }
    }
    const about = questions
      .map(q => [q.header, q.question, ...q.options.map(o => o.label)].join(' '))
      .join(' ')
    const words = spoken(questions.map(q => q.question).join(' '))
    asks = [...asks, { id: e.tool_use_id, n: questions.length, about, words }]
    if (asks.length === 1) await present($, asks[0])
    try {
      return await next(e)
    } finally {
      const wasShowing = asks[0]?.id === e.tool_use_id
      asks = asks.filter(ask => ask.id !== e.tool_use_id)
      if (wasShowing) await present($, asks[0])
      await count($)
    }
  })

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const ran = await next(e)
    if (e.command.includes('ledger.sh') && (await isOn($))) await count($)
    return ran
  })

  on('ui.render', { component: 'Placed' }, async ($, e, next) => {
    if (e.props.plugin !== 'morrigan-adventure') return next(e)
    const { row, isActive, who, from, text, isBubble, total, past } = await read($, scene)
    const isLive = isActive && e.props.id === row
    const line = isLive || e.props.id === row ? { who, text } : past[e.props.id]

    if (isLive && (e.surface === 'terminal' || e.surface === 'desktop')) {
      const { status, changes, undone } = await read($, ledger)
      const { Box, Client, Text } = $.ui.resolve(e)
      return (
        <Box flexDirection="column">
          <Client key="stage" module="./stage.tsx" props={{ who, from, text, isBubble }} width="100%" height={STAGE_ROWS} />
          <Text dimColor wrap="truncate-end">
            {`Questions ${total}   Changes ${changes}   Undone ${undone}   Ledger ${status}`}
          </Text>
        </Box>
      )
    }
    const { Text } = $.ui.resolve(e)
    return line ? (
      <Text dimColor wrap="truncate-end">{`${CAST[line.who].title.split(' - ')[0]}: ${line.text}`}</Text>
    ) : next(e)
  })
}
