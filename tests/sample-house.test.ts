import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/house'
import { addDays, longestFrom, occupiedSpan } from '@/lib/booking'
import {
  DAY_NOTE, freeSeven, questionSchema, quote, rentDays, rentLengths, rentStarts, houseSchema, sheetOf, spaceSchema, type RentPick,
} from '@/lib/house'
import { sampleBooking, sampleCalendar, sampleHouseApi, sampleData } from '@/lib/sample-house'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

const { house, spaces, questions } = sampleData
/** 우리 파티룸으로 바꾸면 채운 값과 사진이 달라지므로 견본일 때만 본다. */
const sample = house.name === 'After Seven'
/** 한 해 동안 며칠 간격으로 여러 시각에 열어 본다. */
const openings = Array.from({ length: 53 }, (_, index) => new Date(Date.parse('2026-12-24T00:30:00Z') + index * 7.13 * 86_400_000))

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(houseSchema.safeParse(house).error).toBeUndefined()
    for (const { slug, ...space } of spaces) expect(spaceSchema.safeParse(space).error, slug).toBeUndefined()
    for (const { id, ...question } of questions) expect(questionSchema.safeParse(question).error, id).toBeUndefined()
  })
  it('쓰는 사진이 모두 있다', () => {
    expect(sampleFiles().filter((file) => !existsSync(`public${file}`))).toEqual([])
  })
  it.runIf(sample)('사진은 놓이는 자리의 비율에 맞는다', () => {
    const ratio = ({ width, height }: { width: number; height: number }) => width / height
    for (const image of [house.hero.image, house.late]) expect(ratio(image)).toBeCloseTo(16 / 9, 2)
    for (const image of [house.hero.mobileImage, house.table.image, ...house.gear.filter(({ group }) => group === 'table').map(({ image }) => image)]) expect(ratio(image)).toBeCloseTo(4 / 5, 2)
    for (const image of house.gear.filter(({ group }) => group === 'thing').map(({ image }) => image)) expect(ratio(image)).toBe(1)
    for (const image of [house.location.image, ...house.places.map(({ image }) => image), ...spaces.flatMap(({ layouts }) => layouts.map(({ image }) => image))]) expect(ratio(image)).toBeCloseTo(3 / 2, 2)
  })
  it.runIf(sample)('확인 전인 소리·화기 기준과 비상구 위치를 단정하지 않고 제작 안내를 노출하지 않는다', () => {
    expect(house.rules.sound).toContain('시간과 음량 기준을 미리 확인')
    expect(house.rules.fire).toContain('사용 가능한 위치를 확인')
    expect(house.safety).toEqual([{ title: '비상구와 소화기', text: '입실할 때 비상구와 소화기 위치를 확인해 주세요.' }])
    for (const space of spaces) expect(space.specs).toEqual([])
    expect(JSON.stringify(sampleData)).not.toMatch(/적는 자리|견본|여기에 적/)
  })
  it.runIf(sample)('평일 3시간, 두 식탁, 12명은 기본 8명에 4명 요금만 한 번 더한다', async () => {
    const { spaces: [space] } = await sampleHouseApi.find()
    const price = quote(space, house.gear, { day: '2026-12-29', minutes: 180, people: 12, layout: 'split', gear: {} })
    expect(price.lines.map(({ amount }) => amount)).toEqual([210000, 40000])
    expect(price.total).toBe(250000)
  })
  it.runIf(sample)('술을 팔지 않는다', () => {
    expect(JSON.stringify([house.gear, house.scenes, spaces]).match(/술|와인|맥주|칵테일|샴페인|주류/g)).toBeNull()
    expect(house.guides.map(({ text }) => text).join()).toContain('술은 판매하지 않습니다')
  })
  it('다녀간 곳, 건수, 후기를 지어내지 않는다', () => {
    expect(JSON.stringify([house, spaces]).match(/후기|별점|할인|이벤트|무료|최고|최초|유일|1위|보장|\d+건|누적|브랜드가/g)).toBeNull()
  })
  it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    for (const file of ['README.md', 'AGENTS.md'])
      expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
    expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
    const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
    expect(blanks).toBeGreaterThanOrEqual(5)
    expect(blanks).toBeLessThanOrEqual(8)
  })
})

