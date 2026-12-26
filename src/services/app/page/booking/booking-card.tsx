'use client'

import Link from 'next/link'
import { clock, dayLabel, lengthLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { openRange, type Booking, type House } from '@/lib/house'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, DayBar, pageTitle, QuoteLines, Rows, RuleRows, SeatPlan } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '예약 신청 접수 · 확정 대기', text: '운영자가 전화나 문자로 예약 확정 여부와 입금 방법을 안내합니다. 확정 전에는 여기서 신청을 취소할 수 있습니다.' },
  confirmed: { title: '예약 확정', text: '예약한 시간부터 입실할 수 있습니다.' },
  cancelled: { title: '예약 취소 완료', text: '새로 예약하려면 날짜와 시간을 다시 선택해 주세요.' },
  done: { title: '이용 완료', text: '두고 가신 물건이 있으면 전화로 알려 주세요.' },
}

/** 맞춰 둔 자리를 맨 위에 보여 준다. */
export function BookingCard({ booking: item, house }: { booking: Booking; house: House }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = sampleSite
    ? {
        title: item.status === 'cancelled' ? '견본 예약 취소' : '견본 예약입니다',
        text: '이 브라우저에만 저장한 내역입니다. 실제 신청은 접수되지 않았으며 결제도 없습니다.',
      }
    : HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const { from, to } = openRange(house)
  const rows = [
    ['예약번호', item.code],
    ['공간', item.spaceName],
    ['좌석 배치', `${item.layout.name}, ${item.people}명`],
    ['예약자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['요청 사항', item.memo]] : []),
    ['주소', house.location.address],
  ]
  return (
    <div className="pb-24 md:pb-36">
      <div className={cn('bg-night py-10 text-white md:py-14', item.status === 'cancelled' && 'opacity-50 grayscale')}>
        <div className={cn(container, 'grid grid-cols-[8.5rem_1fr] items-center gap-x-8 md:block')}>
          <SeatPlan layout={item.layout} people={item.people} className="w-full md:mx-auto md:max-w-5xl" />
          <p className="md:mt-8 md:text-center"><span className="block text-body text-silver">{dayLabel(item.day)}</span><span className="numeral mt-2 block text-[2.25rem] leading-none md:text-[4rem]">{clock(item.start)} –<br className="md:hidden" /> {clock(item.start + item.minutes)}</span><span className="mt-3 block text-body">{item.layout.name}, {item.people}명</span></p>
        </div>
      </div>
      <div className={cn(container, 'grid gap-12 pt-8 md:pt-12 lg:grid-cols-[1fr_24rem] lg:gap-20')}>
        <div>
          <h1 className={pageTitle}>{head.title}</h1>
          <p className="mt-2 text-body text-pretty text-soft-foreground">{head.text}</p>
          <DayBar from={from} to={to} picked={[item.start, item.start + item.minutes]} className="mt-9" />
          <dl className="mt-8 border-t border-foreground">
            {rows.map(([name, value]) => (
              <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="text-label text-muted-foreground">{name}</dt>
                <dd className={cn('text-body whitespace-pre-line', name === '예약번호' && 'font-medium tracking-wider')}>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-7 flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="h-12 px-5" onClick={() => booking.actions.show(null)}>다른 예약 찾기</Button>
            {item.status === 'requested' ? (
              <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>{sampleSite ? '견본 예약 취소' : '신청 취소'}</Button>
            ) : null}
            {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">다시 예약하기</Link></Button>}
          </div>
          {!sampleSite && item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">이용 시간을 바꾸거나 취소하려면 <a href={`tel:${house.contact.phone}`} className="tabular-nums underline underline-offset-4">{house.contact.phone}</a>로 전화해 주세요.</p> : null}
        </div>
        <aside className="self-start">
          <QuoteLines lines={item.lines} total={item.total} />
          <h2 className="mt-12 text-title-md font-medium">이용 안내</h2>
          <RuleRows rules={house.rules} className="mt-3" />
          {house.guides.length ? <Rows rows={house.guides} className="border-t-0" /> : null}
        </aside>
      </div>
    </div>
  )
}
