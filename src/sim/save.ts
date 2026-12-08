import type { GameState, SaveFile } from './types.ts'

export const SAVE_VERSION = 1

export function serialize(state: GameState): SaveFile {
  return { version: SAVE_VERSION, state: structuredClone(state) }
}

export function deserialize(save: SaveFile): GameState {
  if (save.version !== SAVE_VERSION) throw new Error(`UNKNOWN_SAVE_VERSION:${save.version}`)
  return structuredClone(save.state)
}
