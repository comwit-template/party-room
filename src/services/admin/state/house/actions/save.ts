import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { adminHouse, type HouseContent } from '@/services/admin/api/house'
import { toastError } from '../../reason'
import { house } from '../model'
import type { AdminHouseActions } from '../types'

export const saveActions = action<AdminHouseActions>(({ state }) => {
  class SaveActions {
    private model = state(house)

    async save(content: HouseContent) {
      if (this.model.busy) return
      this.model.busy = true
      try {
        await adminHouse.save(content)
        await this.model.content.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
      } catch (error) {
        toastError(error)
      } finally {
        this.model.busy = false
      }
    }
  }
  return new SaveActions()
})
