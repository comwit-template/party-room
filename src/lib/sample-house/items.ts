import type { ImageAsset } from '@/lib/image'
import type { Gear, House, Layout, QuestionInput, SpaceInput } from '@/lib/house'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const photo = (name: string, width: number, height: number): ImageAsset => ({ url: `/house/${name}.webp`, width, height, thumb: `/house/${name}-s.webp` })
/** 가로 16:9. 첫 화면과 맨 아래 */
const broad = (name: string) => photo(name, 1664, 936)
/** 가로 3:2. 방과 배치, 모임 */
const wide = (name: string) => photo(name, 1536, 1024)
/** 세로 4:5. 상차림 */
const tall = (name: string) => photo(name, 1120, 1400)
const at = (hour: number, minute = 0) => hour * 60 + minute

const table = (id: string, name: string, price: number, text: string): Gear => ({ id, group: 'table', name, text, price, per: 'use', count: 1, image: tall(`table-${id}`) })
const thing = (id: string, name: string, price: number, text: string): Gear => ({ id, group: 'thing', name, text, price, per: 'use', count: 1, image: photo(`gear-${id}`, 640, 640) })
const layout = (kind: Layout['kind'], name: string, maxPeople: number, price: number, text: string): Layout => ({ id: kind, kind, name, text, maxPeople, price, image: wide(`layout-${kind}`) })

