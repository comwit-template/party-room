'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '홈' },
  { href: '/space', label: '공간' },
  { href: '/table', label: '상차림' },
  { href: '/price', label: '자리·요금' },
  { href: '/reserve', label: '예약' },
]

/** 휴대폰의 아래 막대. 그림 없이 글자만 두고 예약만 초의 색으로 켠다. 예약하는 화면은 아래에 그 화면의 단추를 둔다. */
export function TabBar() {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  return (
    <>
      <div aria-hidden="true" className="h-[calc(3.75rem+env(safe-area-inset-bottom))] bg-night md:hidden" />
      <nav aria-label="바로가기" className="fixed inset-x-0 bottom-0 z-appbar border-t border-white/12 bg-night pb-[env(safe-area-inset-bottom)] text-white md:hidden">
        <ul className="grid h-15 grid-cols-[1fr_1fr_1.1fr_1.35fr_1.15fr] items-stretch">
          {tabs.map(({ href, label }) => {
            const current = pathname === href
            return (
              <li key={href} className="grid">
                <Link href={href} aria-current={current ? 'page' : undefined} className={cn('flex items-center justify-center text-label whitespace-nowrap', focusRing, 'focus-visible:ring-inset', href === '/reserve' ? 'bg-candle font-medium text-night' : current ? 'font-semibold' : 'text-silver')}>
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