describe('견본 예약 현황', () => {
  it('언제 열어도 두 주 안에 가능한 날과 마감인 날, 쉬는 날이 함께 있다', async () => {
    const { spaces: views } = await sampleHouseApi.find()
    for (const now of openings) {
      const states = rentDays(house, views, sampleCalendar(now)).slice(0, 14).map(({ state }) => state)
      expect(states.filter((state) => state === 'open').length, now.toISOString()).toBeGreaterThan(5)
      expect(states, now.toISOString()).toContain('full')
      if (house.hours.week.some(({ open }) => !open)) expect(states, now.toISOString()).toContain('closed')
      // 일곱 시가 빈 날도, 일곱 시만 찬 날도 한 달 안에 있다.
      if (!sample) continue
      const month = rentDays(house, views, sampleCalendar(now)).slice(1, 31).filter(({ state }) => state === 'open')
      expect(new Set(month.map(({ seven }) => seven)).size, now.toISOString()).toBe(2)
    }
  })
  it('같은 날은 언제 봐도 같은 모습이다', () => {
    const [early, late] = [sampleCalendar(new Date('2026-12-24T00:00:00Z')), sampleCalendar(new Date('2026-12-30T00:00:00Z'))]
    for (const [id, sheets] of Object.entries(late.spaces))
      for (const sheet of sheets.slice(0, 40)) expect(sheet).toEqual(early.spaces[id].find(({ day }) => day === sheet.day))
  })
})

describe('첫 화면과 예약 달력은 같은 날을 같은 말로 보여 준다', () => {
  it('무엇을 고르든 마감과 쉬는 날은 첫 화면과 같고, 가능한 날에는 고를 시각이 반드시 있다', async () => {
    const { spaces: views } = await sampleHouseApi.find()
    const picks: RentPick[] = [{ space: null, minutes: null }, ...views.flatMap((space) => [null, 240, 480].map((minutes) => ({ space, minutes })))]
    for (const now of openings.slice(0, 12)) {
      const calendar = sampleCalendar(now)
      const home = rentDays(house, views, calendar)
      for (const pick of picks) {
        const page = rentDays(house, views, calendar, pick)
        expect(page.map(({ day }) => day)).toEqual(home.map(({ day }) => day))
        page.forEach(({ day, state }, index) => {
          const seen = home[index].state
          if (seen !== 'open' || state !== 'away') expect(DAY_NOTE[state], day).toBe(DAY_NOTE[seen])
          const able = (pick.space ? [pick.space] : views).some((space) => rentStarts(house, space, calendar, day, pick.minutes).length > 0)
          expect(able, `${day} ${state}`).toBe(state === 'open')
        })
      }
    }
  })
  it('두 화면이 모두 rentDays 로만 상태를 정한다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    for (const file of ['page/home/use-evening.ts', 'page/reserve/use-draft.ts']) expect(read(file), file).toMatch(/rentDays\(house, spaces, calendar/)
    for (const file of ['page/home/use-evening.ts', 'page/home/hero.tsx', 'page/reserve/use-draft.ts', '_components/rent-calendar.tsx', 'page/reserve/time-step.tsx'])
      expect(read(file), file).not.toMatch(/dayState|startsOn|'마감'/)
  })
  it('고를 수 있는 이용 시간은 모두 실제로 신청할 수 있는 시간이다', async () => {
    const { spaces: views } = await sampleHouseApi.find()
    const calendar = sampleCalendar(openings[0])
    for (const space of views)
      for (const { day } of rentDays(house, views, calendar).slice(1, 30))
        for (const start of rentStarts(house, space, calendar, day, null)) {
          const sheet = sheetOf(calendar, space, day)!
          const lengths = rentLengths(house, space, sheet, start)
          expect(lengths[0]).toBe(space.minMinutes)
          for (const minutes of lengths) expect(rentStarts(house, space, calendar, day, minutes), `${day} ${start} ${minutes}`).toContain(start)
          expect(lengths.at(-1)! + house.booking.unit > Math.min(space.maxMinutes, longestFrom(sheet, start, house.booking))).toBe(true)
        }
  })
})