export const house: House = {
  name: 'After Seven',
  koreanName: '애프터세븐',
  hero: { title: '한 팀 단독 대관 · 식기 제공 · 음식 지참 가능', text: '낮 12시부터 자정까지, 월요일은 쉽니다.', image: broad('hero'), mobileImage: tall('hero-m'), card: true },
  table: {
    title: '식기와 이름표까지 준비합니다',
    text: '음식은 직접 가져오거나 배달로 주문할 수 있습니다. 이름표에 쓸 이름은 예약할 때 알려 주세요.',
    image: tall('table-base'),
    included: ['다린 식탁보와 냅킨', '접시와 물잔, 은식기', '촛대와 초', '손으로 쓴 이름표'],
  },
  gear: [
    table('flower', '흰 꽃', 60000, '라넌큘러스와 아네모네로 식탁 중앙을 장식합니다.'),
    table('cake', '생일상', 45000, '은 케이크 받침과 가는 초, 작은 접시를 준비합니다. 케이크는 직접 가져오세요.'),
    table('share', '나눠 먹는 상', 30000, '여럿이 나눠 먹을 수 있도록 큰 접시와 서빙 스푼을 준비합니다. 음식은 직접 준비해 주세요.'),
    table('tea', '차와 디저트 상', 35000, '2단 접시와 찻주전자, 찻잔을 준비합니다. 디저트는 직접 가져오세요.'),
    thing('speaker', '스피커', 10000, '휴대폰에 연결해 음악을 틀 수 있습니다.'),
    thing('projector', '빔 프로젝터', 30000, '접이식 스크린 포함'),
    thing('mic', '무선 마이크', 10000, '스피커에 연결해 사용합니다.'),
    thing('candles', '추가 촛대 3개', 15000, '두 번째 식탁에도 촛대를 놓을 수 있습니다.'),
    thing('warmer', '음식 보온기', 20000, '배달 음식을 따뜻하게 보관할 수 있습니다.'),
    thing('camera', '즉석 사진기', 20000, '필름 10장 포함'),
  ],
  scenes: [
    { name: '저녁 모임', text: '식탁을 둘로 나누면 가운데 통로로 음식을 나르기 편합니다.', image: wide('party-dinner') },
    { name: '생일', text: '생일상을 추가하면 케이크 받침과 초를 준비합니다.', image: wide('party-birthday') },
    { name: '스탠딩 파티', text: '의자 없이 원형 테이블 사이를 오가며 대화할 수 있습니다.', image: wide('party-standing') },
  ],
  places: [
    { name: '작은 부엌', text: '냉장고에 음식을 보관하고 인덕션으로 데울 수 있습니다.', image: wide('room-kitchen') },
    { name: '창가 자리', text: '식사 전후에 식탁과 따로 앉아 이야기할 수 있는 자리입니다.', image: wide('room-lounge') },
  ],
  late: broad('late'),
  priceNote: '',
  refunds: [
    { when: '이용 7일 전까지', back: '전액 환불' },
    { when: '이용 3일 전까지', back: '50% 환불' },
    { when: '그 이후', back: '환불 불가' },
  ],
  hours: {
    week: Array.from({ length: 7 }, (_, day) => ({ open: day !== 1, opensAt: at(12), closesAt: at(24) })),
    closures: [{ day: '01-01', name: '새해 첫날' }],
  },
  booking: { step: 60, unit: 60, before: 30, after: 30, lead: 180, first: at(19), months: 3 },
  rules: {
    sound: '스피커를 사용할 계획이라면 이용 가능 시간과 음량 기준을 미리 확인해 주세요.',
    fire: '초를 켜기 전에 사용 가능한 위치를 확인해 주세요.',
    clean: '그릇은 싱크대에, 쓰레기는 문 앞에 모아 주세요. 설거지는 저희가 맡습니다.',
  },
  safety: [
    { title: '비상구와 소화기', text: '입실할 때 비상구와 소화기 위치를 확인해 주세요.' },
  ],
  guides: [
    { title: '음식', text: '음식을 가져오거나 배달로 주문할 수 있습니다. 음식과 술은 판매하지 않습니다.' },
    { title: '입실', text: '예약한 시간부터 입실할 수 있습니다. 상을 차리는 시간도 이용 시간에 포함합니다.' },
    { title: '시간 연장', text: '다음 예약이 없으면 1시간 단위로 연장할 수 있습니다. 연장 가능 여부는 전화로 문의해 주세요.' },
    { title: '이용 종료', text: '자정까지만 이용할 수 있습니다.' },
  ],
  location: {
    address: '○○시 ○○구 저녁길 7, 2층',
    mapUrl: '',
    image: wide('room-door'),
    guides: [
      { title: '지하철', text: '○○역 2번 출구에서 도보 약 5분' },
      { title: '주차', text: '건물 앞에서는 짐만 내릴 수 있습니다. 주차는 길 건너 공영 주차장을 이용해 주세요.' },
      { title: '입구', text: '2층 복도 끝 남색 문' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '', businessNumber: '' },
}

/** 월요일은 쉰다. 공간마다 여는 시간이 다르면 여기서 나눈다. */
const week: SpaceInput['week'] = house.hours.week.map((hour) => ({ ...hour }))

export const spaces: (SpaceInput & { slug: string })[] = [
  {
    slug: 'room',
    name: '긴 식탁이 있는 방',
    line: '한 팀만 쓰는 파티룸',
    text: '식사 모임은 긴 식탁 하나에 모이거나 두 테이블로 나눠 앉을 수 있습니다. 스탠딩 파티에는 의자 대신 원형 테이블을 놓습니다.',
    price: 70000,
    weekendPrice: 90000,
    basePeople: 8,
    maxPeople: 24,
    extraPrice: 10000,
    minMinutes: 180,
    maxMinutes: 600,
    image: wide('layout-long'),
    layouts: [
      layout('long', '긴 식탁', 16, 0, '한 식탁에 모두 마주 앉습니다.'),
      layout('split', '둘로 나누기', 16, 0, '식탁 두 개 사이에 통로를 둡니다.'),
      layout('stand', '서서 어울리기', 24, 20000, '원형 테이블과 벽 쪽 음식상을 준비합니다.'),
    ],
    specs: [],
    included: ['긴 식탁과 의자 16개', '식탁보와 식기', '작은 부엌'],
    week,
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'kind', label: '모임 유형', kind: 'choice', options: ['저녁 모임', '생일', '돌잔치', '회사 모임'], required: true },
  { id: 'names', label: '이름표에 쓸 이름 (선택)', kind: 'text', options: [], required: false },
]
