import { dayState, longestFrom, startsOn, WEEKDAYS, type Day, type DaySheet, type DayState, type Minute, type Rate, type Span } from '@/lib/booking'
import { hourPrice } from './price'
import { sevenSpan } from './seven'
import type { Space, SpaceInput, RentCalendar, House } from './types'

/** 고른 것. 고르지 않았으면 null 이다. */
export type RentPick = { space: Space | null; minutes: number | null }
/** 달력 한 칸. away 는 파티룸은 열지만 고른 공간과 시간으로는 빌릴 시각이 없는 날이다. */
export type RentDay = {
  day: Day
  state: DayState | 'away'
  /** 먼저 권하는 시간(견본은 일곱 시부터)이 비어 있는지 */
  seven: boolean
}

export const DAY_NOTE: Record<RentDay['state'], string> = { open: '가능', full: '마감', closed: '쉼', away: '자리 없음' }

export const sheetOf = (calendar: RentCalendar, space: Space, day: Day): DaySheet | undefined => calendar.spaces[space.id]?.find((sheet) => sheet.day === day)

/**
 * 첫 화면의 이번 주와 예약 달력이 함께 쓰는 하루하루의 상태.
 * 마감과 쉬는 날은 파티룸 전체로만 정하므로 무엇을 골랐든, 어느 화면에서 보든 같은 날은 같은 말이 나온다.
 * 고른 공간이나 시간 때문에 받을 수 없는 날은 마감이 아니라 '자리 없음'이다.
 */
export function rentDays(house: House, spaces: Space[], calendar: RentCalendar, pick: RentPick = { space: null, minutes: null }): RentDay[] {
  const days = (calendar.spaces[spaces[0]?.id] ?? []).map(({ day }) => day)
  return days.map((day) => {
    const options = spaces.flatMap((space) => {
      const sheet = sheetOf(calendar, space, day)
      return sheet ? [{ sheet, minutes: space.minMinutes, also: sevenStarts(house, space, sheet) }] : []
    })
    const state = dayState(options, house.booking, calendar.now)
    const mine = pick.space ? [pick.space] : spaces
    return {
      day,
      state: state === 'open' && pick.space && !rentStarts(house, pick.space, calendar, day, pick.minutes).length ? 'away' : state,
      seven: mine.some((space) => freeSeven(house, space, calendar, day) !== null),
    }
  })
}

/** 시작 간격에 맞지 않아도 받는 시각. 먼저 권하는 시각 하나뿐이다. 서버도 이 함수를 쓴다. */
export function sevenStarts(house: House, space: Space, sheet: DaySheet): Minute[] {
  const span = sevenSpan(house, space, sheet)
  return span ? [span[0]] : []
}

/** 먼저 권하는 시간. 이미 찼거나 지났으면 null 이다. */
export function freeSeven(house: House, space: Space, calendar: RentCalendar, day: Day): Span | null {
  const sheet = sheetOf(calendar, space, day)
  const span = sheet ? sevenSpan(house, space, sheet) : null
  return span && rentStarts(house, space, calendar, day, span[1] - span[0]).includes(span[0]) ? span : null
}

/** 그 공간을 그날 빌릴 수 있는 시작 시각. 시간을 정하지 않았으면 최소 이용 시간으로 본다. */
export function rentStarts(house: House, space: Space, calendar: RentCalendar, day: Day, minutes: number | null): Minute[] {
  const sheet = sheetOf(calendar, space, day)
  return sheet ? startsOn(sheet, minutes ?? space.minMinutes, house.booking, calendar.now, sevenStarts(house, space, sheet)) : []
}

/** 그 시각부터 고를 수 있는 이용 시간. 최소에서 단위만큼 늘리다가 다음 예약, 닫는 시각, 최대 시간에서 멈춘다. */
export function rentLengths(house: House, space: Space, sheet: DaySheet | undefined, start: Minute | null): number[] {
  const most = Math.min(space.maxMinutes, sheet && start !== null ? longestFrom(sheet, start, house.booking) : space.maxMinutes)
  const lengths: number[] = []
  for (let minutes = space.minMinutes; minutes <= most; minutes += house.booking.unit) lengths.push(minutes)
  return lengths
}

/** 월 · 화 · 금 처럼 여는 요일. 파티룸이 쉬는 요일은 뺀다. */
export const workDays = (house: House, week: SpaceInput['week']): string =>
  [1, 2, 3, 4, 5, 6, 0].filter((day) => week[day].open && house.hours.week[day].open).map((day) => WEEKDAYS[day]).join(' · ')

/** 요일마다 여는 시간과 그날의 한 시간 요금을 표에 넣는 줄로 바꾼다. */
export const weekRates = (space: Pick<SpaceInput, 'week' | 'price' | 'weekendPrice'>): Rate[] =>
  // 2023-01-01 은 일요일이라 날짜가 곧 요일 차례다.
  space.week.map((hour, day) => ({ ...hour, day: String(day), price: hourPrice(space, `2023-01-0${day + 1}`) }))

/** 파티룸이 한 주 가운데 가장 일찍 여는 시각과 가장 늦게 닫는 시각 */
export function openRange({ hours }: House): { from: Minute; to: Minute } {
  const open = hours.week.filter((hour) => hour.open)
  if (!open.length) return { from: 540, to: 1260 }
  return { from: Math.min(...open.map(({ opensAt }) => opensAt)), to: Math.max(...open.map(({ closesAt }) => closesAt)) }
}
