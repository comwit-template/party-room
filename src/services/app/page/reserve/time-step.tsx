'use client'

import { clock, clockLabel, dayLabel, lengthLabel, MIDNIGHT } from '@/lib/booking'
import { DAY_NOTE, isWeekend, openRange, won, type House, type Space } from '@/lib/house'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { DayBar, pageTitle, RentCalendar, RuleRows, SpaceTabs, Stepper } from '@/services/app/_components'
import type { Draft } from './use-draft'

const picked = 'border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground'

/** 날짜 → 일곱 시부터나 다른 시각 → 이용 시간 */
export function TimeStep({ house, spaces, draft }: { house: House; spaces: Space[]; draft: Draft }) {
  const { space, days, asked, askedDay, day, starts, seven, wanted, start, go } = draft
  const others = starts.filter((one) => one !== seven?.[0])
  const { image } = house.hero
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h1 className={pageTitle}>어느 저녁이 좋으세요?</h1>
        <SpaceTabs spaces={spaces} value={space.id} onChange={({ slug }) => go({ space: slug })} />
      </div>
      <div className="mt-7 grid gap-10 xl:grid-cols-[1fr_1.05fr] xl:gap-14">
        {days ? <RentCalendar key={space.id} days={days} first={house.booking.first} value={day} onChange={(next) => go({ day: next, at: null })} /> : <Skeleton className="h-[29rem] w-full" />}
        <div aria-live="polite" id="times" className="scroll-mt-24">
          {day ? (
            <>
              <Button type="button" variant="plain" size="none" disabled={!seven} aria-pressed={seven !== null && start === seven[0]} onClick={() => seven && go({ day, at: seven[0], len: seven[1] - seven[0] })} className="group relative -mx-5 block h-64 w-[calc(100%+2.5rem)] overflow-hidden rounded-none bg-night text-white disabled:opacity-100 sm:mx-0 sm:w-full">
                <img src={image.url} width={image.width} height={image.height} alt="" className={cn('absolute inset-0 size-full object-cover object-[50%_42%] transition-opacity duration-500', seven ? '' : 'opacity-40')} />
                <span className="absolute inset-0 bg-night/35" />
                <span className="absolute inset-x-0 top-6 text-center text-body">{dayLabel(day)}</span>
                <span className="absolute inset-x-0 top-14 text-center">
                  {seven ? <span className="numeral text-[3rem] leading-none sm:text-[3.5rem]">{clock(seven[0])} – {clock(seven[1])}</span> : <span className="text-title-md">{clock(house.booking.first)}은 이미 찼어요</span>}
                </span>
                {seven ? <span className={cn('absolute inset-x-0 bottom-0 flex h-13 items-center justify-center text-body font-medium transition-colors', start === seven[0] ? 'bg-candle text-night' : 'bg-night/80 group-hover:bg-night')}>{start === seven[0] ? '골랐어요' : '이 시간 고르기'}</span> : null}
              </Button>
              {asked ? null : <p className="mt-4 text-label text-muted-foreground">{seven ? `${clock(seven[0])}이 비어 있는` : '비어 있는'} 가장 가까운 날이에요. 달력에서 바꿀 수 있어요.</p>}
              {wanted !== null && start === null ? <p className="mt-4 text-label text-destructive">{clockLabel(wanted)}는 이날 비어 있지 않아요. 다른 시각을 골라 주세요.</p> : null}
              {others.length ? (
                <>
                  <h2 className="mt-6 text-label font-medium">다른 시각에 시작하기</h2>
                  <ul className="mt-2.5 grid grid-cols-4 gap-2">
                    {others.map((one) => (
                      <li key={one}>
                        <Button type="button" variant="outline" aria-pressed={one === start} onClick={() => go({ day, at: one })} className={cn('h-11 w-full px-0 text-body font-normal tabular-nums', one === start ? picked : 'border-input bg-transparent')}>{clock(one)}</Button>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </>
          ) : (
            <p className="text-body text-muted-foreground xl:pt-3">
              {askedDay && askedDay.state !== 'open'
                ? `${dayLabel(askedDay.day)}은 ${askedDay.state === 'away' ? `${lengthLabel(space.minMinutes)} 넘게 빈 시간이 없어요` : askedDay.state === 'closed' ? '쉬는 날이에요' : `${DAY_NOTE[askedDay.state]}이에요`}. 다른 날을 골라 주세요.`
                : '날짜를 고르면 빈 시각이 나와요.'}
            </p>
          )}
        </div>
      </div>
      {day && start !== null ? <Length house={house} draft={draft} /> : null}
      <section aria-label="예약하기 전에" className="mt-12"><RuleRows rules={house.rules} compact /></section>
    </>
  )
}

function Length({ house, draft }: { house: House; draft: Draft }) {
  const { space, day, sheet, start, minutes, lengths, go } = draft
  const at = lengths.indexOf(minutes)
  const end = start! + minutes
  const { from, to } = openRange(house)
  const weekend = Boolean(day && isWeekend(day))
  return (
    <section id="length" className="rise mt-12 scroll-mt-24 border-t border-foreground pt-7">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <p className="numeral text-[2.5rem] leading-none sm:text-[3.5rem]">{clock(start!)} – {clock(end)}</p>
        <Stepper label="이용 시간" value={minutes} text={lengthLabel(minutes)} canLess={at > 0} canMore={at < lengths.length - 1} onLess={() => go({ len: lengths[at - 1] })} onMore={() => go({ len: lengths[at + 1] })} />
      </div>
      <DayBar from={from} to={to} picked={[start!, end]} busy={sheet?.busy} className="mt-7" />
      <p className="mt-4 text-label text-pretty text-muted-foreground">
        {weekend ? '주말' : '평일'} 한 시간 {won(weekend ? space.weekendPrice : space.price)}.
        {at === lengths.length - 1 && minutes < space.maxMinutes ? (end === MIDNIGHT ? ' 밤 12시를 넘기는 예약은 받지 않아요.' : ' 바로 뒤에 다음 예약이 있거나 닫는 시각이라 더 늘릴 수 없어요.') : ''}
      </p>
    </section>
  )
}
