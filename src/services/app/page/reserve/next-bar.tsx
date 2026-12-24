'use client'

import { clock, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { won } from '@/lib/house'
import { Button } from '@/lib/components/ui/button'
import type { Draft, Step } from './use-draft'

export type BarProps = { step: Step; ready: boolean; busy: boolean; draft: Draft; onNext(): void }

const NEXT: Record<Step, string> = { time: '자리 맞추기', seat: '상차림 고르기', gear: '예약자 적기', person: '확인하기', confirm: '예약 신청' }

export function NextButton({ step, ready, busy, onNext }: BarProps) {
  return (
    <Button type="button" className="h-13 w-full text-body font-medium" disabled={!ready || busy} onClick={onNext}>
      {busy ? '보내는 중…' : NEXT[step]}
    </Button>
  )
}

/** 휴대폰에서 엄지가 닿는 아래에 고른 것과 총액, 다음 단추를 늘 둔다. */
export function NextBar(props: BarProps) {
  const { day, start, minutes, people, price } = props.draft
  return (
    <div className="fixed inset-x-0 bottom-0 z-appbar flex items-center gap-4 border-t border-border bg-card px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <p className="min-w-0 flex-1 leading-snug">
        <span className="block truncate text-title-sm font-medium tabular-nums">{start === null ? (day ? '시각을 골라 주세요' : '날짜를 골라 주세요') : won(price.total)}</span>
        <span className="block truncate text-caption text-muted-foreground tabular-nums">{[day && `${shortDay(day)} ${WEEKDAYS[weekday(day)]}`, start !== null && `${clock(start)}–${clock(start + minutes)}`, `${people}명`].filter(Boolean).join(', ')}</span>
      </p>
      <div className="w-36 shrink-0"><NextButton {...props} /></div>
    </div>
  )
}
