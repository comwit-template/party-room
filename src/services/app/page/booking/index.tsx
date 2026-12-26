'use client'

import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, pageTitle } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useHouse } from '@/services/app/state/house'
import { BookingCard } from './booking-card'
import { FindForm } from './find-form'
import { RecentList } from './recent-list'

export default function BookingPage() {
  const house = useHouse((state) => ({ view: state.view.suspend() }))
  const booking = useBooking((state) => ({ shown: state.shown }))
  if (!house.view.data) return null
  if (booking.shown) return <BookingCard booking={booking.shown} house={house.view.data.house} />
  return (
    <div className={cn(container, 'grid gap-12 pt-6 pb-20 sm:pt-10 sm:pb-28 lg:grid-cols-[26rem_1fr] lg:gap-20')}>
      <div className="min-w-0">
        <h1 className={pageTitle}>예약 확인</h1>
        <p className="mt-2 text-body text-soft-foreground">{sampleSite ? '이 브라우저에 저장한 견본 예약만 조회할 수 있습니다.' : '예약번호와 신청할 때 입력한 전화번호로 예약 상태를 확인할 수 있습니다.'}</p>
        <FindForm />
      </div>
      <RecentList />
    </div>
  )
}
