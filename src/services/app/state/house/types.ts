import type { Query } from '@comwit/state'
import type { HouseView } from '@/lib/house'

export type HouseState = { view: Query<HouseView | null> }
export type HouseActions = { refresh(): Promise<void> }
