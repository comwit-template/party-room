import { model, query } from '@comwit/state'
import type { HouseView } from '@/lib/house'
import { houseApi } from '../source'
import type { HouseState } from './types'

export const house = model<HouseState>({
  view: query<HouseView | null>({ initialData: null, queryFn: () => houseApi.find() }),
})
