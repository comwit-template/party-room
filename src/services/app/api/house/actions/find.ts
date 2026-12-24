'use server'

import { createAction } from '@/lib/utils'
import { questionRepository, resourceRepository } from '@/server/repository'
import { presentSpace, readHouse, houseAction } from '@/server/house'
import type { HouseAPI } from '../types'

const _find: HouseAPI['find'] = () =>
  houseAction(async () => {
    const [house, rows, questions] = await Promise.all([
      readHouse(),
      resourceRepository.findAll({ active: true }),
      questionRepository.findAll(),
    ])
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return { house, spaces: rows.map((row) => presentSpace(row, rates.get(row.id)!)), questions }
  })

export const find = createAction(_find)
