'use client'

export * from './types'

import { create } from '@comwit/state'
import { saveActions } from './actions/save'
import { house } from './model'
import type { AdminHouseActions, AdminHouseState } from './types'

export const useAdminHouse = create<AdminHouseState, AdminHouseActions>(house, { actions: [saveActions] })
