import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminHouse from '../../../src/services/admin/page/house'

const meta = {
  id: 'admin-house',
  title: '어드민/파티룸 정보',
  component: AdminHouse,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.house } } },
} satisfies Meta<typeof AdminHouse>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
