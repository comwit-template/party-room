'use server'

import { daysBetween, isDay, kstNow } from '@/lib/booking'
import { openRange } from '@/lib/house'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { houseAction, readHouse, readSheets } from '@/server/house'
import { resourceRepository } from '@/server/repository'
import type { AdminCalendarAPI, AdminSheet } from '../types'

const _find: AdminCalendarAPI['find'] = (from, to) =>
  houseAction(async () => {
    await requireAdmin()
    if (!isDay(from) || !isDay(to) || daysBetween(from, to) < 1 || daysBetween(from, to) > 45)
      throw new ActionError('날짜를 다시 골라 주세요.')
    const [house, spaces] = await Promise.all([readHouse(), resourceRepository.findAll()])
    const sheets = await readSheets(house, spaces.map(({ id }) => id), from, to)
    return {
      now: kstNow(),
      ...openRange(house),
      spaces: spaces.map(({ id, name, active }) => ({ id, name, active, days: sheets.get(id)! as AdminSheet[] })),
    }
  })

export const find = createAction(_find)
