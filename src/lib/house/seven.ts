import type { DaySheet, Span } from '@/lib/booking'
import type { House, SpaceInput } from './types'

/** 먼저 권하는 길이. 공간의 최소·최대 이용 시간을 벗어나면 그 안으로 맞춘다. */
const SEVEN = 180
export const sevenLength = ({ minMinutes, maxMinutes }: Pick<SpaceInput, 'minMinutes' | 'maxMinutes'>): number =>
  Math.min(maxMinutes, Math.max(minMinutes, SEVEN))

/**
 * 먼저 권하는 시간. 견본은 저녁 일곱 시부터 세 시간이고 시작 시각은 `booking.first` 로 정한다.
 * 시작 간격(`booking.step`)에 맞지 않아도 이 시각만은 받는다. 화면, 견본, 서버가 모두 이 함수로 정한다.
 * 문 여는 시간에 다 들어가지 않으면 권하지 않는다.
 */
export function sevenSpan({ booking }: Pick<House, 'booking'>, space: Pick<SpaceInput, 'minMinutes' | 'maxMinutes'>, { windows }: Pick<DaySheet, 'windows'>): Span | null {
  const span: Span = [booking.first, booking.first + sevenLength(space)]
  return windows.some(([from, to]) => from <= span[0] && span[1] <= to) ? span : null
}
