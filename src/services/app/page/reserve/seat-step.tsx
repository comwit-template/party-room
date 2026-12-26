'use client'

import { dayLabel, lengthLabel } from '@/lib/booking'
import { pageTitle, SeatPicker } from '@/services/app/_components'
import type { Draft } from './use-draft'

export function SeatStep({ draft }: { draft: Draft }) {
  const { space, layout, people, price, day, minutes, go } = draft
  return (
    <>
      <h1 className={pageTitle}>좌석 배치와 인원</h1>
      <div className="-mx-5 mt-7 bg-night px-5 py-8 text-white sm:mx-0 sm:px-8 md:py-10">
        <SeatPicker space={space} layout={layout} people={people} total={price.total} note={`${dayLabel(day!)}, ${lengthLabel(minutes)}`} onChange={go} />
      </div>
    </>
  )
}
