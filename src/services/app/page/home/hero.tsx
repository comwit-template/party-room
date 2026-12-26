'use client'

import Link from 'next/link'
import { ChevronLeftIcon, ChevronRightIcon, MinusIcon, PlusIcon } from '@comwit/ui/icons'
import { addDays, clock, WEEKDAYS, weekday } from '@/lib/booking'
import { eachPrice, layoutPeople, peopleRate, won, type House } from '@/lib/house'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import type { Evening } from './use-evening'

const arrow = cn('grid size-11 shrink-0 place-items-center rounded-full transition-opacity hover:opacity-60 disabled:opacity-25', focusRing)

/**
 * 불을 낮춘 식탁. 이름은 식탁 위 이름표에만 쓰고, 날짜와 인원은 늘어진 식탁보 위에 한 줄로 놓는다.
 * 넓은 화면은 16:9, 휴대폰은 식탁 끝에서 본 4:5 사진이다. 사진을 아래에 맞추므로 화면이 낮으면 벽 위쪽만 잘린다.
 */
export function Hero({ house, evening }: { house: House; evening: Evening }) {
  const { hero } = house
  return (
    <section className="relative bg-cloth">
      <div className="hero-box relative overflow-hidden bg-night">
        <div className="hero-picture">
          <picture>
            <source media="(min-width: 1024px)" srcSet={hero.image.url} width={hero.image.width} height={hero.image.height} />
            <img src={hero.mobileImage.url} width={hero.mobileImage.width} height={hero.mobileImage.height} alt="촛불을 켠 긴 식탁" fetchPriority="high" className="size-full object-cover object-bottom" />
          </picture>
          {hero.card ? (
            <h1 className="hero-card numeral text-center leading-none whitespace-nowrap text-foreground">{house.name}<span className="sr-only"> {house.koreanName}</span></h1>
          ) : null}
        </div>
        {hero.card ? null : <h1 className="numeral absolute inset-x-0 top-[30%] text-center text-[14cqw] leading-none text-white lg:text-[11cqw]">{house.name}<span className="sr-only"> {house.koreanName}</span></h1>}
        <p className="absolute inset-x-0 top-[17%] px-4 text-center text-body font-normal text-balance text-silver md:text-title-md md:font-normal lg:top-[15%]">{hero.title}</p>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[24%] bg-linear-to-b from-transparent via-cloth/45 to-cloth" />
      </div>
      <div className={cn(container, 'relative -mt-[13vw] pb-8 lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:pb-6')}><Line house={house} evening={evening} /></div>
    </section>
  )
}

/** 날짜, 시각, 인원, 값. 식탁보 위의 한 줄 */
function Line({ house, evening }: { house: House; evening: Evening }) {
  const { space, layout, days, day, today, span, people, total, query, setDay, change } = evening
  const [, month, date] = (day ?? '').split('-').map(Number)
  const first = clock(house.booking.first)
  const state = !today || !day ? null
    : span ? { time: `${clock(span[0])} – ${clock(span[1])}`, href: `/reserve?day=${day}&at=${clock(span[0])}&${query}`, label: '이 시간으로 예약 신청' }
    : today.state === 'open' ? { text: `${first} 예약 불가`, href: `/reserve?day=${day}&${query}`, label: '다른 시간 보기' }
    : { text: today.state === 'closed' ? '휴무일' : '예약 마감', href: `/reserve?${query}`, label: '다른 날짜 보기' }
  return (
    <div className="grid items-center gap-x-8 gap-y-1 lg:grid-cols-[auto_1fr_auto_1fr_auto] lg:gap-x-4 xl:gap-x-9">
      <div className="flex items-center justify-between lg:-ml-3 lg:justify-start">
        <Button type="button" variant="plain" size="none" className={cn(arrow, 'max-lg:-ml-3')} disabled={!days || day === days[0].day} onClick={() => day && setDay(addDays(day, -1))} aria-label="전날"><ChevronLeftIcon className="size-5" /></Button>
        <p className="min-h-8 min-w-44 text-center text-title-md leading-8 font-medium">{day ? `${month}월 ${date}일 ${WEEKDAYS[weekday(day)]}요일` : null}</p>
        <Button type="button" variant="plain" size="none" className={cn(arrow, 'max-lg:-mr-3')} disabled={!days || day === days.at(-1)!.day} onClick={() => day && setDay(addDays(day, 1))} aria-label="다음 날"><ChevronRightIcon className="size-5" /></Button>
      </div>
      <p aria-live="polite" className="min-h-10 text-center lg:text-left">
        {state ? (state.time ? <span className="numeral text-[2.25rem] leading-10 whitespace-nowrap">{state.time}</span> : <span className="text-title-md leading-10 text-soft-foreground">{state.text}</span>) : null}
      </p>
      <div className="flex items-center justify-between max-lg:mt-2 max-lg:border-t max-lg:border-foreground/20 max-lg:pt-3 lg:contents">
        <div role="group" aria-label="인원" className="flex items-center max-lg:-ml-3">
          <Button type="button" variant="plain" size="none" className={arrow} disabled={people <= 1} onClick={() => change({ people: people - 1 })} aria-label="인원 줄이기"><MinusIcon className="size-4" /></Button>
          <p aria-live="polite" className="min-w-14 text-center"><span className="numeral text-[2.25rem] leading-none">{people}</span><span className="ml-1 text-label">명</span></p>
          <Button type="button" variant="plain" size="none" className={arrow} disabled={people >= layoutPeople(space, layout)} onClick={() => change({ people: people + 1 })} aria-label="인원 늘리기"><PlusIcon className="size-4" /></Button>
        </div>
        <p className="text-right leading-snug lg:text-left"><span className="block text-title-md font-medium whitespace-nowrap tabular-nums">총 {won(total)}</span><span className="block text-label tabular-nums text-soft-foreground">1인당 {won(eachPrice(total, people))}</span></p>
      </div>
      <p className="mt-1 text-right text-caption text-soft-foreground lg:col-span-2 lg:col-start-4 lg:row-start-2 lg:text-left">
        {peopleRate(space)}
      </p>
      <Link href={state?.href ?? '/reserve'} className={cn('flex h-13 items-center justify-center rounded-control bg-primary px-5 xl:px-8 text-body font-medium whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary-strong max-lg:mt-2 lg:col-start-5 lg:row-start-1', focusRing)}>{state?.label ?? '예약하기'}</Link>
    </div>
  )
}
