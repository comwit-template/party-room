'use client'

import { Skeleton } from '@/lib/components/ui/skeleton'
import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminHouse } from '@/services/admin/state/house'
import { HouseForm } from './house-form'

export default function AdminHouse() {
  const house = useAdminHouse((state) => ({ content: state.content.load(), busy: state.busy, actions: state.actions }))
  const { data, isError, error } = house.content
  return (
    <AdminPage width="4xl">
      <AdminPageHeader title="파티룸 정보" />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data ? <HouseForm key={JSON.stringify(data.questions.map(({ id }) => id))} initial={data} busy={house.busy} onSave={house.actions.save} /> : isError ? null : <Skeleton className="h-96 w-full rounded-card" />}
    </AdminPage>
  )
}
