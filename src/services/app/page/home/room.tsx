'use client'

import Link from 'next/link'
import type { House, Space } from '@/lib/house'
import { cn } from '@/lib/utils'
import { container, heading, Photo, sectionTitle, textLink } from '@/services/app/_components'

/** 방 전체를 화면 끝까지, 부엌과 창가를 그 아래에 작게 */
export function Room({ house, space }: { house: House; space: Space }) {
  return (
    <section className="pt-24 md:pt-40">
      <Photo image={space.image} alt={`${space.name}, ${space.line}`} sizes="100vw" className="aspect-[4/5] w-full object-[38%_50%] sm:aspect-[3/2] lg:aspect-[2/1] lg:object-[50%_60%]" />
      <div className={cn(container, 'grid gap-x-10 gap-y-12 pt-9 md:pt-14 lg:grid-cols-12')}>
        <div className="lg:col-span-5">
          <h2><span className={cn(heading, 'block')}>The Room</span><span className={cn(sectionTitle, 'mt-5 block md:mt-7')}>{space.line}</span></h2>
          <p className="mt-3 max-w-md text-body text-pretty text-soft-foreground">{space.text}</p>
          <Link href="/space" className={cn(textLink, 'mt-4')}>공간 자세히 보기</Link>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:col-span-7">
          {house.places.slice(0, 2).map(({ name, image }) => (
            <li key={name}>
              <Photo image={image} alt="" sizes="(min-width: 1024px) 28vw, 50vw" className="aspect-[4/5] w-full sm:aspect-[3/2]" />
              <p className="mt-3 text-label font-medium md:text-body">{name}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
