'use client'

import { GEAR_GROUP, type Gear } from '@/lib/house'
import { GearGrid, pageTitle } from '@/services/app/_components'
import type { Draft } from './use-draft'

export function GearStep({ gear, draft }: { gear: Gear[]; draft: Draft }) {
  return (
    <>
      <h1 className={pageTitle}>상에 더할 게 있으세요?</h1>
      <p className="mt-2 text-body text-soft-foreground">접시와 은식기, 초는 이미 놓여 있어요. 없으면 그대로 넘어가세요.</p>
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
