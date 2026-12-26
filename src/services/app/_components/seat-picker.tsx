'use client'

import { MinusIcon, PlusIcon } from '@comwit/ui/icons'
import { eachPrice, layoutPeople, peopleRate, won, type Layout, type Space } from '@/lib/house'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { SeatPlan } from './seat-plan'

const round = cn('grid size-12 shrink-0 place-items-center rounded-full border border-white/35 transition-colors hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent lg:size-14', focusRing)

/**
 * 자리 맞추기. 배치와 인원을 바꾸면 위에서 본 식탁에 의자가 놓이거나 빠지고, 총액과 한 분 값이 함께 바뀐다.
 * 홈, 요금, 예약이 같은 것을 쓴다. 남색 바탕 위에 놓는다.
 */
export function SeatPicker({ space, layout, people, total, note, onChange, children }: {
  space: Space
  layout: Layout
  people: number
  total: number
  /** 총액이 무엇의 값인지. 토요일 세 시간 */
  note: string
  onChange(change: { layout?: string; people?: number }): void
  children?: React.ReactNode
}) {
  const most = layoutPeople(space, layout)
  return (
    <div>
      <div role="radiogroup" aria-label="배치" className="flex flex-wrap gap-x-6 gap-y-1 sm:gap-x-10">
        {space.layouts.map((one) => {
          const on = one.id === layout.id
          return (
            <Button key={one.id} type="button" variant="plain" size="none" role="radio" aria-checked={on} onClick={() => onChange({ layout: one.id, people: Math.min(people, layoutPeople(space, one)) })} className={cn('h-11 border-b text-body whitespace-nowrap md:text-title-md', on ? 'border-candle font-medium text-white' : 'border-transparent font-normal text-silver hover:text-white', focusRing)}>
              {one.name}
            </Button>
          )
        })}
      </div>
      <div className="mt-6 grid grid-cols-[9rem_1fr] gap-x-7 min-[380px]:grid-cols-[11.25rem_1fr] min-[400px]:gap-x-9 md:mt-8 md:block">
        <SeatPlan layout={{ ...layout, maxPeople: most }} people={people} className="w-full" />
        <div className="flex min-w-0 flex-col justify-between gap-6 md:mt-10 md:grid md:grid-cols-[auto_1fr_auto] md:items-end md:gap-x-10 lg:gap-x-16">
          <div role="group" aria-label="인원" className="md:flex md:items-center md:gap-6">
            <Button type="button" variant="plain" size="none" className={cn(round, 'max-md:hidden')} disabled={people <= 1} onClick={() => onChange({ people: people - 1 })} aria-label="인원 줄이기"><MinusIcon className="size-5" /></Button>
            <p aria-live="polite" className="numeral min-w-[1.1em] text-[6.5rem] leading-[0.85] md:text-center md:text-[7rem] lg:text-[9rem]">{people}<span className="sr-only">명</span></p>
            <Button type="button" variant="plain" size="none" className={cn(round, 'max-md:hidden')} disabled={people >= most} onClick={() => onChange({ people: people + 1 })} aria-label="인원 늘리기"><PlusIcon className="size-5" /></Button>
            <div className="mt-6 flex gap-2.5 md:hidden">
              <Button type="button" variant="plain" size="none" className={round} disabled={people <= 1} onClick={() => onChange({ people: people - 1 })} aria-label="인원 줄이기"><MinusIcon className="size-5" /></Button>
              <Button type="button" variant="plain" size="none" className={round} disabled={people >= most} onClick={() => onChange({ people: people + 1 })} aria-label="인원 늘리기"><PlusIcon className="size-5" /></Button>
            </div>
          </div>
          <p className="max-w-sm text-label text-pretty text-silver md:pb-2 md:text-body">{layout.text} 최대 {most}명{layout.price ? ` · 배치 요금 ${won(layout.price)}` : ''}</p>
          <div className="md:text-right">
            <p className="text-label text-silver">{note}<span className="sr-only"> 총액</span></p>
            <p aria-live="polite" className="numeral mt-1.5 text-[2.125rem] leading-none whitespace-nowrap md:text-[3.25rem]">{total.toLocaleString('ko-KR')}<Won /></p>
            <p className="mt-3 text-label whitespace-nowrap tabular-nums md:text-body">1인당 <span className="text-candle">{won(eachPrice(total, people))}</span></p>
          </div>
        </div>
      </div>
      <p className="mt-6 text-label text-pretty text-silver md:text-right">
        {peopleRate(space)}
      </p>
      {children}
    </div>
  )
}

const Won = () => <span className="ml-1 font-sans text-label not-italic tracking-normal">원</span>
