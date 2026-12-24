'use server'

import { createAction } from '@/lib/utils'
import { bookableRange, houseAction, publicSheets, readHouse, readSheets } from '@/server/house'
import { resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const _calendar: BookingAPI['calendar'] = () =>
  houseAction(async () => {
    const [house, spaces] = await Promise.all([readHouse(), resourceRepository.findAll({ active: true })])
    const { now, until } = bookableRange(house)
    const sheets = await readSheets(house, spaces.map(({ id }) => id), now.day, until)
    return { now, spaces: Object.fromEntries([...sheets].map(([id, list]) => [id, publicSheets(list)])) }
  })

export const calendar = createAction(_calendar)
