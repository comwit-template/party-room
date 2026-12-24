import { model, query } from '@comwit/state'
import { adminHouse, type HouseContent } from '@/services/admin/api/house'
import type { AdminHouseState } from './types'

export const house = model<AdminHouseState>({
  content: query<HouseContent | null>({ initialData: null, queryFn: () => adminHouse.find() }),
  busy: false,
})
