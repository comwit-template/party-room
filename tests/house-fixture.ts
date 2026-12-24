import { sampleData } from '@/lib/sample-house'
import type { Gear } from '@/lib/house'

/** 예약 규칙 테스트가 쓰는 파티룸. 견본을 우리 파티룸으로 바꿔도 규칙 테스트는 그대로 돈다. */
const at = (hour: number) => hour * 60
type SpaceItem = (typeof sampleData.spaces)[number]
const space = (slug: string, name: string, change: Partial<SpaceItem>, from: number, to: number): SpaceItem => ({
  ...sampleData.spaces[0],
  slug,
  name,
  ...change,
  maxMinutes: 480,
  week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(from), closesAt: at(to) })),
  active: true,
  // 배치마다 받는 인원과 요금이 다르다. 나누기는 두 사람 적게, 서서는 만 원 더.
  layouts: [
    { ...sampleData.spaces[0].layouts[0], id: '긴', kind: 'long', name: '긴', maxPeople: change.maxPeople!, price: 0 },
    { ...sampleData.spaces[0].layouts[0], id: '둘', kind: 'split', name: '둘', maxPeople: change.maxPeople! - 2, price: 0 },
    { ...sampleData.spaces[0].layouts[0], id: '서서', kind: 'stand', name: '서서', maxPeople: change.maxPeople!, price: 10000 },
  ],
})
const gear = (id: string, price: number, per: Gear['per'], count: number): Gear => ({ ...sampleData.house.gear[0], id, name: id, price, per, count })
/**
 * 날마다 9시부터 18시까지. 큰방은 두 시간부터 종일, 작은방은 한 시간부터 오후에만 연다.
 * 예약 앞에 10분 준비하고 뒤에 20분 정리한다.
 * 먼저 권하는 일곱 시가 규칙 테스트에 섞이지 않게 저녁 여섯 시에 닫는다.
 */
export const houseFixture: typeof sampleData = {
  house: {
    ...sampleData.house,
    gear: [gear('조명', 20000, 'use', 2), gear('패널', 5000, 'hour', 3)],
    hours: { week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(9), closesAt: at(18) })), closures: [] },
    booking: { step: 30, unit: 60, before: 10, after: 20, lead: 60, first: at(19), months: 2 },
  },
  spaces: [
    space('big', '큰방', { price: 60000, weekendPrice: 80000, basePeople: 4, maxPeople: 10, extraPrice: 5000, minMinutes: 120 }, 9, 18),
    space('small', '작은방', { price: 30000, weekendPrice: 30000, basePeople: 2, maxPeople: 4, extraPrice: 0, minMinutes: 60 }, 14, 18),
  ],
  questions: [
    { id: 'kind', label: '어떤 자리예요?', kind: 'choice', options: ['생일', '회사'], required: true },
    { id: 'load', label: '큰 짐', kind: 'text', options: [], required: false },
  ],
}
