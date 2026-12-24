'use client'

import type { HouseView } from '@/lib/house'
import { useRents } from '@/services/app/_components'
import { useHouse } from '@/services/app/state/house'
import { Hero } from './hero'
import { Late, Parties } from './parties'
import { Room } from './room'
import { Seating } from './seating'
import { Table } from './table'
import { useEvening } from './use-evening'

export default function Home() {
  const house = useHouse((state) => ({ view: state.view.suspend() }))
  return house.view.data?.spaces.length ? <Evening view={house.view.data as HouseView} /> : null
}

/** 식탁에서 시작해 자리를 맞추고, 상차림과 방을 둘러본 뒤 초가 다 탄 식탁으로 끝난다. */
function Evening({ view }: { view: HouseView }) {
  const { calendar } = useRents()
  const evening = useEvening(view, calendar)
  return (
    <>
      <Hero house={view.house} evening={evening} />
      <Seating evening={evening} />
      <Table house={view.house} />
      <Room house={view.house} space={evening.space} />
      <Parties house={view.house} />
      <Late house={view.house} />
    </>
  )
}
