'use client'

import Link from 'next/link'
import { won, type House } from '@/lib/house'
import { cn } from '@/lib/utils'
import { container, heading, Photo, sectionTitle, textLink } from '@/services/app/_components'

/** 기본 상차림을 크게, 더할 수 있는 상차림을 옆에 작게 놓는다. */
export function Table({ house }: { house: House }) {
  const { table, gear } = house
  const more = gear.filter(({ group }) => group === 'table').slice(0, 3)
  return (
    <section className={cn(container, 'pt-24 md:pt-40')}>
      <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12">
        <Photo image={table.image} alt={table.title} sizes="(min-width: 1024px) 42vw, 100vw" className="aspect-[4/5] w-full max-lg:-mx-5 max-lg:w-[calc(100%+2.5rem)] max-lg:max-w-none sm:max-lg:mx-0 sm:max-lg:w-full lg:col-span-5" />
        <div className="flex flex-col justify-between gap-14 lg:col-span-7 lg:pl-8">
          <div>
            <h2><span className={cn(heading, 'block')}>The Table</span><span className={cn(sectionTitle, 'mt-5 block md:mt-7')}>{table.title}</span></h2>
            <p className="mt-3 max-w-md text-body text-pretty text-soft-foreground">{table.text}</p>
            <Link href="/table" className={cn(textLink, 'mt-4')}>상차림 보기</Link>
          </div>
          {more.length ? (
            <ul className="grid grid-cols-3 gap-3 sm:gap-6">
              {more.map(({ id, name, price, image }) => (
                <li key={id}>
                  <Photo image={image} alt="" sizes="(min-width: 1024px) 17vw, 33vw" className="aspect-[4/5] w-full" />
                  <p className="mt-3 text-label font-medium md:text-body">{name}</p>
                  <p className="text-label text-muted-foreground tabular-nums">{won(price)}</p>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  )
}
