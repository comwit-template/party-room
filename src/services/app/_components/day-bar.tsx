import { clock, type Minute, type Span } from '@/lib/booking'
import { cn } from '@/lib/utils'

/** 여는 시간부터 닫는 시간까지의 띠. 고른 시간은 남색, 찬 시간은 빗금이다. */
export function DayBar({ from, to, picked, busy = [], className }: { from: Minute; to: Minute; picked: Span | null; busy?: Span[]; className?: string }) {
  const at = (minute: Minute) => ((Math.min(to, Math.max(from, minute)) - from) / (to - from)) * 100
  const band = ([a, b]: Span) => ({ left: `${at(a)}%`, width: `${at(b) - at(a)}%` })
  const marks = [from, ...(picked ?? []), to].filter((minute, index, all) => all.indexOf(minute) === index)
  return (
    <div aria-hidden="true" className={cn('relative pb-7', className)}>
      <div className="relative h-8 overflow-hidden rounded-control bg-accent">
        {busy.map((span) => <span key={span[0]} style={band(span)} className="hatch absolute inset-y-0 opacity-50" />)}
        {picked ? <span style={band(picked)} className="absolute inset-y-0 bg-primary transition-[left,width] duration-300" /> : null}
      </div>
      {marks.map((minute) => (
        <span key={minute} style={{ left: `${at(minute)}%` }} className={cn('absolute bottom-0 text-caption tabular-nums', minute === from ? '' : minute === to ? '-translate-x-full' : '-translate-x-1/2', picked?.includes(minute) ? 'font-medium' : 'text-muted-foreground', !picked?.includes(minute) && picked?.some((edge) => Math.abs(at(edge) - at(minute)) < 14) && 'hidden')}>{clock(minute)}</span>
      ))}
    </div>
  )
}
