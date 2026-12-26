'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { CheckIcon, CopyIcon, ExternalLinkIcon, PhoneIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { toast } from '@/lib/components/ui/toast'
import { sampleSite } from '@/lib/site-mode'
import type { House } from '@/lib/house'
import { cn } from '@/lib/utils'
import { container, display, heading, Photo, Rows, RuleRows, sectionTitle } from '@/services/app/_components'
import { useHouse } from '@/services/app/state/house'

/** 소리, 불, 뒷정리의 기준을 맨 위에 두고 쓰는 방법, 안전, 취소, 오시는 길을 잇는다. */
export default function GuidePage() {
  const house = useHouse((state) => ({ view: state.view.suspend() }))
  if (!house.view.data) return null
  const { house: info } = house.view.data
  const { rules, safety, guides, refunds } = info
  return (
    <div>
      <div className={cn(container, 'pt-6 md:pt-10')}>
        <h1><span className={cn(display, 'block')}>Before Seven</span><span className="mt-4 block text-body text-soft-foreground md:mt-6 md:text-title-md">이용 안내</span></h1>
        <div className="mt-14 grid gap-16 md:mt-24 md:gap-28">
          <Part title="예약하기 전에"><RuleRows rules={rules} /></Part>
          {guides.length ? <Part title="당일 이용 안내"><Rows rows={guides} /></Part> : null}
          {safety.length ? <Part title="안전"><Rows rows={safety} /></Part> : null}
          {refunds.length ? <Part title="취소 시 환불 기준"><Rows rows={refunds.map(({ when, back }) => ({ title: when, text: back }))} /></Part> : null}
        </div>
      </div>
      <Location house={info} />
    </div>
  )
}

const Part = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="grid gap-5 lg:grid-cols-12">
    <h2 className={cn(sectionTitle, 'lg:col-span-5')}>{title}</h2>
    <div className="lg:col-span-7">{children}</div>
  </section>
)

function Location({ house }: { house: House }) {
  const { location, contact, koreanName } = house
  const box = useRef<HTMLElement>(null)
  // 내용이 늦게 붙으면 브라우저가 #location 을 찾지 못하고 맨 위에 머문다. 화면이 놓인 다음에 한 번 옮긴다.
  useEffect(() => {
    if (window.location.hash !== '#location') return
    const timer = setTimeout(() => box.current?.scrollIntoView({ behavior: 'instant' }), 120)
    return () => clearTimeout(timer)
  }, [])
  return (
    <section ref={box} id="location" className="mt-24 scroll-mt-0 bg-night text-white md:mt-40">
      <div className="mx-auto grid max-w-[1800px] lg:grid-cols-2">
        <Photo image={location.image} alt={`${koreanName}로 들어오는 문`} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[3/2] size-full bg-night-soft lg:aspect-auto lg:min-h-[46rem]" />
        <div className="px-5 py-14 sm:px-10 md:py-20 lg:self-center lg:px-16">
          <h2 className={heading}>The Door<span className="sr-only"> 오시는 길</span></h2>
          <p className="mt-6 text-title-md text-pretty">{location.address}</p>
          <p className="mt-6 flex flex-wrap gap-2">
            <CopyButton text={location.address} />
            {location.mapUrl ? <Button asChild variant="plain" size="none" className={ghost}><Link href={location.mapUrl} prefetch={false} target="_blank" rel="noreferrer"><ExternalLinkIcon className="size-4" /> 지도에서 열기</Link></Button> : null}
            {sampleSite ? null : <Button asChild variant="plain" size="none" className={ghost}><a href={`tel:${contact.phone}`}><PhoneIcon className="size-4" /> {contact.phone}</a></Button>}
          </p>
          <dl className="mt-10 border-t border-white/40">
            {location.guides.map(({ title, text }) => (
              <div key={title} className="grid gap-x-6 gap-y-1 border-b border-white/15 py-4 sm:grid-cols-[6rem_1fr]">
                <dt className="text-body font-medium">{title}</dt>
                <dd className="text-body text-pretty text-silver">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

const ghost = 'flex h-12 items-center gap-2 rounded-control border border-white/35 px-5 text-body tabular-nums hover:bg-white/10'

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      variant="plain"
      size="none"
      className={ghost}
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => toast.error('주소를 복사할 수 없습니다. 주소를 길게 눌러 주세요.'),
        )
      }
    >
      {copied ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
      {copied ? '복사 완료' : '주소 복사'}
    </Button>
  )
}
