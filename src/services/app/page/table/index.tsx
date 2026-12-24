'use client'

import Link from 'next/link'
import { PER, won } from '@/lib/house'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { container, display, heading, Photo, sectionTitle } from '@/services/app/_components'
import { useHouse } from '@/services/app/state/house'

/** 요금에 들어 있는 기본 상차림 → 더할 수 있는 상차림 → 빌려주는 물건 */
export default function TablePage() {
  const house = useHouse((state) => ({ view: state.view.suspend() }))
  if (!house.view.data) return null
  const { table, gear } = house.view.data.house
  const tables = gear.filter(({ group }) => group === 'table')
  const things = gear.filter(({ group }) => group === 'thing')
  return (
    <div className="pb-24 md:pb-40">
      <section className="bg-night text-white">
        <div className={cn(container, 'grid gap-x-10 gap-y-9 pt-6 pb-16 lg:grid-cols-12 lg:pt-10 lg:pb-24')}>
          <div className="flex flex-col justify-between gap-10 lg:col-span-7">
            <h1><span className={cn(display, 'block')}>The Table</span><span className="mt-4 block text-body text-silver md:mt-6 md:text-title-md">상차림</span></h1>
            <div className="hidden lg:block"><Included table={table} /></div>
          </div>
          <Photo image={table.image} alt={table.title} eager sizes="(min-width: 1024px) 42vw, 100vw" className="aspect-[4/5] w-full bg-night-soft lg:col-span-5" />
          <div className="lg:hidden"><Included table={table} /></div>
        </div>
      </section>
      {tables.length ? (
        <section className={cn(container, 'pt-20 md:pt-36')}>
          <h2 className={sectionTitle}>더하고 싶은 상차림</h2>
          <ul className={cn('mt-7 grid gap-x-5 gap-y-12 sm:grid-cols-2 md:mt-10 lg:gap-x-8', tables.length % 4 ? 'lg:grid-cols-3' : 'lg:grid-cols-4')}>
            {tables.map(({ id, name, text, price, image }) => (
              <li key={id}>
                <Photo image={image} alt={name} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/5] w-full" />
                <p className="mt-4 flex items-baseline justify-between gap-4 text-title-md font-medium">{name}<span className="text-label font-normal tabular-nums">{won(price)}</span></p>
                <p className="mt-1.5 text-body text-pretty text-soft-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {things.length ? (
        <section className={cn(container, 'pt-24 md:pt-40')}>
          <h2 className={heading}>Also<span className="sr-only"> 빌려주는 물건</span></h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-12 md:grid-cols-3 lg:grid-cols-6 lg:gap-x-5">
            {things.map(({ id, name, text, price, per, image }) => (
              <li key={id}>
                <Photo image={image} alt="" sizes="(min-width: 1024px) 16vw, 50vw" className="aspect-square w-full" />
                <p className="mt-3.5 text-body font-medium">{name}</p>
                <p className="text-label tabular-nums">{won(price)}{per === 'hour' ? <span className="ml-1.5 text-muted-foreground">{PER.hour}</span> : null}</p>
                <p className="mt-1.5 text-label text-pretty text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <div className={cn(container, 'pt-16 md:pt-24')}><Button asChild className="h-13 px-8 text-body font-medium"><Link href="/reserve">날짜 고르고 담기</Link></Button></div>
    </div>
  )
}

const Included = ({ table }: { table: { title: string; text: string; included: string[] } }) => (
  <>
    <h2 className={sectionTitle}>{table.title}</h2>
    <p className="mt-3 max-w-md text-body text-pretty text-silver">{table.text}</p>
    <h3 className="mt-9 text-label text-silver">요금에 들어 있어요</h3>
    <ul className="mt-3 max-w-md border-t border-white/40 text-body">
      {table.included.map((line) => <li key={line} className="border-b border-white/15 py-3">{line}</li>)}
    </ul>
  </>
)
