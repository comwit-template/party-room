import type { Query } from '@comwit/state'
import type { HouseContent } from '@/services/admin/api/house'

export type { EditedQuestion, HouseContent } from '@/services/admin/api/house'
export type AdminHouseState = { content: Query<HouseContent | null>; busy: boolean }
export type AdminHouseActions = { save(content: HouseContent): Promise<void> }
