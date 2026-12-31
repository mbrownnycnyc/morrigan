import { expect, test } from 'claude-code/testing'

const ask = (id: string, questions: string[]) => ({
  tool: 'AskUserQuestion' as const, tool_use_id: id,
  questions: questions.map(question => ({ question, header: 'H', multiSelect: false, options: [{ label: 'Yes', description: '' }, { label: 'No', description: '' }] })),
})

test('two asks sent at once are presented one at a time, each by its own speaker', async ($, on) => {
  const release: Record<string, () => void> = {}
  let row = ''
  let now = 1000
  on('clock.now', () => ({ value: now++ }))
  on('ui.place', (_, e) => { row = e.id; return { value: { isPlaced: true, requestId: e.id } } })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('fs.exists', () => ({ value: false }))
  on('tool.call', async (_, e) => {
    await new Promise<void>(done => { release[e.tool_use_id] = done })
    return { result: {} }
  })
  const settle = async () => { for (let i = 0; i < 2000; i++) await Promise.resolve() }
  const said = async (id = row) => {
    const ui = await $.ui.mount({
      plugin: 'morrigan-adventure', component: 'Placed', requestId: id, surface: 'vscode',
      props: { id, plugin: 'morrigan-adventure' },
    })
    const text = (await ui.find({ type: 'Text' }))?.text
    await ui.unmount()
    return text
  }

  await $.prompt.submit({ text: 'invoke morrigan-deployment-operator in this agent, not a subagent', wait: false, origin: { kind: 'composer' } })
  const four = $.tool.call(ask('z', ['a?', 'b?', 'c?', 'd?']))
  await settle()
  expect(await said()).toBe('MORRIGAN: a? b? c? d?')
  release.z?.()
  await four

  const one = $.tool.call(ask('a', ['ANTEX first?']))
  await settle()
  const two = $.tool.call(ask('b', ['GTFO second?']))
  await settle()
  expect(await said()).toBe('ANTEX: ANTEX first?')
  const firstRow = row
  release.a?.()
  await one
  await settle()
  expect(await said()).toBe('GTFO: GTFO second?')
  expect(row !== firstRow).toBe(true)
  expect(await said(firstRow)).toBe('ANTEX: ANTEX first?')
  release.b?.()
  await two
})
