import type { QuestionInput, House } from '@/lib/house'

/** 새로 더한 질문은 id 가 null 이다. */
export type EditedQuestion = QuestionInput & { id: string | null }
export type HouseContent = { house: House; questions: EditedQuestion[] }

export interface AdminHouseAPI {
  find: () => Promise<HouseContent>
  save: (content: HouseContent) => Promise<void>
}
