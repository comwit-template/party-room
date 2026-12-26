'use client'

import { GEAR_GROUP, type Gear, type House } from '@/lib/house'
import { GearGrid, pageTitle } from '@/services/app/_components'
import type { Draft } from './use-draft'

export function GearStep({ gear, included, draft }: { gear: Gear[]; included: House['table']['included']; draft: Draft }) {
  return (
    <>
      <h1 className={pageTitle}>추가 상차림과 대여 물품</h1>
      {included.length ? <p className="mt-2 text-body text-pretty text-soft-foreground">기본 제공 · {included.join(', ')}</p> : null}
      <p className="mt-2 text-body text-soft-foreground">추가 품목은 선택 사항입니다.</p>
      {(['table', 'thing'] as const).map((group) => {
        const mine = gear.filter((item) => item.group === group)
        return mine.length ? (
          <section key={group} className="mt-9">
            <h2 className="mb-4 text-title-md font-medium">{GEAR_GROUP[group]}</h2>
            <GearGrid gear={mine} picked={draft.gear} onChange={(id, count) => draft.go({ gear: { ...draft.gear, [id]: count } })} />
          </section>
        ) : null
      })}
    </>
  )
}
