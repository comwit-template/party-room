import type { HouseView } from '@/lib/house'

export interface HouseAPI {
  /** 파티룸 정보, 공간, 예약할 때 묻는 것. 모든 손님 화면이 함께 쓴다. */
  find: () => Promise<HouseView>
}
