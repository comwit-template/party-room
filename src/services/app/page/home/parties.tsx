'use client'

import Link from 'next/link'
import type { House } from '@/lib/house'
import { cn } from '@/lib/utils'
import { candleButton, container, heading, Photo, RuleRows, sectionTitle } from '@/services/app/_components'

/** 멀리서 본 모임. 사람보다 방이 크다. 휴대폰에서는 옆으로 넘긴다. */
export function Parties({ house }: { house: House }) {
  if (!house.scenes.length) return null
  return (
    <section aria-label="이런 저녁에 빌려요" className="mt-24 bg-night py-20 text-white md:mt-40 md:py-32">
      <ul className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 sm:scroll-px-10 sm:px-10 lg:mx-auto lg:grid lg:max-w-[1520px] lg:grid-cols-12 lg:gap-x-10 lg:gap-y-24 lg:overflow-visible">
        {house.scenes.map(({ name, text, image }, index) => (
          <li key={name} className={cn('w-[84vw] shrink-0 snap-start sm:w-[60vw] lg:w-auto', ['lg:col-span-8', 'lg:col-span-5 lg:col-start-1', 'lg:col-span-7 lg:-mt-24'][index % 3])}>
            <Photo image={image} alt="" sizes="(min-width: 1024px) 60vw, 84vw" className="aspect-[3/2] w-full bg-night-soft" />
            <p className="mt-4 text-body text-pretty"><span className="mr-3 font-medium">{name}</span><span className="text-silver">{text}</span></p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** 예약하기 전에 보는 기준과, 모두 돌아간 뒤의 식탁 */
export function Late({ house }: { house: House }) {
  const { late, hero, rules } = house
  return (
    <>
      <section className={cn(container, 'grid gap-6 py-24 lg:grid-cols-12 lg:py-36')}>
        <h2 className={cn(sectionTitle, 'lg:col-span-5')}>예약하기 전에</h2>
        <RuleRows rules={rules} className="lg:col-span-7" />
      </section>
      <section className="relative bg-night text-white">
        <img src={late.url} width={late.width} height={late.height} alt="초가 다 타 가는 식탁" loading="lazy" className="block h-[36rem] w-full object-cover object-bottom lg:h-auto lg:max-h-[56rem]" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-b from-transparent to-night" />
        <div className="absolute inset-x-0 top-[13%] flex flex-col items-center px-6 text-center">
          <h2 className={heading}>Until Midnight</h2>
          {hero.text ? <p className="mt-5 text-body text-silver md:text-title-md">{hero.text}</p> : null}
          <Link href="/reserve" className={cn(candleButton, 'mt-8')}>날짜 고르기</Link>
        </div>
      </section>
    </>
  )
}
