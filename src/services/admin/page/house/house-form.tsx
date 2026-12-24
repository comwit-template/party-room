'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { houseSchema, questionsSchema, type House } from '@/lib/house'
import { AdminSection, ImageField, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'
import type { HouseContent, EditedQuestion } from '@/services/admin/state/house'
import { GearSection } from './gear-section'
import { BookingSection, HoursSection } from './hours-section'

/** 어느 묶음이 잘못됐는지 사람이 읽는 이름으로 알려 준다. */
const PLACES: Record<string, string> = {
  name: '첫 화면', koreanName: '첫 화면', hero: '첫 화면', late: '첫 화면', table: '기본 상차림', gear: '더할 수 있는 것', scenes: '방에서 보내는 저녁', places: '함께 쓰는 곳',
  rules: '예약하기 전에', safety: '안전',
  priceNote: '요금과 취소', refunds: '요금과 취소', hours: '여는 시간과 쉬는 날', booking: '예약 받기', guides: '쓰시는 날', location: '오시는 길', contact: '연락처',
}
const KINDS = { choice: '고르기', text: '적기' } as const
const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)

export function HouseForm({ initial, busy, onSave }: { initial: HouseContent; busy: boolean; onSave(content: HouseContent): Promise<void> }) {
  const [house, setHouse] = useState(initial.house)
  const [questions, setQuestions] = useState<EditedQuestion[]>(initial.questions)
  const [error, setError] = useState<string | null>(null)
  const put = (change: Partial<House>) => {
    setError(null)
    setHouse((now) => ({ ...now, ...change }))
  }
  /** 묶음 하나의 일부만 바꾼다. */
  const set = <K extends 'hero' | 'table' | 'rules' | 'hours' | 'booking' | 'location' | 'contact'>(key: K, change: Partial<House[K]>) => {
    setError(null)
    setHouse((now) => ({ ...now, [key]: { ...now[key], ...change } }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const parsed = houseSchema.safeParse({ ...house, table: { ...house.table, included: filled(house.table.included) } })
    if (!parsed.success) {
      const [issue] = parsed.error.issues
      return setError(`${PLACES[String(issue.path[0])] ?? ''}: ${issue.message}`)
    }
    const asked = questionsSchema.safeParse(questions.map((question) => ({ ...question, options: question.kind === 'choice' ? filled(question.options) : [] })))
    if (!asked.success) return setError(`예약할 때 묻는 것: ${asked.error.issues[0].message}`)
    setError(null)
    await onSave({ house: parsed.data, questions: asked.data })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <AdminSection title="첫 화면">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="영어 이름" value={house.name} helperText="식탁 위 이름표와 로고에 써요." onChange={(name) => put({ name })} />
          <TextInput label="한글 이름" value={house.koreanName} onChange={(koreanName) => put({ koreanName })} />
          <TextInput label="첫 화면 글" value={house.hero.title} onChange={(title) => set('hero', { title })} />
          <TextInput label="맨 아래 글" value={house.hero.text} helperText="홈 마지막 사진 위에 놓여요." onChange={(text) => set('hero', { text })} />
          <ImageField label="넓은 화면 사진 (가로 16:9)" image={house.hero.image} onChange={(image) => image && set('hero', { image })} />
          <ImageField label="휴대폰 사진 (세로 4:5)" image={house.hero.mobileImage} onChange={(mobileImage) => mobileImage && set('hero', { mobileImage })} />
          <Label className="flex min-h-11 items-center gap-2.5 text-label sm:col-span-2"><Checkbox checked={house.hero.card} onCheckedChange={(card) => set('hero', { card: card === true })} /> 사진 가운데의 빈 이름표에 이름을 써요</Label>
          <p className="text-body-sm text-muted-foreground sm:col-span-2">이름표가 없는 사진으로 바꾸면 꺼 주세요. 이름이 벽 가운데에 크게 놓여요.</p>
          <ImageField label="맨 아래 사진 (가로 16:9)" image={house.late} onChange={(late) => late && put({ late })} />
        </div>
      </AdminSection>
      <AdminSection title="기본 상차림" description="요금에 들어 있는 상차림이에요. 홈과 상차림 화면에 나와요.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="제목" value={house.table.title} onChange={(title) => set('table', { title })} />
          <ImageField label="사진 (세로 4:5)" image={house.table.image} onChange={(image) => image && set('table', { image })} />
        </div>
        <TextInput label="글" multiline value={house.table.text} onChange={(text) => set('table', { text })} />
        <TextInput label="들어 있는 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={house.table.included.join('\n')} onChange={(value) => set('table', { included: value.split('\n') })} />
      </AdminSection>
      <AdminSection title="예약하기 전에" description="예약하는 손님이 보는 기준이에요. 정한 대로 적어 주세요.">
        <TextInput label="소리" multiline value={house.rules.sound} helperText="스피커를 끄거나 줄이는 시각을 적어 주세요." onChange={(sound) => set('rules', { sound })} />
        <TextInput label="초와 불" multiline value={house.rules.fire} helperText="쓸 수 있는 불과 쓸 수 없는 불을 적어 주세요." onChange={(fire) => set('rules', { fire })} />
        <TextInput label="뒷정리" multiline value={house.rules.clean} helperText="손님이 치울 것과 운영하는 분이 치울 것을 적어 주세요." onChange={(clean) => set('rules', { clean })} />
      </AdminSection>
      <AdminSection title="안전" description="정원, 비상구, 소화기처럼 직접 확인한 것만 적어 주세요."><Guides rows={house.safety} noun="안내" onChange={(safety) => put({ safety })} /></AdminSection>

      <HoursSection hours={house.hours} onChange={(change) => set('hours', change)} />
      <BookingSection booking={house.booking} onChange={(change) => set('booking', change)} />
      <GearSection house={house} onChange={(gear) => put({ gear })} />

      <AdminSection title="요금과 취소" description="시간당 요금은 공간과 요금에서 정해요.">
        <TextInput label="요금 안내" value={house.priceNote} placeholder="부가세를 넣은 값이에요." onChange={(priceNote) => put({ priceNote })} />
        <RowsEditor rows={house.refunds} noun="취소 기준" blank={() => ({ when: '', back: '' })} onChange={(refunds) => put({ refunds })}>
          {(row, change) => (
            <>
              <TextInput label="취소하는 때" value={row.when} placeholder="이용 7일 전까지" onChange={(when) => change({ when })} />
              <TextInput label="돌려주는 돈" value={row.back} placeholder="전액" onChange={(back) => change({ back })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="예약할 때 묻는 것" description="이름과 전화번호, 하고 싶은 말은 늘 물어요.">
        <RowsEditor rows={questions} noun="질문" blank={() => ({ id: null, label: '', kind: 'choice' as const, options: ['', ''], required: false })} onChange={setQuestions}>
          {(question, change) => (
            <>
              <TextInput label="질문" value={question.label} onChange={(label) => change({ label })} />
              <PickChips label="답하는 방법" options={Object.values(KINDS)} value={KINDS[question.kind]} onChange={(label) => change({ kind: label === KINDS.choice ? 'choice' : 'text' })} />
              {question.kind === 'choice' ? <TextInput label="고를 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={question.options.join('\n')} onChange={(value) => change({ options: value.split('\n') })} /> : null}
              <Label className="flex min-h-11 items-center gap-2.5 self-end text-label"><Checkbox checked={question.required} onCheckedChange={(required) => change({ required: required === true })} /> 꼭 답해야 해요</Label>
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="방에서 보내는 저녁"><Pictures rows={house.scenes} noun="장면" blank={house.location.image} onChange={(scenes) => put({ scenes })} /></AdminSection>
      <AdminSection title="함께 쓰는 곳"><Pictures rows={house.places} noun="곳" blank={house.location.image} onChange={(places) => put({ places })} /></AdminSection>
      <AdminSection title="쓰시는 날"><Guides rows={house.guides} noun="안내" onChange={(guides) => put({ guides })} /></AdminSection>

      <AdminSection title="오시는 길">
        <TextInput label="주소" value={house.location.address} onChange={(address) => set('location', { address })} />
        <TextInput label="지도 주소" value={house.location.mapUrl} placeholder="https://" helperText="네이버나 카카오 지도의 공유 주소를 넣으면 지도 단추가 생겨요." onChange={(mapUrl) => set('location', { mapUrl })} />
        <ImageField label="사진 (가로 3:2)" image={house.location.image} onChange={(image) => image && set('location', { image })} />
        <Guides rows={house.location.guides} noun="오는 방법" onChange={(guides) => set('location', { guides })} />
      </AdminSection>

      <AdminSection title="연락처와 사업자 정보">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="전화" value={house.contact.phone} onChange={(phone) => set('contact', { phone })} />
          <TextInput label="이메일" value={house.contact.email} onChange={(email) => set('contact', { email })} />
          <TextInput label="대표" value={house.contact.owner} onChange={(owner) => set('contact', { owner })} />
          <TextInput label="사업자등록번호" value={house.contact.businessNumber} onChange={(businessNumber) => set('contact', { businessNumber })} />
        </div>
      </AdminSection>

      <div className="sticky bottom-0 z-sticky -mx-5 border-t border-border bg-background px-5 py-4 sm:-mx-8 sm:px-8">
        {error ? <p role="alert" className="mb-3 text-label text-destructive">{error}</p> : null}
        <Button type="submit" disabled={busy} className="h-12 w-full sm:w-48">{busy ? '저장하는 중…' : '저장'}</Button>
      </div>
    </form>
  )
}

function Pictures({ rows, noun, blank, onChange }: { rows: House['scenes']; noun: string; blank: House['scenes'][number]['image']; onChange(rows: House['scenes']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ name: '', text: '', image: rows[0]?.image ?? blank })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
          <TextInput label="글" value={row.text} onChange={(text) => change({ text })} />
          <ImageField label="사진 (가로 3:2)" image={row.image} onChange={(image) => image && change({ image })} />
        </>
      )}
    </RowsEditor>
  )
}

function Guides({ rows, noun, onChange }: { rows: House['guides']; noun: string; onChange(rows: House['guides']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ title: '', text: '' })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="제목" value={row.title} onChange={(title) => change({ title })} />
          <TextInput label="내용" multiline value={row.text} onChange={(text) => change({ text })} />
        </>
      )}
    </RowsEditor>
  )
}
