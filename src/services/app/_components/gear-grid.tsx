'use client'

import { PER, won, type Gear } from '@/lib/house'
import { cn } from '@/lib/utils'
import { Photo } from './photo'
import { Stepper } from './stepper'

/** 더할 것 고르기. 상차림은 세로 사진, 물건은 정사각 사진이다. */
export function GearGrid({ gear, picked, onChange, className }: { gear: Gear[]; picked: Record<string, number>; onChange(id: string, count: number): void; className?: string }) {
  return (
    <ul className={cn('grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5', gear.length % 4 ? 'sm:grid-cols-3' : 'sm:grid-cols-4', className)}>
      {gear.map(({ id, group, name, text, price, per, count, image }) => {
        const now = picked[id] ?? 0
        return (
          <li key={id} className="flex flex-col">
            <Photo image={image} alt="" sizes="(min-width: 1024px) 24vw, 50vw" className={cn('w-full outline-offset-3', group === 'table' ? 'aspect-[4/5]' : 'aspect-square', now > 0 && 'outline outline-foreground')} />
            <div className="flex flex-1 flex-col pt-3.5">
              <p className="text-body font-medium">{name}</p>
              <p className="text-label tabular-nums">{won(price)}{per === 'hour' ? <span className="ml-1.5 text-muted-foreground">{PER[per]}</span> : null}</p>
              {text ? <p className="mt-1.5 mb-4 text-label text-pretty text-muted-foreground">{text}</p> : null}
              <Stepper label={name} value={now} text={`${now}`} canLess={now > 0} canMore={now < count} onLess={() => onChange(id, now - 1)} onMore={() => onChange(id, now + 1)} className={cn('mt-auto w-full max-w-44', now > 0 && 'border-foreground')} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
