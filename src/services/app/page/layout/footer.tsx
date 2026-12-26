'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { House } from '@/lib/house'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

/** 불을 끈 방의 남색으로 끝난다. */
export function Footer({ house }: { house: House }) {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  const { contact, location } = house
  const facts = [contact.owner && `대표 ${contact.owner}`, contact.businessNumber && `사업자등록번호 ${contact.businessNumber}`].filter(Boolean)
  return (
    <footer className="mt-auto bg-night text-white">
      <div className={cn(container, 'grid gap-10 pt-16 pb-10 md:pt-24 md:pb-14 lg:grid-cols-[1fr_auto] lg:items-end')}>
        <div>
          <p className="numeral text-[2.75rem] leading-none whitespace-nowrap md:text-[4rem]">{house.name}</p>
          <address className="mt-7 space-y-1.5 text-label text-silver not-italic">
            <p>{house.koreanName} · {location.address}</p>
            <p className="flex flex-wrap gap-x-4">
              {sampleSite ? null : <a href={`tel:${contact.phone}`} className="tabular-nums underline-offset-4 hover:underline">{contact.phone}</a>}
              {contact.email ? <span>{contact.email}</span> : null}
            </p>
            {facts.length ? <p>{facts.join(' · ')}</p> : null}
          </address>
        </div>
        <nav aria-label="아래 메뉴">
          <ul className="grid grid-cols-3 gap-x-7 text-label sm:flex">
            {[...menu, { href: '/guide#location', label: '오시는 길' }, { href: '/booking', label: '예약 확인' }].map(({ href, label }) => (
              <li key={href}><Link href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline md:min-h-6">{label}</Link></li>
            ))}
          </ul>
        </nav>
        {sampleSite ? <p className="text-caption text-silver/80 lg:col-span-2">예약 체험용입니다. 실제 예약이나 결제는 진행하지 않습니다.</p> : null}
      </div>
    </footer>
  )
}
