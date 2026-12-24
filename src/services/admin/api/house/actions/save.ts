'use server'

import { dayLabel, kstToday, openSpans } from '@/lib/booking'
import { houseSchema, questionsSchema } from '@/lib/house'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, houseAction, readHouse } from '@/server/house'
import { bookingRepository, questionRepository, siteRepository } from '@/server/repository'
import type { AdminHouseAPI } from '../types'

const _save: AdminHouseAPI['save'] = (content) =>
  houseAction(async () => {
    await requireAdmin()
    const [house, questions] = [houseSchema.parse(content.house), questionsSchema.parse(content.questions)]
    assertUploaded(house)
    // 예약이 남은 날을 모르고 쉬는 날로 바꾸지 않게 한다.
    const [before, upcoming] = await Promise.all([readHouse(), bookingRepository.upcomingDays(kstToday())])
    const lost = upcoming.find((day) => openSpans(before.hours, day).length && !openSpans(house.hours, day).length)
    if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    await siteRepository.save(house)
    await questionRepository.saveAll(questions)
  })

export const save = createAction(_save)
