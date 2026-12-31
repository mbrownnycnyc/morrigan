export type Who = 'woman' | 'warrior' | 'mask' | 'crow'

export type Scene = {
  isActive: boolean
  who: Who
  text: string
  /** Words of its own get a speech bubble; a reply is already in the thread. */
  isBubble: boolean
  /** The row in the conversation where the character stands, and who stood there before. */
  row: string
  from: Who
  /** What earlier rows shrink to, by row id. */
  past: Record<string, { who: Who; text: string }>
  /** Who asked the latest questions, and how many in a row. */
  asker: Who
  asked: number
  total: number
}

export type Ledger = { status: string; answers: number; changes: number; undone: number }

declare module 'claude-code' {
  interface PluginState {
    'morrigan-adventure': { scene: Shaped<Scene>; ledger: Shaped<Ledger> }
  }
}
