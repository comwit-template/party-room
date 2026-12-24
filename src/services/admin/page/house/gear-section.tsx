'use client'

import { GEAR_GROUP, PER, type Gear, type House } from '@/lib/house'
import { AdminSection, ImageField, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'

const newId = () => crypto.randomUUID().slice(0, 8)

/** 더할 수 있는 상차림과 물건. 상차림 화면과 예약의 총액이 모두 이 목록을 쓴다. */
export function GearSection({ house, onChange }: { house: House; onChange(gear: Gear[]): void }) {
  return (
    <AdminSection title="더할 수 있는 것" description="개수는 한 예약에 담을 수 있는 만큼 적어 주세요. 술은 넣지 마세요. 이 사이트에서는 술을 팔지 않아요.">
      <RowsEditor rows={house.gear} noun="더할 것" blank={(): Gear => ({ id: newId(), group: 'thing', name: '', text: '', price: 0, per: 'use', count: 1, image: house.gear[0]?.image ?? house.location.image })} onChange={onChange}>
        {(row, change) => (
          <>
            <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
            <TextInput label="설명" value={row.text} onChange={(text) => change({ text })} />
            <PickChips label="갈래" options={Object.values(GEAR_GROUP)} value={GEAR_GROUP[row.group]} onChange={(label) => change({ group: label === GEAR_GROUP.table ? 'table' : 'thing' })} />
            <NumberInput label="요금" unit="원" value={row.price} onChange={(price) => change({ price })} />
            <NumberInput label="담을 수 있는 개수" unit="개" value={row.count} onChange={(count) => change({ count })} />
            <PickChips label="요금 세는 방법" options={Object.values(PER)} value={PER[row.per]} onChange={(label) => change({ per: label === PER.hour ? 'hour' : 'use' })} />
            <ImageField label={row.group === 'table' ? '사진 (세로 4:5)' : '사진 (정사각형)'} image={row.image} onChange={(image) => image && change({ image })} />
          </>
        )}
      </RowsEditor>
    </AdminSection>
  )
}
