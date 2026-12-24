import type { Layout } from '@/lib/house'
import { cn } from '@/lib/utils'

/** 그림의 기준 크기. 자리는 모두 이 안에서 계산해 비율로 놓는다. */
const [WIDTH, HEIGHT] = [1400, 540]
/** 위에서 찍은 사진을 오린 것. 너비 1 에 대한 높이 */
const RATIO = { long: 340 / 1400, short: 330 / 800, round: 418 / 400, chair: 265 / 240, setting: 266 / 240 }
type Piece = { shape: keyof typeof RATIO; x: number; y: number; width: number; turn?: number }
/** 한 사람의 자리. 앉으면 의자와 접시, 서서 쓰면 접시만 놓인다. */
type Seat = { x: number; y: number; turn: number; size: number; at: { x: number; y: number }; plate: number }

/**
 * 네모난 식탁 하나와 그 둘레의 자리. 양옆에 번갈아 앉고 양 끝은 마지막에 앉는다.
 * 앉은 사람끼리 고르게 벌어지므로 한 사람이 늘면 옆 사람들이 조금씩 비켜 앉는다.
 */
function tableOf(shape: 'long' | 'short', x: number, width: number, most: number, people: number): { table: Piece; seats: Seat[] } {
  const y = HEIGHT / 2
  const half = (width * RATIO[shape]) / 2
  const ends = most >= 6 ? 2 : 0
  const side = Math.max(1, Math.ceil((most - ends) / 2))
  const tight = width / side
  const size = Math.min(96, tight * 0.74)
  const plate = Math.min(76, tight * 0.62)
  // 의자는 식탁보 밑으로 조금 들어간다.
  const far = half + size * 0.34
  const sitting = Math.min(people, most - ends)
  const seats = Array.from({ length: most - ends }, (_, index): Seat => {
    const top = index % 2
    const count = Math.max(1, top ? Math.floor(sitting / 2) : Math.ceil(sitting / 2))
    const gap = Math.min(width / count, tight * 1.55)
    const at = Math.min(Math.floor(index / 2), count - 1)
    const left = x + gap * (at - (count - 1) / 2)
    return { x: left, y: top ? y - far : y + far, turn: top ? 180 : 0, size, at: { x: left, y: top ? y - half + plate * 0.62 : y + half - plate * 0.62 }, plate }
  })
  const edge = width / 2 + size * 0.34
  // 짧은 식탁은 끝의 촛대와 겹치지 않게 접시를 조금 줄여 바깥에 둔다.
  const tip = shape === 'short' ? plate * 0.84 : plate
  const last: Seat[] = ends
    ? [
        { x: x - edge, y, turn: 90, size, at: { x: x - width / 2 + tip * 0.58, y }, plate: tip },
        { x: x + edge, y, turn: 270, size, at: { x: x + width / 2 - tip * 0.58, y }, plate: tip },
      ]
    : []
  return { table: { shape, x, y, width }, seats: [...seats, ...last] }
}

const AROUND = [[0, 1, 0], [0, -1, 180], [-1, 0, 90], [1, 0, 270]] as const

function planOf(kind: Layout['kind'], most: number, people: number): { tables: Piece[]; seats: Seat[] } {
  if (kind === 'long') {
    const { table, seats } = tableOf('long', WIDTH / 2, 1130, most, people)
    return { tables: [table], seats }
  }
  if (kind === 'split') {
    const [left, right] = [Math.ceil(most / 2), Math.floor(most / 2)].map((count, index) => tableOf('short', index ? 1046 : 354, 520, count, index ? Math.floor(people / 2) : Math.ceil(people / 2)))
    // 두 식탁에 번갈아 앉는다.
    return { tables: [left.table, right.table], seats: left.seats.flatMap((seat, index) => (right.seats[index] ? [seat, right.seats[index]] : [seat])) }
  }
  // 서서 쓰는 둥근 탁자는 하나에 네 사람. 두 줄로 어긋나게 놓는다.
  const count = Math.ceil(most / 4)
  const columns = Math.ceil(count / 2)
  const width = Math.min(208, (WIDTH / columns) * 0.62)
  const plate = width * 0.3
  const tables = Array.from({ length: count }, (_, index): Piece => {
    const row = index % 2
    return { shape: 'round', x: ((Math.floor(index / 2) + 0.5 + (row ? 0.22 : -0.22)) / columns) * WIDTH, y: HEIGHT * (row ? 0.74 : 0.26), width }
  })
  const seats = AROUND.flatMap(([dx, dy, turn]) =>
    tables.map(({ x, y }): Seat => ({ x, y, turn, size: 0, at: { x: x + dx * width * 0.33, y: y + dy * width * 0.33 }, plate })),
  )
  return { tables, seats: seats.slice(0, most) }
}

const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(3)}%`
const put = (x: number, y: number, width: number, turn = 0): React.CSSProperties =>
  ({ left: percent(x, WIDTH), top: percent(y, HEIGHT), width: percent(width, WIDTH), '--turn': `${turn}deg` }) as React.CSSProperties

/** 위에서 본 식탁. 인원만큼 의자와 접시가 놓이고, 줄이면 빠진다. 휴대폰에서는 식탁이 세로로 선다. */
export function SeatPlan({ layout, people, className }: { layout: Pick<Layout, 'name' | 'kind' | 'maxPeople'>; people: number; className?: string }) {
  const { tables, seats } = planOf(layout.kind, layout.maxPeople, people)
  const piece = (shape: keyof typeof RATIO, extra?: string) => ({
    src: `/plan/${shape}.webp`, width: 400, height: Math.round(400 * RATIO[shape]), className: cn('seat-piece', extra),
  })
  return (
    <div role="img" aria-label={`${layout.name}, ${people}명 자리`} className={cn('seat-box relative', className)}>
      <div key={layout.kind} className="seat-plan">
        {seats.map(({ x, y, turn, size }, index) =>
          size ? <img alt="" key={index} {...piece('chair', 'drop-shadow-[0_6px_10px_rgb(0_0_0/0.45)]')} data-on={index < people} style={put(x, y, size, turn)} /> : null,
        )}
        {tables.map(({ shape, x, y, width }) => <img alt="" key={x} {...piece(shape, 'drop-shadow-[0_14px_26px_rgb(0_0_0/0.5)]')} style={put(x, y, width)} />)}
        {seats.map(({ turn, at, plate }, index) => <img alt="" key={index} {...piece('setting')} data-on={index < people} style={put(at.x, at.y, plate, turn)} />)}
      </div>
    </div>
  )
}
