'use client'

import { clock, lengthLabel } from '@/lib/booking'
import Link from 'next/link'
import { layoutPeople, openRange, won, workDays, type House, type Space } from '@/lib/house'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { container, display, heading, Photo, Rows, sectionTitle } from '@/services/app/_components'
import { useHouse } from '@/services/app/state/house'

export default function SpacePage() {
  const house = useHouse((state) => ({ view: state.view.suspend() }))
  if (!house.view.data) return null
  const { house: info, spaces } = house.view.data
  return (
    <div className="pb-24 md:pb-40">
      {spaces.map((space, index) => <SpaceSection key={space.id} house={info} space={space} first={index === 0} />)}
      {info.places.length ? (
        <section className={cn(container, 'pt-24 md:pt-40')}>
          <h2 className="sr-only">부엌과 휴식 공간</h2>
          <ul className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            {info.places.map(({ name, text, image }, index) => (
              <li key={name} className={index % 2 ? 'lg:col-span-5 lg:pt-48' : 'lg:col-span-7'}>
                <Photo image={image} alt={name} sizes="(min-width: 1024px) 58vw, 100vw" className="aspect-[3/2] w-full" />
                <p className="mt-4 text-title-md font-medium">{name}</p>
                <p className="mt-1 text-body text-pretty text-soft-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {info.safety.length ? (
        <section className={cn(container, 'grid gap-6 pt-24 lg:grid-cols-12 lg:pt-40')}>
          <h2 className={cn(sectionTitle, 'lg:col-span-5')}>입실 시 확인 사항</h2>
          <Rows rows={info.safety} className="lg:col-span-7" />
        </section>
      ) : null}
    </div>
  )
}

function SpaceSection({ house, space, first }: { house: House; space: Space; first: boolean }) {
  const range = openRange(house)
  const Title = first ? 'h1' : 'h2'
  const rows = [
    ['시간당 대관료', `평일 ${won(space.price)}, 주말 ${won(space.weekendPrice)}`],
    ['최소 이용 시간', lengthLabel(space.minMinutes)],
    ['이용 인원', `기본 ${space.basePeople}명 · 최대 ${space.maxPeople}명`],
    ...(space.extraPrice > 0 && space.basePeople < space.maxPeople ? [['인원 추가 요금', `1인당 ${won(space.extraPrice)} (예약당 1회)`]] : []),
    ['운영 시간', `${workDays(house, space.week)}, ${clock(range.from)} – ${clock(range.to)}`],
    ...space.specs.map(({ name, value }) => [name, value]),
    ...(space.included.length ? [['기본 제공', space.included.join(', ')]] : []),
  ]
  return (
    <section id={space.slug} aria-label={space.name}>
      <div className={cn('bg-night text-white', first ? '' : 'mt-24 md:mt-40')}>
        <div className={cn(container, 'flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pt-6 pb-8 md:pt-10 md:pb-12')}>
          <Title>{first ? <span className={cn(display, 'block')}>The Room</span> : null}<span className={cn(first ? 'mt-4 block text-body text-silver md:mt-6 md:text-title-md' : heading)}>{space.name}</span></Title>
        </div>
        <Photo image={space.image} alt={`${space.name}, ${space.line}`} eager={first} sizes="100vw" className="aspect-[3/2] w-full bg-night-soft lg:aspect-[2/1] lg:object-[50%_60%]" />
      </div>
      <div className={cn(container, 'grid gap-10 pt-10 md:pt-16 lg:grid-cols-12')}>
        <div className="lg:col-span-6">
          <p className={sectionTitle}>{space.line}</p>
          <p className="mt-4 max-w-lg text-body text-pretty text-soft-foreground">{space.text}</p>
          <Button asChild className="mt-7 h-13 px-8 text-body font-medium"><Link href={`/reserve?space=${space.slug}`}>날짜 고르기</Link></Button>
        </div>
        <dl className="self-start border-t border-foreground lg:col-span-6">
          {rows.map(([name, value]) => (
            <div key={name} className="flex justify-between gap-6 border-b border-border py-3.5 text-body">
              <dt className="shrink-0 text-muted-foreground">{name}</dt>
              <dd className="text-right text-pretty tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={cn(container, 'pt-24 md:pt-40')}>
        <h2 className={heading}>Three Ways<span className="sr-only"> 좌석 배치</span></h2>
        <ul className="mt-8 grid gap-10 md:mt-12 md:grid-cols-3 md:gap-6">
          {space.layouts.map((layout) => (
            <li key={layout.id}>
              <Photo image={layout.image} alt={layout.name} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[3/2] w-full" />
              <p className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 text-title-md font-medium">{layout.name}<span className="text-label font-normal text-muted-foreground">{layoutPeople(space, layout)}명까지{layout.price ? ` · ${won(layout.price)} 추가` : ''}</span></p>
              <p className="mt-1.5 text-body text-pretty text-soft-foreground">{layout.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
