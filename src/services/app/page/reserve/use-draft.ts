'use client'

import { useSearchParams } from 'next/navigation'
import { clock, isDay, minuteOf, type Day, type Minute } from '@/lib/booking'
import { freeSeven, gearParam, layoutPeople, quote, readGear, rentDays, rentLengths, rentStarts, sheetOf, type RentCalendar, type HouseView } from '@/lib/house'

export const STEPS = ['time', 'seat', 'gear', 'person', 'confirm'] as const
export type Step = (typeof STEPS)[number]
export const STEP_NAMES: Record<Step, string> = { time: '시간', seat: '좌석', gear: '상차림', person: '예약자', confirm: '확인' }

type Change = { space?: string; day?: Day | null; at?: Minute | null; len?: number; people?: number; layout?: string; gear?: Record<string, number>; step?: Step }

/**
 * 고르는 중인 예약을 주소에 둔다. 뒤로 가기가 앞 단계로 가고, 새로 고쳐도 고른 것이 남는다.
 * 이름과 전화번호 같은 개인정보는 주소에 넣지 않는다.
 */
export function useDraft({ house, spaces }: HouseView, calendar: RentCalendar | null) {
  const params = useSearchParams()

  // 주소는 누구나 고칠 수 있으므로 지금도 되는 것만 남긴다.
  const space = spaces.find(({ slug }) => slug === params.get('space')) ?? spaces[0]
  const days = calendar ? rentDays(house, spaces, calendar, { space, minutes: null }) : null
  const asked = params.get('day')
  const askedDay = asked && isDay(asked) ? (days?.find((item) => item.day === asked) ?? null) : null
  const at = params.get('at')
  /** 다른 화면에서 고르고 온 시각. 그날 찼으면 start 는 null 이다. */
  const wanted = at && /^([01]\d|2[0-3]):[0-5]\d$/.test(at) ? minuteOf(at) : null
  const startsOf = (one: Day) => (calendar ? rentStarts(house, space, calendar, one, null) : [])
  /** 날을 고르지 않고 왔으면 먼저 권하는 시각이 비어 있는 가장 가까운 날을, 없으면 빈 날을 펼쳐 둔다. */
  const open = asked ? [] : (days ?? []).filter(({ state }) => state === 'open')
  const nearest = (open.find((item) => (wanted === null ? item.seven : startsOf(item.day).includes(wanted))) ?? open[0])?.day ?? null
  const day = askedDay?.state === 'open' ? askedDay.day : nearest
  const starts = day ? startsOf(day) : []
  /** 먼저 권하는 시간. 찼으면 null */
  const seven = calendar && day ? freeSeven(house, space, calendar, day) : null
  const start = wanted !== null && starts.includes(wanted) ? wanted : null

  const sheet = calendar && day ? sheetOf(calendar, space, day) : undefined
  const lengths = rentLengths(house, space, start === null ? undefined : sheet, start)
  const askedLength = Number(params.get('len'))
  // 고른 시간이 다음 예약에 걸리면 되는 만큼으로 줄인다.
  const minutes = lengths.filter((length) => length <= askedLength).at(-1) ?? lengths[0] ?? space.minMinutes
  const layout = space.layouts.find(({ id }) => id === params.get('layout')) ?? space.layouts[0]
  const askedPeople = Math.floor(Number(params.get('people')))
  const people = askedPeople >= 1 ? Math.min(askedPeople, layoutPeople(space, layout)) : Math.min(space.basePeople, layoutPeople(space, layout))
  const gear = readGear(house.gear, params.get('gear'))
  const price = quote(space, house.gear, { day, minutes, people, layout: layout.id, gear })

  const reachable = start === null ? 0 : STEPS.length - 1
  const step = STEPS[Math.min(Math.max(0, STEPS.indexOf((params.get('step') ?? 'time') as Step)), reachable)]

  function go({ at: next, gear: picked, ...change }: Change, how: 'push' | 'replace' = 'replace') {
    const query = new URLSearchParams(window.location.search)
    const entries = Object.entries({
      ...change,
      ...(next === undefined ? {} : { at: next === null ? null : clock(next) }),
      ...(picked === undefined ? {} : { gear: gearParam(picked) || null }),
    })
    for (const [key, value] of entries) {
      if (value === null || value === undefined) query.delete(key)
      else query.set(key, String(value))
    }
    window.history[how === 'push' ? 'pushState' : 'replaceState'](null, '', `?${query}`)
    if (how === 'push') window.scrollTo({ top: 0 })
  }
  return { space, days, asked, askedDay, day, starts, seven, wanted, start, sheet, lengths, minutes, people, layout, gear, price, step, go }
}
export type Draft = ReturnType<typeof useDraft>
