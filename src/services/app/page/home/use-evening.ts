'use client'

import { useState } from 'react'
import { dayLabel, lengthLabel, type Day } from '@/lib/booking'
import { freeSeven, layoutPeople, quote, rentDays, sevenLength, type HouseView, type RentCalendar } from '@/lib/house'

/** 홈에서 맞춰 보는 하루. 첫 화면의 한 줄과 아래의 자리 맞추기가 같은 날, 같은 인원을 쓴다. */
export function useEvening({ house, spaces }: HouseView, calendar: RentCalendar | null) {
  const [space] = spaces
  const [picked, setPicked] = useState<Day | null>(null)
  const [asked, setPeople] = useState(space.basePeople)
  const [layoutId, setLayout] = useState(space.layouts[0].id)
  const layout = space.layouts.find(({ id }) => id === layoutId) ?? space.layouts[0]
  const people = Math.min(asked, layoutPeople(space, layout))
  const days = calendar ? rentDays(house, spaces, calendar) : null
  // 일곱 시가 비어 있는 가장 가까운 날로 연다.
  const day = picked ?? days?.find(({ seven }) => seven)?.day ?? calendar?.now.day ?? null
  const minutes = sevenLength(space)
  const span = calendar && day ? freeSeven(house, space, calendar, day) : null
  const { total } = quote(space, house.gear, { day, minutes, people, layout: layout.id, gear: {} })
  return {
    space, layout, people, days, day, minutes, span, total,
    today: days?.find((item) => item.day === day) ?? null,
    note: day ? `${dayLabel(day)}, ${lengthLabel(minutes)}` : lengthLabel(minutes),
    /** 예약 화면으로 가져가는 값 */
    query: new URLSearchParams({ people: String(people), layout: layout.id }).toString(),
    setDay: setPicked,
    change: ({ layout: next, people: count }: { layout?: string; people?: number }) => {
      if (next) setLayout(next)
      if (count) setPeople(count)
    },
  }
}
export type Evening = ReturnType<typeof useEvening>
