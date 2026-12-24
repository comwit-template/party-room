'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { questionRepository } from '@/server/repository'
import { readHouse, houseAction } from '@/server/house'
import type { AdminHouseAPI } from '../types'

const _find: AdminHouseAPI['find'] = () =>
  houseAction(async () => {
    await requireAdmin()
    const [house, questions] = await Promise.all([readHouse(), questionRepository.findAll()])
    return { house, questions }
  })

export const find = createAction(_find)
