'use client'

import { clock, dayLabel, lengthLabel } from '@/lib/booking'
import type { House, Question } from '@/lib/house'
import { sampleSite } from '@/lib/site-mode'
import { pageTitle, QuoteLines, RuleRows } from '@/services/app/_components'
import type { Person } from './person-step'
import type { Draft } from './use-draft'

export function ConfirmStep({ house, draft, person, questions }: { house: House; draft: Draft; person: Person; questions: Question[] }) {
  const { space, day, start, minutes, people, layout, price } = draft
  const rows = [
    ['공간', space.name],
    ['이용 시간', `${dayLabel(day!)} ${clock(start!)} – ${clock(start! + minutes)}, ${lengthLabel(minutes)}`],
    ['좌석 배치', `${layout.name}, ${people}명`],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ...(person.memo.trim() ? [['요청 사항', person.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>{sampleSite ? '견본 예약 확인' : '예약 신청 내용 확인'}</h1>
      <p className="mt-3 text-body text-pretty text-soft-foreground">
        {sampleSite
          ? '이 브라우저에만 저장합니다. 운영자에게 신청서를 보내지 않으며 실제 예약이나 결제는 진행하지 않습니다.'
          : '신청 시 결제는 없습니다. 운영자가 신청 내용을 확인한 뒤 전화나 문자로 예약 확정 여부와 입금 방법을 안내합니다. 확정 전에는 예약 확인 화면에서 직접 취소할 수 있습니다.'}
      </p>
      <dl className="mt-7 border-t border-foreground">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <QuoteLines {...price} className="mt-10 lg:hidden" />
      <h2 className="mt-10 mb-3 text-title-md font-medium">이용 안내</h2>
      <RuleRows rules={house.rules} />
      {house.refunds.length ? (
        <>
          <h2 className="mt-10 text-title-md font-medium">취소 시 환불 기준</h2>
          <ul className="mt-2 text-body text-soft-foreground">
            {house.refunds.map(({ when, back }) => <li key={when} className="flex flex-wrap gap-x-3"><span>{when}</span><span className="text-foreground">{back}</span></li>)}
          </ul>
        </>
      ) : null}
    </>
  )
}
