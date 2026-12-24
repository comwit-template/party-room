'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { House } from '@/lib/house'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

const link = cn('flex min-h-11 items-center text-label underline-offset-8 hover:underline', focusRing)
/** 사진이나 남색 바탕으로 시작해 머리글이 그 위에 얹히는 화면 */
const DARK = ['/', '/space', '/table', '/price']

/** 첫 화면에서는 이름이 식탁 위의 이름표에 있어 머리글에 다시 쓰지 않는다. */
export function Header({ house }: { house: House }) {
  const pathname = usePathname()
  const home = pathname === '/'
  const dark = DARK.includes(pathname)
  const current = (href: string) => ({ 'aria-current': pathname === href ? ('page' as const) : undefined, className: cn(link, pathname === href && 'underline decoration-1') })
  return (
    <header className={cn('z-sticky', home ? 'absolute inset-x-0 top-0 text-white' : dark ? 'bg-night text-white' : 'bg-background')}>
      <div className={cn(container, 'grid h-15 grid-cols-[1fr_auto] items-center gap-6 md:h-20 md:grid-cols-[1fr_auto_1fr]')}>
        <nav aria-label="주요 메뉴" className="max-md:hidden">
          <ul className="flex gap-6 lg:gap-9">
            {menu.map(({ href, label }) => <li key={href} className="whitespace-nowrap"><Link href={href} {...current(href)}>{label}</Link></li>)}
          </ul>
        </nav>
        {home ? <span /> : (
          <Link href="/" aria-label={`${house.name} ${house.koreanName} 첫 화면`} className={cn('numeral flex min-h-11 items-center justify-self-start text-[1.625rem] leading-none whitespace-nowrap md:text-[1.875rem]', focusRing)}>{house.name}</Link>
        )}
        <div className="flex items-center justify-end gap-7 whitespace-nowrap">
          <Link href="/booking" {...current('/booking')}>예약 확인</Link>
          <Link href="/reserve" className={cn(link, 'hidden md:flex', pathname === '/reserve' && 'underline decoration-1')}>예약하기</Link>
        </div>
      </div>
    </header>
  )
}
