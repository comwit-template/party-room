'use client'

import { useState } from 'react'
import Link from 'next/link'
import { lengthLabel } from '@/lib/booking'
import { layoutPeople, peopleRate, quote, sevenLength, won, type Space } from '@/lib/house'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { candleButton, container, display, HoursTable, QuoteLines, SeatPicker, sectionTitle, textLink } from '@/services/app/_components'
import { useHouse } from '@/services/app/state/house'

export default function PricePage() {
  const house = useHouse((state) => ({ view: state.view.suspend() }))
  if (!house.view.data?.spaces.length) return null
  const { house: info, spaces } = house.view.data
  return (
    <div className="pb-24 md:pb-40">
      <div className="bg-night text-white">
        <div className={cn(container, 'pt-6 md:pt-10')}><h1><span className={cn(display, 'block')}>Seating</span><span className="mt-4 block text-body text-silver md:mt-6 md:text-title-md">좌석 배치와 대관 요금</span></h1></div>
        {spaces.map((space) => (
          <section key={space.id} aria-label={`${space.name} 자리와 요금`} className={cn(container, 'py-10 md:py-16')}>
            {spaces.length > 1 ? <p className="mb-6 text-title-md">{space.name}</p> : null}
            <Seating space={space} unit={info.booking.unit} />
          </section>
        ))}
      </div>
      <section className={cn(container, 'pt-16 md:pt-32')}>
        <h2 className={sectionTitle}>시간당 대관료</h2>
        {info.priceNote ? <p className="mt-2 text-body text-pretty text-soft-foreground">{info.priceNote}</p> : null}
        <ul className="mt-7 border-t border-foreground md:mt-10">
          {spaces.map((space) => (
            <li key={space.id} className="grid gap-x-16 gap-y-5 border-b border-border py-8 md:grid-cols-[1fr_auto_auto] md:items-end md:py-12">
              <p className="max-w-lg text-body text-pretty text-soft-foreground"><span className="block text-title-md font-medium text-foreground">{space.name}</span>최소 {lengthLabel(space.minMinutes)} · 최대 {lengthLabel(space.maxMinutes)} · {lengthLabel(info.booking.unit)} 단위<br />{peopleRate(space)}</p>
              <Hourly name="평일" amount={space.price} />
              <Hourly name="토 · 일" amount={space.weekendPrice} />
            </li>
          ))}
        </ul>
        <Link href="/table" className={cn(textLink, 'mt-5')}>상차림과 대여 물품 요금</Link>
      </section>
      <div className={cn(container, 'grid gap-14 pt-20 md:grid-cols-2 md:gap-16 md:pt-32')}>
        <section>
          <h2 className={sectionTitle}>운영 시간</h2>
          <HoursTable hours={info.hours} className="mt-5" />
          <p className="mt-4 text-label text-pretty text-muted-foreground">예약 사이에 준비와 정리 시간({lengthLabel(info.booking.before + info.booking.after)})을 둡니다. 이 시간에는 요금을 부과하지 않습니다. 자정을 넘겨 이용할 수 없습니다.</p>
        </section>
        <section>
          <h2 className={sectionTitle}>취소 시 환불 기준</h2>
          <dl className="mt-5 border-t border-foreground text-body">
            {info.refunds.map(({ when, back }) => <div key={when} className="flex justify-between gap-4 border-b border-border py-3.5"><dt className="text-soft-foreground">{when}</dt><dd className="text-right">{back}</dd></div>)}
          </dl>
        </section>
      </div>
    </div>
  )
}

const pick = cn('h-11 rounded-control border px-5 text-label transition-colors', focusRing)

/** 배치와 인원, 요일, 길이로 셈하는 요금. 예약과 서버가 쓰는 `quote` 를 그대로 쓴다. */
function Seating({ space, unit }: { space: Space; unit: number }) {
  const [asked, setPeople] = useState(space.basePeople)
  const [layoutId, setLayout] = useState(space.layouts[0].id)
  const [weekend, setWeekend] = useState(false)
  const [minutes, setMinutes] = useState(sevenLength(space))
  const layout = space.layouts.find(({ id }) => id === layoutId) ?? space.layouts[0]
  const people = Math.min(asked, layoutPeople(space, layout))
  // 2023-01-02 는 월요일, 2023-01-07 은 토요일이다.
  const price = quote(space, [], { day: weekend ? '2023-01-07' : '2023-01-02', minutes, people, layout: layout.id, gear: {} })
  const lengths = Array.from({ length: 4 }, (_, index) => space.minMinutes + unit * index).filter((length) => length <= space.maxMinutes)
  return (
    <SeatPicker
      space={space}
      layout={layout}
      people={people}
      total={price.total}
      note={`${weekend ? '주말' : '평일'}, ${lengthLabel(minutes)}`}
      onChange={(change) => {
        if (change.layout) setLayout(change.layout)
        if (change.people) setPeople(change.people)
      }}
    >
      <div className="mt-12 grid gap-x-16 gap-y-9 border-t border-white/20 pt-9 md:mt-16 lg:grid-cols-2">
        <div className="space-y-6">
          <Choices label="요일" options={[{ value: 0, name: '평일' }, { value: 1, name: '토 · 일' }]} value={Number(weekend)} onChange={(value) => setWeekend(value === 1)} />
          <Choices label="이용 시간" options={lengths.map((length) => ({ value: length, name: lengthLabel(length) }))} value={minutes} onChange={setMinutes} />
        </div>
        <div>
          <QuoteLines {...price} />
          <Link href={`/reserve?${new URLSearchParams({ space: space.slug, people: String(people), layout: layout.id, len: String(minutes) })}`} className={cn(candleButton, 'mt-7 w-full')}>이 배치로 날짜 선택</Link>
        </div>
      </div>
    </SeatPicker>
  )
}

function Choices({ label, options, value, onChange }: { label: string; options: { value: number; name: string }[]; value: number; onChange(value: number): void }) {
  return (
    <div role="radiogroup" aria-label={label}>
      <p className="mb-2.5 text-label text-silver">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Button key={option.value} type="button" variant="plain" size="none" role="radio" aria-checked={value === option.value} onClick={() => onChange(option.value)} className={cn(pick, value === option.value ? 'border-white bg-white text-night' : 'border-white/35 hover:bg-white/10')}>{option.name}</Button>
        ))}
      </div>
    </div>
  )
}

const Hourly = ({ name, amount }: { name: string; amount: number }) => (
  <p className="flex items-baseline justify-between gap-6 md:block md:text-right">
    <span className="text-label text-muted-foreground">{name}</span>
    <span className="numeral block text-[2.5rem] leading-none md:mt-2 md:text-[4rem]">{amount.toLocaleString('ko-KR')}<span className="ml-1 font-sans text-body not-italic tracking-normal">원</span></span>
  </p>
)
