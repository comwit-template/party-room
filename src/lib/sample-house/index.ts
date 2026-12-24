import {
  bookableUntil, daysFrom, formatPhone, joinSlots, kstNow, momentOf, occupiedSpan, slotsOf, startProblem, timeOf, workSpans, type DaySheet, type Rate,
} from '@/lib/booking'
import {
  bookingCode, bookingSchema, sevenSpan, sevenStarts, orderProblem, pickedLayout, quote, readAnswers, readCode, weekRates, type Booking, type Space, type RentCalendar,
} from '@/lib/house'
import { kstDateTime } from '@/lib/kst'
import type { BookingAPI } from '@/services/app/api/booking'
import type { HouseAPI } from '@/services/app/api/house'
import { house, spaces as items, questions } from './items'
import { keepBookings, keptBookings } from './kept'
import { sampleRents } from './occupancy'

const spaces: Space[] = items.filter(({ active }) => active).map(({ active: _active, ...space }) => ({ ...space, id: space.slug }))

/** 테스트, 스토리, `pnpm seed:house` 가 함께 쓰는 견본 내용 */
export const sampleData = { house, spaces: items, questions }

export const sampleHouseApi: HouseAPI = {
  find: async () => structuredClone({ house, spaces, questions }),
}

/** 예약이 차지하는 칸. 준비와 정리 시간까지 넣는다. */
const spanOf = (start: number, minutes: number) => {
  const [from, to] = occupiedSpan(start, minutes, house.booking)
  return slotsOf('time', momentOf('2000-01-01', from), momentOf('2000-01-01', to)).map(timeOf)
}

export function sampleCalendar(at = new Date()): RentCalendar {
  const now = kstNow(at)
  const days = daysFrom(now.day, bookableUntil(now.day, house.booking.months))
  const mine = keptBookings().filter(({ status }) => status !== 'cancelled')
  const sheets = (space: Space, index: number, rates: Rate[]): DaySheet[] =>
    days.map((day) => {
      const windows = workSpans(house.hours, rates, day)
      const seven = sevenSpan(house, space, { windows })
      const slots = [...sampleRents(house.hours, house.booking, index, day, windows, seven), ...mine.filter((booking) => booking.spaceId === space.id && booking.day === day)]
        .flatMap(({ start, minutes }) => spanOf(start, minutes))
      return { day, windows, busy: joinSlots([...new Set(slots)]) }
    })
  return { now, spaces: Object.fromEntries(spaces.map((space, index) => [space.id, sheets(space, index, weekRates(space))])) }
}

const same = (booking: Booking, code: string, phone: string) =>
  booking.code === readCode(code) && booking.phone === formatPhone(phone)

/** 실제 API 와 같은 모양의 견본 예약. 규칙과 총액은 서버와 같은 함수로 본다. */
export const sampleBooking: BookingAPI = {
  calendar: async () => sampleCalendar(),
  async create(input) {
    const parsed = bookingSchema.safeParse(input)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    const { spaceId, day, start, minutes, people, layout, gear, total, answers, agreed: _agreed, ...person } = parsed.data
    const space = spaces.find(({ id }) => id === spaceId)
    if (!space) throw new Error('지금은 빌려주지 않는 공간이에요. 다시 골라 주세요.')
    const wrong = orderProblem(space, house.gear, house.booking.unit, { minutes, people, layout, gear })
    if (wrong) throw new Error(wrong)
    const calendar = sampleCalendar()
    const sheet = calendar.spaces[spaceId].find((one) => one.day === day)
    const problem = startProblem(sheet, start, minutes, house.booking, calendar.now, sheet && sevenStarts(house, space, sheet))
    if (problem) throw new Error(problem)
    const price = quote(space, house.gear, { day, minutes, people, layout, gear })
    if (price.total !== total) throw new Error('그 사이 요금이 바뀌었어요. 화면을 새로 열어 총액을 다시 확인해 주세요.')
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new Error(read.error)
    const code = bookingCode()
    const booking: Booking = {
      ...person, ...price, id: code, code, spaceId, spaceName: space.name, day, start, minutes, people, layout: pickedLayout(space, layout),
      answers: read.answers, status: 'requested', createdLabel: kstDateTime(new Date()).slice(0, -3),
    }
    keepBookings([booking, ...keptBookings()])
    return booking
  },
  find: async (code, phone) => keptBookings().find((booking) => same(booking, code, phone)) ?? null,
  async cancel(code, phone) {
    const found = keptBookings().find((booking) => same(booking, code, phone))
    if (!found) throw new Error('예약을 찾지 못했어요.')
    const cancelled: Booking = { ...found, status: 'cancelled' }
    keepBookings(keptBookings().map((booking) => (booking.id === found.id ? cancelled : booking)))
    return cancelled
  },
}

export { keptBookings } from './kept'
export { fullDay, sampleRents } from './occupancy'
