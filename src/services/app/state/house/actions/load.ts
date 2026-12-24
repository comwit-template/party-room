import { action } from '@comwit/state'
import { house } from '../model'
import type { HouseActions } from '../types'

export const loadActions = action<HouseActions>(({ state }) => {
  class LoadActions {
    private model = state(house)
    async refresh() {
      await this.model.view.refetch()
    }
  }
  return new LoadActions()
})
