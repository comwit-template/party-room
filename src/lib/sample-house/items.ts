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
  hero: { title: '저녁 일곱 시, 긴 식탁 하나를 빌려드려요', text: '자정까지 촛불을 켜 둘게요', image: broad('hero'), mobileImage: tall('hero-m'), card: true },
  table: {
    title: '앉으시면 바로 시작할 수 있게',
    text: '식탁보를 다리고 접시와 은식기를 놓아 둬요. 가져오신 음식만 덜어 드시면 돼요.',
    image: tall('table-base'),
    included: ['다린 식탁보와 냅킨', '접시와 물잔, 은식기', '촛대와 초', '손으로 쓴 이름표'],
  },
  gear: [
    table('flower', '흰 꽃', 60000, '식탁을 따라 라넌큘러스와 아네모네를 길게 놓아요.'),
    table('cake', '생일상', 45000, '은 케이크 받침과 가는 초, 작은 접시를 놓아요. 케이크는 가져오세요.'),
    table('share', '나눠 먹는 상', 30000, '큰 접시와 서빙 스푼을 가운데 놓아요. 음식은 가져오세요.'),
    table('tea', '차와 디저트 상', 35000, '이단 접시와 찻주전자, 찻잔을 놓아요. 디저트는 가져오세요.'),
    thing('speaker', '스피커', 10000, '휴대폰과 이어 써요.'),
    thing('projector', '빔 프로젝터', 30000, '접는 스크린과 함께 드려요.'),
    thing('mic', '무선 마이크', 10000, '스피커와 함께 써요.'),
    thing('candles', '촛대 세 개 더', 15000, '식탁이 둘일 때 많이 더하세요.'),
    thing('warmer', '음식 보온기', 20000, '배달 음식을 옮겨 담아 두세요.'),
    thing('camera', '즉석 사진기', 20000, '필름 열 장이 들어 있어요.'),
  ],
  scenes: [
    { name: '오래 앉는 저녁', text: '긴 식탁 하나에 마주 앉아요.', image: wide('party-dinner') },
    { name: '생일', text: '불을 다 끄면 케이크만 보여요.', image: wide('party-birthday') },
    { name: '서서 어울리는 밤', text: '의자를 빼면 방이 넓어져요.', image: wide('party-standing') },
  ],
  places: [
    { name: '작은 부엌', text: '인덕션과 냉장고, 접시가 있어요. 데우고 담기에 넉넉해요.', image: wide('room-kitchen') },
    { name: '창가 자리', text: '일찍 온 분이 기다리거나 식사 뒤에 옮겨 앉아요.', image: wide('room-lounge') },
  ],
  late: broad('late'),
  priceNote: '견본 요금이에요. 부가세를 넣은 값인지 여기에 적어요.',
  refunds: [
    { when: '이용 7일 전까지', back: '전액 (견본)' },
    { when: '이용 3일 전까지', back: '절반 (견본)' },
    { when: '그 뒤', back: '돌려드리지 않아요 (견본)' },
  ],
  hours: {
    week: Array.from({ length: 7 }, (_, day) => ({ open: day !== 1, opensAt: at(12), closesAt: at(24) })),
    closures: [{ day: '01-01', name: '새해 첫날' }],
  },
  booking: { step: 60, unit: 60, before: 30, after: 30, lead: 180, first: at(19), months: 3 },
  rules: {
    sound: '스피커 소리를 줄이는 시각과 크기를 적는 자리예요.',
    fire: '초를 켤 수 있는 자리와 쓸 수 없는 불을 적는 자리예요.',
    clean: '그릇은 싱크대에, 쓰레기는 문 앞에 모아 주세요. 설거지는 저희가 해요. (견본)',
  },
  safety: [
    { title: '정원', text: '한 번에 들어올 수 있는 인원을 건물에서 확인해 적는 자리예요.' },
    { title: '비상구와 소화기', text: '나가는 길과 소화기가 있는 곳을 적는 자리예요.' },
  ],
  guides: [
    { title: '음식', text: '가져오시거나 배달을 받으셔도 돼요. 저희는 음식과 술을 팔지 않아요.' },
    { title: '들어오는 때', text: '예약한 시각부터 들어오실 수 있어요. 상을 차리는 시간까지 이용 시간에 넣어 주세요.' },
    { title: '더 있고 싶을 때', text: '뒤에 예약이 없으면 한 시간씩 늘릴 수 있어요. 전화로 말씀해 주세요.' },
    { title: '마치는 때', text: '밤 12시를 넘겨서는 쓰실 수 없어요.' },
  ],
  location: {
    address: '○○시 ○○구 저녁길 7, 2층 (견본 주소)',
    mapUrl: '',
    image: wide('room-door'),
    guides: [
      { title: '지하철', text: '○○역 2번 출구에서 걸어서 5분쯤 걸려요.' },
      { title: '차', text: '건물 앞에는 짐을 내릴 자리만 있어요. 길 건너 공영 주차장을 써 주세요.' },
      { title: '올라오기', text: '2층 복도 끝, 남색 문이에요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000' },
}

/** 월요일은 쉰다. 공간마다 여는 시간이 다르면 여기서 나눈다. */
const week: SpaceInput['week'] = house.hours.week.map((hour) => ({ ...hour }))

export const spaces: (SpaceInput & { slug: string })[] = [
  {
    slug: 'room',
    name: '긴 식탁이 있는 방',
    line: '꽃무늬 벽지와 긴 식탁, 창 세 개',
    text: '한 번에 한 팀만 써요. 해가 지면 천장 불을 낮추고 식탁에만 초를 켜 둬요. 커튼을 닫으면 밖이 보이지 않아요.',
    price: 70000,
    weekendPrice: 90000,
    basePeople: 8,
    maxPeople: 24,
    extraPrice: 10000,
    minMinutes: 180,
    maxMinutes: 600,
    image: wide('layout-long'),
    layouts: [
      layout('long', '긴 식탁', 16, 0, '모두 한 식탁에 앉아요. 이야기가 끊기지 않아요.'),
      layout('split', '둘로 나누기', 16, 0, '가운데로 오갈 수 있어요. 음식을 놓을 자리도 생겨요.'),
      layout('stand', '서서 어울리기', 24, 20000, '의자를 빼고 둥근 탁자를 놓아요. 벽 쪽에 음식상을 차려요.'),
    ],
    specs: [
      { name: '면적', value: '재서 적는 자리' },
      { name: '정원', value: '확인해 적는 자리' },
    ],
    included: ['긴 식탁과 의자 열여섯 개', '식탁보와 식기', '작은 부엌'],
    week,
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'kind', label: '어떤 자리예요?', kind: 'choice', options: ['저녁 모임', '생일', '돌잔치', '회사 모임'], required: true },
  { id: 'names', label: '이름표에 쓸 이름이 있으면 적어 주세요', kind: 'text', options: [], required: false },
]
