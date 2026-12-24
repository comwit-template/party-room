import { fn } from 'storybook/test'
import type { AdminHouseAPI } from '../../../src/services/admin/api/house'
import { data } from './admin-data'

export const adminHouse = {
  find: fn<AdminHouseAPI['find']>(async () => structuredClone(data.house)),
  save: fn<AdminHouseAPI['save']>(async (content) => {
    data.house = structuredClone(content)
  }),
} satisfies AdminHouseAPI
