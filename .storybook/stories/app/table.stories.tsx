import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import TablePage from '../../../src/services/app/page/table'

const meta = {
  id: 'app-table',
  title: '사용자/상차림',
  component: TablePage,
  parameters: { nextjs: { navigation: { pathname: '/table' } } },
} satisfies Meta<typeof TablePage>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
