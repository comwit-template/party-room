'use client'

export * from './types'

import { create } from '@comwit/state'
import { loadActions } from './actions/load'
import { house } from './model'
import type { HouseActions, HouseState } from './types'

export const useHouse = create<HouseState, HouseActions>(house, { actions: [loadActions] })