it('먼저 권한 시간은 모두 실제로 신청할 수 있고, 달력에 적힌 시각과 같다', async () => {
  const { spaces: views } = await sampleHouseApi.find()
  const calendar = sampleCalendar(openings[0])
  for (const { day, seven, state } of rentDays(house, views, calendar)) {
    const free = freeSeven(house, views[0], calendar, day)
    expect(free !== null, day).toBe(seven)
    if (free) {
      expect(state, day).toBe('open')
      expect(rentLengths(house, views[0], sheetOf(calendar, views[0], day), free[0]), day).toContain(free[1] - free[0])
    }
  }
})

describe('견본 예약', () => {
  const answers = Object.fromEntries(questions.filter(({ required }) => required).map(({ id, options }) => [id, options[0]]))
  it('브라우저 저장이 막혀도 신청, 찾기, 취소가 이어지고 준비와 정리 시간까지 찬다', async () => {
    const { house: info, spaces: views } = await sampleHouseApi.find()
    const space = views[0]
    const calendar = await sampleBooking.calendar()
    const { day } = rentDays(info, views, calendar, { space, minutes: null }).slice(1).find(({ state }) => state === 'open')!
    const [start] = rentStarts(info, space, calendar, day, null)
    const order = { day, minutes: space.minMinutes, people: space.basePeople + 1, layout: space.layouts[0].id, gear: { [info.gear[0].id]: 1 } }
    const { total } = quote(space, info.gear, order)
    const input = { ...order, spaceId: space.id, start, total, name: '김결', phone: '01000000000', memo: '', answers, agreed: true as const }
    const made = await sampleBooking.create(input)
    expect(made).toMatchObject({ spaceName: space.name, status: 'requested', phone: '010-0000-0000', minutes: space.minMinutes, total })
    expect(made.lines).toHaveLength(space.extraPrice ? 3 : 2)
    await expect(sampleBooking.create(input)).rejects.toThrow('방금 찬')
    const sheet = sheetOf(await sampleBooking.calendar(), space, day)!
    const [from, to] = occupiedSpan(start, space.minMinutes, info.booking)
    expect(sheet.busy.some(([a, b]) => a <= from && to <= b)).toBe(true)
    expect(await sampleBooking.find(made.code, '010-0000-0000')).toEqual(made)
    expect(await sampleBooking.cancel(made.code, made.phone)).toMatchObject({ status: 'cancelled' })
    await expect(sampleBooking.create(input)).resolves.toBeTruthy()
  })
  it('최소보다 짧은 시간, 넘치는 인원, 바뀐 총액, 동의하지 않은 신청을 받지 않는다', async () => {
    const [space] = spaces
    const { spaces: views } = await sampleHouseApi.find()
    const calendar = await sampleBooking.calendar()
    const { day } = rentDays(house, views, calendar, { space: views[0], minutes: null }).slice(1).find(({ state }) => state === 'open')!
    const [start] = rentStarts(house, views[0], calendar, day, null)
    const input = { spaceId: space.slug, day, start, minutes: space.minMinutes, people: 1, layout: space.layouts[0].id, gear: {}, total: 1, name: '김결', phone: '01000000000', memo: '', answers, agreed: true as const }
    await expect(sampleBooking.create({ ...input, minutes: 10 })).rejects.toThrow('부터 빌릴 수')
    await expect(sampleBooking.create({ ...input, people: space.maxPeople + 1 })).rejects.toThrow('명까지')
    await expect(sampleBooking.create({ ...input, layout: '없는배치' })).rejects.toThrow('배치를 다시')
    await expect(sampleBooking.create(input)).rejects.toThrow('요금이 바뀌었어요')
    await expect(sampleBooking.create({ ...input, day: addDays(day, 200) })).rejects.toThrow('아직 예약을')
    await expect(sampleBooking.create({ ...input, agreed: false as true })).rejects.toThrow('개인정보')
  })
  it('아무 데도 요청을 보내지 않는다', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    await sampleHouseApi.find()
    await sampleBooking.calendar()
    expect(fetch).not.toHaveBeenCalled()
  })
})
