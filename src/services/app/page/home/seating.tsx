'use client'

import Link from 'next/link'
import { clock } from '@/lib/booking'
import { cn } from '@/lib/utils'
import { candleButton, container, heading, SeatPicker } from '@/services/app/_components'
import type { Evening } from './use-evening'

/** 첫 화면에서 고른 날과 인원을 이어받아 자리를 맞춘다. */
export function Seating({ evening }: { evening: Evening }) {
  const { space, layout, people, total, note, span, day, query, change } = evening
  return (
    <section className="bg-night text-white">
      <div className={cn(container, 'pt-20 pb-20 md:pt-32 md:pb-32')}>
        <h2 className="mb-7 flex flex-wrap items-baseline gap-x-6 gap-y-3 md:mb-10"><span className={heading}>Seating</span><span className="text-body text-silver md:text-title-md">몇 분이 어떻게 앉으세요?</span></h2>
        <SeatPicker space={space} layout={layout} people={people} total={total} note={note} onChange={change}>
          <Link href={span && day ? `/reserve?day=${day}&at=${clock(span[0])}&${query}` : `/reserve?${query}`} className={cn(candleButton, 'mt-9 w-full md:mt-12 md:w-auto')}>이대로 예약하기</Link>
        </SeatPicker>
      </div>
    </section>
  )
}
