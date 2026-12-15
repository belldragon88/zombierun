// 16-bit Top-Down Pixel Art Sprite Generator & Cache
// 모든 스프라이트는 오른쪽(+X) 방향을 바라보는 기준으로 정의됩니다.

const SPRITE_PALETTES = {
  common: {
    '.': null,
    'k': '#0b0f17', // 외곽선 (진한 검정)
    's': '#f5cba7', // 피부
    'S': '#d4a373', // 피부 음영
    'w': '#f8fafc', // 흰색 하이라이트
    'r': '#ef4444', // 빨강
    'R': '#991b1b', // 진빨강
    'y': '#facc15', // 노랑
    'Y': '#ca8a04', // 진노랑
    'g': '#94a3b8', // 금속 밝음
    'G': '#475569', // 금속 어두움
    'b': '#38bdf8', // 파랑 밝음
    'B': '#1d4ed8', // 파랑 어두움
  },
  male: {
    'h': '#4a3222', // 머리/모자 어두움
    'H': '#6b4c35', // 모자 챙
    'c': '#1e3a5f', // 전술 조끼
    'C': '#3b82f6', // 어깨/하이라이트
    'p': '#1e293b', // 백팩
  },
  female: {
    'h': '#b45309', // 포니테일 밝음
    'H': '#78350f', // 포니테일 어두움
    'c': '#9f1239', // 재킷
    'C': '#f43f5e', // 재킷 하이라이트
    'v': '#38bdf8', // 고글
  },
  cat: {
    'o': '#f59e0b', // 치즈 태비 주황
    'O': '#b45309', // 줄무늬 진주황
    'f': '#fef3c7', // 크림색 배/주둥이
    'p': '#f472b6', // 분홍 귀/코
    'e': '#22c55e', // 초록 스카프
    'E': '#15803d', // 진초록 스카프
  },
  zombie_normal: {
    'z': '#4ade80', // 좀비 피부
    'Z': '#166534', // 좀비 음영/머리
    'j': '#334155', // 찢어진 옷
    'J': '#1e293b',
    'b': '#991b1b', // 피 얼룩
    'f': '#0f172a', // 발/부츠
    'e': '#ef4444', // 붉은 눈
  },
  zombie_runner: {
    'z': '#facc15',
    'Z': '#854d0e',
    'j': '#3f3f46',
    'J': '#18181b',
    'b': '#b91c1c',
    'f': '#0f172a',
    'e': '#fef08a', // 노란 눈
  },
  zombie_brute: {
    'z': '#f87171',
    'Z': '#7f1d1d',
    'j': '#450a0a',
    'J': '#27272a',
    'a': '#64748b', // 어깨 아머
    'b': '#ef4444',
    'f': '#0f172a',
    'e': '#ef4444',
  },
  zombie_boss: {
    'm': '#991b1b', // 붉은 살점
    'M': '#450a0a', // 썩은 핏빛 음영
    'v': '#db2777', // 징그러운 혈관/내장
    'p': '#84cc16', // 독성 농포/고름
    'P': '#3f6212', // 농포 테두리
    'e': '#fef08a', // 노란 다중 눈
    'E': '#ef4444', // 붉은 다중 눈
    't': '#f8fafc', // 뾰족한 이빨
  },
  horse: {
    'm': '#92400e', // 갈색 몸통
    'M': '#78350f', // 어두운 갈색
    'd': '#451a03', // 갈기/꼬리
    'l': '#d97706', // 하이라이트
    'a': '#b91c1c', // 안장
  },
  car: {
    'c': '#2563eb', // 차체 파랑
    'C': '#1e40af', // 차체 어두움
    'l': '#60a5fa', // 차체 밝음
    't': '#0f172a', // 타이어
    'i': '#bae6fd', // 앞유리
    'w': '#e2e8f0', // 레이싱 스트라이프
  },
  tank: {
    't': '#1f2937', // 궤도
    'T': '#111827', // 궤도 홈
    'a': '#4d7c0f', // 장갑 녹색
    'A': '#365314', // 장갑 어두움
    'l': '#84cc16', // 장갑 하이라이트
    'm': '#bef264', // 포신 끝
  },
  drone: {
    'd': '#38bdf8', // 드론 본체
    'D': '#0284c7', // 드론 음영
    'p': '#e2e8f0', // 프로펠러
    'c': '#fef08a', // 코어/렌즈
  },
  ally: {
    'h': '#334155', // 모자/머리
    'c': '#15803d', // 초록 조끼
    'C': '#4ade80', // 하이라이트
  },
  wounded: {
    'c': '#475569', // 옷
    'b': '#ef4444', // 붕대/피
    'w': '#f8fafc', // 붕대 흰색
  },
  specops: {
    'h': '#1e293b', // 전술 헬멧
    'n': '#4ade80', // 야간투시경(NVG) 녹색 렌즈
    'c': '#3f6212', // 올리브 전술복
    'C': '#65a30d', // 어깨 패드
  },
  prop_wreck: {
    't': '#0f172a', // 타이어
    'd': '#475569', // 차체 회색
    'D': '#334155', // 차체 어두움
    'u': '#9a3412', // 녹슨 부위
    'i': '#1e293b', // 깨진 유리
    'x': '#64748b', // 하이라이트
  },
  prop_trash: {
    'b': '#166534', // 쓰레기통 녹색
    'B': '#14532d', // 쓰레기통 음영
    'd': '#1e293b', // 검은 쓰레기봉투
    'D': '#0f172a', // 봉투 어두움
    'p': '#94a3b8', // 캔/종이
  },
  prop_boxes: {
    'o': '#b45309', // 박스 밝음
    'O': '#78350f', // 박스 어두움
    't': '#fde68a', // 테이프
    'l': '#d97706', // 테두리
  },
  prop_bike: {
    'w': '#94a3b8', // 바퀴 림
    't': '#1e293b', // 타이어
    'f': '#dc2626', // 빨간 프레임
    's': '#475569', // 안장/핸들
  },
  prop_barrel: {
    'r': '#ef4444', // 밝은 빨강
    'R': '#b91c1c', // 진한 빨강
    'y': '#fde047', // 경고 노랑 띠
    'Y': '#ca8a04', // 노랑 음영
    'm': '#cbd5e1', // 금속 테두리
  },
  outpost_base: {
    'w': '#64748b', // 외벽 밝은 콘크리트
    'W': '#334155', // 외벽 어두운 콘크리트
    'r': '#1e293b', // 옥상 바닥
    'R': '#0f172a', // 옥상 음영
    'b': '#94a3b8', // 흉벽(성곽) 밝음
    'B': '#475569', // 흉벽 어두움
    'c': '#38bdf8', // 아군 비콘 시안
    'a': '#22c55e', // 아군 깃발/표식
  },
  outpost_slime: {
    'l': '#84cc16', // 형광 독성 점액
    'L': '#4d7c0f', // 진한 녹색 점액
    'g': '#bef264', // 점액 하이라이트
    'p': '#a855f7', // 보라 포자 낭종
    'P': '#6b21a8', // 진한 보라 점액
  },
  outpost_defender: {
    'h': '#1e40af', // 전술 헬멧
    'H': '#3b82f6', // 헬멧 하이라이트
    'v': '#15803d', // 군복 조끼
    'V': '#22c55e', // 어깨 하이라이트
    's': '#f5cba7', // 피부
    'g': '#cbd5e1', // 권총
  },
  icon: {
    'm': '#cbd5e1', // 밝은 금속
    'M': '#64748b', // 어두운 금속
    'd': '#334155', // 총몸/손잡이
    'o': '#f97316', // 주황/화염
    'O': '#9a3412', // 나무/어두운 주황
    'c': '#38bdf8', // 시안/플라즈마/얼음
    'C': '#0284c7', // 진시안
    'p': '#a78bfa', // 보라/전기
    'P': '#6d28d9', // 진보라
    'l': '#84cc16', // 라임/군용
    'L': '#3f6212', // 진녹색
    'g': '#4ade80', // 초록/회복
    'G': '#15803d', // 진초록
    'a': '#92400e', // 갈색(말)
    'A': '#78350f', // 진갈색
  },
  boss_titan: {
    'z': '#65a30d', // 거인 피부
    'Z': '#365314', // 거인 음영
    'a': '#475569', // 강철 어깨장갑
    'A': '#1e293b', // 장갑 어두움
    'm': '#94a3b8', // 장갑 하이라이트
    'x': '#991b1b', // 흉터/상처
  },
  boss_serpent: {
    'z': '#059669', // 비늘 밝음
    'Z': '#064e3b', // 비늘 어두움
    'l': '#34d399', // 테두리/하이라이트
    's': '#bef264', // 등뼈 가시
    't': '#ef4444', // 혀/눈
  },
  building_city: {
    'r': '#334155', // 옥상 1
    'R': '#1e293b', // 옥상 어두움
    't': '#475569', // 테두리/난간
    'T': '#64748b', // 밝은 난간
    'b': '#3b302d', // 적갈색 옥상
    'B': '#29201e', // 적갈색 음영
    'c': '#38bdf8', // 채광창/유리
    'C': '#0284c7', // 진유리
    'a': '#94a3b8', // 실외기/물탱크
    'A': '#cbd5e1', // 밝은 금속
    'y': '#facc15', // 헬기장 H / 표식
  },
  building_snow: {
    'n': '#f1f5f9', // 눈 덮인 지붕
    'N': '#cbd5e1', // 눈 음영
    'i': '#93c5fd', // 얼음 하이라이트
    't': '#78350f', // 목재/굴뚝
    'T': '#451a03', // 목재 어두움
    'a': '#475569', // 금속 환기구
  },
  tree_jungle: {
    'l': '#22c55e', // 밝은 잎
    'L': '#16a34a', // 중간 잎
    'd': '#15803d', // 어두운 잎
    'D': '#14532d', // 깊은 그림자 잎
    't': '#78350f', // 나무 줄기
    'f': '#facc15', // 열대 꽃/열매 포인트
  },
};

const SPRITE_MAPS = {
  male: [
    '......kkkk......',
    '....kkCCCCkk....',
    '...kppccccppk...',
    '..kppccHHccssk..',
    '..kpcchhhhcssk..',
    '.kpccchhhhccssk.',
    '.kpccchhhhsssek.',
    '.kpccchhhhsssk..',
    '.kpccchhhhsssek.',
    '.kpccchhhhccssk.',
    '..kpcchhhhcssk..',
    '..kppccHHccssk..',
    '...kppccccppk...',
    '....kkCCCCkk....',
    '......kkkk......',
    '................',
  ],
  female: [
    '......kkkk......',
    '....kkCCCCkk....',
    '...kHHccccppk...',
    '..kHHhcHHccssk..',
    '.kHHhhvvvvcssk..',
    'kHHhhhvvvvsssek.',
    'kHhhhhvvvvsssk..',
    'kHhhhhvvvvsssk..',
    'kHHhhhvvvvsssek.',
    '.kHHhhvvvvcssk..',
    '..kHHhcHHccssk..',
    '...kHHccccppk...',
    '....kkCCCCkk....',
    '......kkkk......',
    '................',
    '................',
  ],
  cat: [
    '....kk....kk....',
    '...kpk....kpk...',
    '..kOok....kOok..',
    '..kOookkkkoOok..',
    '.kOeeooooooeeOk.',
    '.kOeeooOoooeeOk.',
    'kOOeeooOooooffk.',
    'kOOeeooooooffpk.',
    'kOOeeooOooooffk.',
    '.kOeeooOoooeeOk.',
    '..kOookkkkoOok..',
    '..kOok....kOok..',
    '...kpk....kpk...',
    '....kk....kk....',
    '................',
    '................',
  ],
  zombie_normal_w0: [
    '......kkkk......',
    '....kkjjjjkk....',
    '...kjjZZZZjjk...',
    '..kjjZZZZZzzbkk.',
    '.kffZZZZZzzezbbk',
    '..kjZZZZZzzzzzzk',
    '..kjZZZZZzzzzzk.',
    '..kjjZZZZzzzzk..',
    '...kjjZZZzezk...',
    '..kjjZZZZZzzk...',
    '.kffjjZZZZjjk...',
    '....kkjjjjkk....',
    '......kkkk......',
    '................',
    '................',
    '................',
  ],
  zombie_normal_w1: [
    '......kkkk......',
    '....kkjjjjkk....',
    '.kffjjZZZZjjk...',
    '..kjjZZZZZzzk...',
    '..kjZZZZZzzezk..',
    '..kjZZZZZzzzzk..',
    '..kjZZZZZzzzzzk.',
    '..kjZZZZZzzzzzzk',
    '..kjZZZZZzzezbbk',
    '..kjjZZZZZzzbkk.',
    '...kjjZZZZjjk...',
    '.kffkkjjjjkk....',
    '......kkkk......',
    '................',
    '................',
    '................',
  ],
  zombie_runner_w0: [
    '................',
    '.....kkkkk......',
    '..kffjjjjjkk....',
    '..kjjZZZZZzzbkk.',
    '..kjZZZZZzezzbbk',
    '..kjZZZZZzzzzzzk',
    '..kjZZZZZzzzzzk.',
    '..kjZZZZZzzzzk..',
    '..kjZZZZZzezk...',
    '..kjjZZZZZzzk...',
    '...kffjjjjjkk...',
    '.....kkkkk......',
    '................',
    '................',
    '................',
    '................',
  ],
  zombie_runner_w1: [
    '................',
    '.....kkkkk......',
    '...kffjjjjkk....',
    '..kjjZZZZZzzk...',
    '..kjZZZZZzezk...',
    '..kjZZZZZzzzzk..',
    '..kjZZZZZzzzzzk.',
    '..kjZZZZZzzzzzzk',
    '..kjZZZZZzezzbbk',
    '..kjjZZZZZzzbkk.',
    '..kffjjjjjkk....',
    '.....kkkkk......',
    '................',
    '................',
    '................',
    '................',
  ],
  zombie_brute_w0: [
    '......kkkkkk........',
    '....kkaaaaaakk......',
    '..kffajjjjjjjak.....',
    '..kajjZZZZZZzzbkk...',
    '..kajZZZZZZZzezbbk..',
    '.kkajZZZZZZZzzzzzzk.',
    '.kaajZZZZZZZzzzzzzzk',
    '.kaajZZZZZZZzzzzzzk.',
    '.kaajZZZZZZZzzzzzk..',
    '.kkajZZZZZZZzzzk....',
    '..kajZZZZZZZzezk....',
    '..kajjZZZZZZzzak....',
    '..kffajjjjjjjak.....',
    '....kkaaaaaakk......',
    '......kkkkkk........',
    '....................',
  ],
  zombie_brute_w1: [
    '......kkkkkk........',
    '....kkaaaaaakk......',
    '...kajjjjjjjjak.....',
    '..kffjZZZZZZzzak....',
    '..kajZZZZZZZzezk....',
    '.kkajZZZZZZZzzzzk...',
    '.kaajZZZZZZZzzzzzk..',
    '.kaajZZZZZZZzzzzzzzk',
    '.kaajZZZZZZZzzzzzzk.',
    '.kkajZZZZZZZzzzzbbk.',
    '..kajZZZZZZZzezbkk..',
    '..kffjZZZZZZzzak....',
    '...kajjjjjjjjak.....',
    '....kkaaaaaakk......',
    '......kkkkkk........',
    '....................',
  ],
  zombie_boss: [
    '......kkkkkk............',
    '....kkMMMMMMkk..........',
    '..kkMmmmPppmmMkk........',
    '.kMmmvvvvmmMmmMkkk......',
    '.kMmvvMMmmppmmMMmmkkkk..',
    'kMmvMMmmmmmmMmmmMMmmmmk.',
    'kMmMMmpPMmmMmvvvEmEemttk',
    'kMmMMmppMmmMmvvveMeEmttk',
    'kMmMMmmmmMMMMmMmEeeeMmk.',
    'kMmvvMMmppppMMmmMmmmttk.',
    'kMmMMmmMmvvvMmmEMeEmttk.',
    'kMmMMmmMmvvvMmmEemeEmtk.',
    'kMmvvMMmmmmMMmmmMmmMmk..',
    '.kMmvMMmPpmmmmMMmmkkk...',
    '.kMmmvvvvmmmmMMkkk......',
    '..kkMmmmmmmMMkk.........',
    '....kkMMMMMMkk..........',
    '......kkkkkk............',
  ],
  horse: [
    '......kkkkkkkk........',
    '....kkmMMMMMMmkk......',
    '..kkmmddddddddmmkk....',
    '.kdmmaaaaaaaammmmddk..',
    'kddmmaaaaaaaammmmmdmk.',
    'kddmmaaaaaaaammmmmdmmk',
    'kddmmaaaaaaaammmmmdmk.',
    '.kdmmaaaaaaaammmmddk..',
    '..kkmmddddddddmmkk....',
    '....kkmMMMMMMmkk......',
    '......kkkkkkkk........',
    '......................',
  ],
  car: [
    '...kkkk........kkkk.....',
    '..kttttkkkkkkkkttttk....',
    '.kCcccccccccccccccCyk...',
    '.kClccccccccciiiiiccyk..',
    'kRCccwwwwwwwwiiiiiccck..',
    'kRCccwwwwwwwwiiiiiccck..',
    'kRCccwwwwwwwwiiiiiccck..',
    'kRCccwwwwwwwwiiiiiccck..',
    '.kClccccccccciiiiiccyk..',
    '.kCcccccccccccccccCyk...',
    '..kttttkkkkkkkkttttk....',
    '...kkkk........kkkk.....',
  ],
  tank_hull: [
    '.kkkkkkkkkkkkkkkkkkkk.',
    'kTtTtTtTtTtTtTtTtTtTtk',
    'kttttttttttttttttttttk',
    'kAaaaaaaaaaaaaaaaaaaAk',
    'kAlAAAAAAAAAAAAAAAAAlAk',
    'kAlAAAAAAAAAAAAAAAAAlAk',
    'kAlAAAAAAAAAAAAAAAAAlAk',
    'kAlAAAAAAAAAAAAAAAAAlAk',
    'kAaaaaaaaaaaaaaaaaaaAk',
    'kttttttttttttttttttttk',
    'kTtTtTtTtTtTtTtTtTtTtk',
    '.kkkkkkkkkkkkkkkkkkkk.',
  ],
  tank_turret: [
    '..kkkkkk..............',
    '.kAAAAAAk.............',
    'kAllllllAkkkkkkkkkkkk.',
    'kAlAAAAAlAaaaaaaaaammk',
    'kAlAAAAAlAaaaaaaaaammk',
    'kAllllllAkkkkkkkkkkkk.',
    '.kAAAAAAk.............',
    '..kkkkkk..............',
  ],
  drone: [
    'kpp..........ppk',
    '.kpk..kkkk..kpk.',
    '..kdkkddddkkdk..',
    '...kddddddddk...',
    '...kddccccddk...',
    '...kddddddddk...',
    '..kdkkDDDDkkdk..',
    '.kpk..kkkk..kpk.',
    'kpp..........ppk',
  ],
  ally: [
    '.....kkkk.....',
    '...kkCCCCkk...',
    '..kcccccccck..',
    '.kcchhhhccssk.',
    '.kcchhhhsssek.',
    '.kcchhhhsssk..',
    '.kcchhhhsssek.',
    '..kcccccccck..',
    '...kkCCCCkk...',
    '.....kkkk.....',
  ],
  wounded: [
    '....kkkk......',
    '..kkwwwwkk....',
    '.kwwbccccck...',
    'ksswhhccccck..',
    'ksswhhccbwwk..',
    'ksswhhccccck..',
    '.kwwbccccck...',
    '..kkwwwwkk....',
    '....kkkk......',
  ],
  specops: [
    '.....kkkk.....',
    '...kkCCCCkk...',
    '..kcccccccck..',
    '.kcchhhhccssk.',
    '.kcchhhhnnssek',
    '.kcchhhhccsssk',
    '.kcchhhhnnssek',
    '..kcccccccck..',
    '...kkCCCCkk...',
    '.....kkkk.....',
  ],
  prop_wreck: [
    '...kkkk........kkkk.....',
    '..kttttkkkkkkkkttttk....',
    '.kDddddddddiiiiidddDk...',
    'kDdddddddiiiiiiiidddDk..',
    'kDuudddDDddddddddddddk..',
    'kDuudddDDddddddddddddk..',
    'kDdddddddiiiiiiiidddDk..',
    '.kDddddddddiiiiidddDk...',
    '..kttttkkkkkkkkttttk....',
    '...kkkk........kkkk.....',
  ],
  prop_trash: [
    '..kkkkkkkk....',
    '.kbbbbbbbbk...',
    'kBbbbbbbbbBk..',
    'kBbbbbbbbbBk..',
    'kBBBBBBBBBBk..',
    '.kkkkkkkkkk...',
    '......kddddk..',
    '.....kdDDDDdk.',
    '......kkkkkk..',
  ],
  prop_boxes: [
    '.kkkkkkkkk......',
    'koolllllook.....',
    'koOOlllOOokkkkk.',
    'koOllllllOkoolok',
    'kOOOOOOOOOkoOtok',
    '.kkkkkkkkkkOOook',
    '..........kkkkkk',
  ],
  prop_bike: [
    '..kkk......kkk..',
    '.ktwtk.ss.ktwtk.',
    'ktwffwkkkkwffwtk',
    'ktwfwksssskwfwtk',
    '.ktwtk....ktwtk.',
    '..kkk......kkk..',
  ],
  prop_barrel: [
    '..kkkkkkkk..',
    '.kmmmmmmmmk.',
    'krrrrrrrrrrk',
    'krrRRRRRRrrk',
    'kyyyyyyyyyyk',
    'kyYYYYYYYYyk',
    'krrrrrrrrrrk',
    'krrRRRRRRrrk',
    'kRRRRRRRRRRk',
    '.kmmmmmmmmk.',
    '..kkkkkkkk..',
  ],
  outpost_base: [
    'kkkk..kkkk..kkkk..kkkkkk',
    'kbbk..kbbk..kbbk..kbbbbk',
    'kBBkkkkBBkkkkBBkkkkBBBBk',
    'kwwwwwwwwwwwwwwwwwwwwwwk',
    'kwBBBBBBBBBBBBBBBBBBBBwk',
    'kwBrrrrrrrrrrrrrrrrrrBwk',
    'kwBrRRRRRRRRRRRRRRRRrBwk',
    'kBBrRRrrrrrrrrrrrrRRrBBk',
    'kBBrRrRRcRRRRRRcRRrRrBBk',
    '.kwrRrRRccRRRRccRRrRrwk.',
    '.kwrRrRRccccccccRRrRrwk.',
    'kBBrRrRRccRRRRccRRrRrBBk',
    'kBBrRrRRcRRRRRRcRRrRrBBk',
    '.kwrRrRRRRRRRRRRRRrRrwk.',
    '.kwrRRRRRRRRRRRRRRRRrwk.',
    'kBBrRRRRRRaRRaRRRRRRRBBk',
    'kBBrRRRRRRaaaaRRRRRRRBBk',
    'kwBrrrrrrrrrrrrrrrrrrBwk',
    'kwBBBBBBBBBBBBBBBBBBBBwk',
    'kWWWWWWWWWWWWWWWWWWWWWWk',
    'kWWkkWWkkWWkkWWkkWWkkWWk',
    'kbbkkbbkkbbkkbbkkbbkkbbk',
    'kBBkkBBkkBBkkBBkkBBkkBBk',
    'kkkkkkkkkkkkkkkkkkkkkkkk',
  ],
  outpost_slime: [
    '....kkk.......kkkk......',
    '..kklllkk...kkPPPPkk....',
    '.klglllllkkkPppPllllk...',
    '.kllLLllllllPppPllgllk..',
    'kllLPPPPPLlllllLLLLllk..',
    'klLPpppppPLllllllLLlllk.',
    '.kLLPpppPLlgglllllllllk.',
    '.klllLPPLllllllllLPPPllk',
    '..kllLLlllLLllllLPppPLlk',
    '.kkllllllllLPPLllPppPLk.',
    'klgllllLPPPLppPLLlllLLk.',
    'kllllLLPppPLPPLllllllk..',
    'kllLLLPPppPLlllllglllk..',
    '.kllLllLPPLllllllLLllk..',
    '..kllllLLllllLPPPLlllk..',
    '.kllglllllLLPppppPLllk..',
    'klllllllllLLPppppPLlk...',
    'klLLLLlllllLLPppPLllk...',
    '.kLLLLLlllllLLPPLllk....',
    '..kkLLLLlllllllLLkk.....',
    '....kkkkLLLLLLLkk.......',
    '........kkkkkkk.........',
    '........................',
    '........................',
  ],
  outpost_defender: [
    '...kkkkkk...',
    '..kVVVVVVk..',
    '.kVvhHHhvVk.',
    '.kVvhHHhvggk',
    '.kVvhHHhvggk',
    '.kVvhHHhvVk.',
    '..kVVVVVVk..',
    '...kkkkkk...',
  ],
  // === PIXEL ART ITEM ICONS (12x12 SQUARE) ===
  icon_shotgun: [
    '............',
    '............',
    '.....kkkkkk.',
    '...kkmmmmmmk',
    '..kOOmmmmmmk',
    '.kOOddddddd.',
    'kOOk.kkOkk..',
    'kOk...kkk...',
    '.k..........',
    '............',
    '............',
    '............',
  ],
  icon_double_shotgun: [
    '............',
    '....kkkkkkk.',
    '..kkmmmmmmmk',
    '.kOOmmmmmmmk',
    'kOOddddddddk',
    'kOOddddddddk',
    'kOk..kkOkk..',
    '.k....kkk...',
    '............',
    '............',
    '............',
    '............',
  ],
  icon_gatling: [
    '............',
    '............',
    '....kkkkkk..',
    '.kkkmmmmmmk.',
    'kddmmmmmmmk.',
    'kddMMMMMMMk.',
    'kddmmmmmmmk.',
    '.kkkddkkkk..',
    '...kddk.....',
    '...kkkk.....',
    '............',
    '............',
  ],
  icon_plasma: [
    '............',
    '............',
    '..kkkkkkkk..',
    '.kddccccddk.',
    'kddccwwccddk',
    'kddccwwccddk',
    '.kddccccddk.',
    '..kkddccddk.',
    '...kdk.kkk..',
    '....k.......',
    '............',
    '............',
  ],
  icon_chain_lightning: [
    '.....kkk....',
    '....kppk....',
    '...kpppk....',
    '..kppwpk....',
    '.kppwppkkk..',
    '.kkkpppwwk..',
    '....kpppk...',
    '...kpppk....',
    '..kpppk.....',
    '..kppk......',
    '..kkk.......',
    '............',
  ],
  icon_flamethrower: [
    '......kk....',
    '.....koOk...',
    '....koorok..',
    '.kkkkkork...',
    'koOOokkkkk..',
    'koOOodmmmmk.',
    'koOOodddook.',
    '.kkkkk..kk..',
    '............',
    '............',
    '............',
    '............',
  ],
  icon_rocket: [
    '........kkk.',
    '.......krwk.',
    '......krrrk.',
    '.....kLLLLk.',
    '....kLLyyLk.',
    '...kLLLLLk..',
    '..kLLyyLk...',
    '.kddLLLk....',
    'koorrdk.....',
    'koo.kk......',
    '.k..........',
    '............',
  ],
  icon_railgun: [
    '............',
    '............',
    '............',
    '.kkkkkkkkkk.',
    'kddccccccwwk',
    'kddccwwccwwk',
    'kddccccccwwk',
    '.kkddccddkk.',
    '..kdk..kk...',
    '............',
    '............',
    '............',
  ],
  icon_horse: [
    '......kkk...',
    '....kkaAAk..',
    '...kaaaaaaK.',
    '..kaaaaaaAYk',
    '.kaaaaaaaAAk',
    'kAaaaaaaaaAk',
    'kAkaaaakaaak',
    '.k.kaak.kaak',
    '...kaak.kaak',
    '...kkkk.kkkk',
    '............',
    '............',
  ],
  icon_car: [
    '............',
    '............',
    '..kkkkkkkk..',
    '.kbbbbbbbbk.',
    'kBbbwccwbbBk',
    'kBbbwccwbbBk',
    'kbbbbbbbbbbk',
    '.kddkkkkddk.',
    '..kk....kk..',
    '............',
    '............',
    '............',
  ],
  icon_tank: [
    '............',
    '....kkkkkk..',
    '...kLLLLmmk.',
    '.kkkLLLLmmk.',
    'kLLLLLLLLLLk',
    'kLLllllllLLk',
    'kLLLLLLLLLLk',
    'kddddddddddk',
    '.kkkkkkkkkk.',
    '............',
    '............',
    '............',
  ],
  icon_drone: [
    '............',
    'kcc......cck',
    '.kck.kk.kck.',
    '..kddddddk..',
    '..kddccddk..',
    '..kdcwwcdk..',
    '..kddccddk..',
    '..kddddddk..',
    '.kck.kk.kck.',
    'kcc......cck',
    '............',
    '............',
  ],
  icon_rocket_drone: [
    '............',
    'koo......ook',
    '.kok.kk.kok.',
    '..kddddddk..',
    '..kddrrddk..',
    '..kdrwwrdk..',
    '..kddrrddk..',
    '..kddddddk..',
    '.kok.kk.kok.',
    'koo......ook',
    '............',
    '............',
  ],
  icon_lightning_drone: [
    '............',
    'kpp......ppk',
    '.kpk.kk.kpk.',
    '..kddddddk..',
    '..kddppddk..',
    '..kdpwwpdk..',
    '..kddppddk..',
    '..kddddddk..',
    '.kpk.kk.kpk.',
    'kpp......ppk',
    '............',
    '............',
  ],
  icon_scope: [
    '............',
    '......kkkk..',
    '....kkmmmmk.',
    '..kkmmccccmk',
    '.kddmmcwccmk',
    'kdddmmccccmk',
    '.kddmmmmmmk.',
    '..kkkk.kdk..',
    '......kdk...',
    '.....kdk....',
    '............',
    '............',
  ],
  icon_specops: [
    '............',
    '.kk..kk..kk.',
    'kmmkkLLkkmmk',
    '..kLLLLLLk..',
    '.kLLcLLcLLk.',
    '.kLLLLLLLLk.',
    '..kLLLLLLk..',
    'kmmkkLLkkmmk',
    '.kk..kk..kk.',
    '............',
    '............',
    '............',
  ],
  icon_bomb: [
    '.......koyk.',
    '......koyk..',
    '.....kok....',
    '...kkdddkk..',
    '..kddwwdddk.',
    '.kddwdddddk.',
    '.kddddddddk.',
    '.kddddddddk.',
    '..kddddddk..',
    '...kkkkkk...',
    '............',
    '............',
  ],
  icon_nuke: [
    '...kkkkkk...',
    '..kyyyyyyk..',
    '.kykkyykkyk.',
    'kykkkyykkkyk',
    'kyyykyykyyyk',
    'kyyyykkyyyyk',
    'kyyyykkyyyyk',
    'kyyyyyyyyyyk',
    '.kyykkkkyyk.',
    '.kyykkkkyyk.',
    '..kyyyyyyk..',
    '...kkkkkk...',
  ],
  icon_cooldown: [
    '.....kk.....',
    '....kcck....',
    '.kckkwwkkck.',
    '..kcwccwck..',
    'kccwccccwcck',
    'kccwccccwcck',
    '..kcwccwck..',
    '.kckkwwkkck.',
    '....kcck....',
    '.....kk.....',
    '............',
    '............',
  ],
  icon_armor: [
    '............',
    '.kkk....kkk.',
    'kBBbk..kbBBk',
    'kBbbbbbbbbBk',
    'kBbbccccbbBk',
    'kBbbcwwcbbBk',
    'kBbbccccbbBk',
    'kBbbbbbbbbBk',
    '.kBBBBBBBBk.',
    '..kkkkkkkk..',
    '............',
    '............',
  ],
  icon_repair: [
    '..kkk.......',
    '.kmwmk......',
    '.kmmmk......',
    '..kkmmk.....',
    '....kmmk....',
    '.....kmmk...',
    '......kmmk..',
    '.......kmmk.',
    '.......kmwk.',
    '........kkk.',
    '............',
    '............',
  ],
  icon_ally: [
    '............',
    '..kkkkkkkk..',
    '.kwwwwwwwwk.',
    'kwwwrrrrwwwk',
    'kwwwrrrrwwwk',
    'kwrrrrrrrrwk',
    'kwrrrrrrrrwk',
    'kwwwrrrrwwwk',
    'kwwwrrrrwwwk',
    '.kwwwwwwwwk.',
    '..kkkkkkkk..',
    '............',
  ],
  nuke_missile: [
    '....koyk....',
    '...koyyok...',
    '...koYYok...',
    '..krrkkrrk..',
    '..krkkkkrrk.',
    '..kddddddk..',
    '..kdyyyydk..',
    '..kdykkyyk..',
    '..kddddddk..',
    '..kmmmmmmk..',
    '..kmwmmwmk..',
    '..kmmmmmmk..',
    '..kmmmmmmk..',
    '..kddddddk..',
    '..krrddrrk..',
    '...krrrrk...',
    '...krrrrk...',
    '....krrk....',
    '....krrk....',
    '.....kk.....',
  ],
  // === PIXEL ART BOSSES ===
  boss_titan: [
    '....kkkkkk........',
    '..kkaammmmaak.....',
    '.kaAAzzzzzzAAak...',
    'kaAzzzzZZZZzzAak..',
    'kaAzZZzzzzZZzAak..',
    'kAAzZzzxxzzZzAAk..',
    'kAAzzzzrrzzzzAAk..',
    'kAAzzzrryrzzzAAk..',
    'kAAzzzzrrzzzzAAk..',
    'kAAzZzzxxzzZzAAk..',
    'kaAzZZzzzzZZzAak..',
    'kaAzzzzZZZZzzAak..',
    '.kaAAzzzzzzAAak...',
    '..kkaammmmaak.....',
    '....kkkkkkkk......',
  ],
  boss_serpent_head: [
    '..kkkkkkk.........',
    '.kZZZZZZZkk.......',
    'kZZzzzzzzzZkk.....',
    'kZzsszzzzzttZkk...',
    'kZzzwzzzzztttwwk..',
    'kZzzzzzzzzzzzzzktt',
    'kZzzzzzzzzzzzzzktt',
    'kZzzwzzzzztttwwk..',
    'kZzsszzzzzttZkk...',
    'kZZzzzzzzzZkk.....',
    '.kZZZZZZZkk.......',
    '..kkkkkkk.........',
  ],
  boss_serpent_seg: [
    '..kkkkkkkk..',
    '.kllllllllk.',
    'klZZZZZZZZlk',
    'klZzzzzzzZlk',
    'klZzsssszZlk',
    'klZzsssszZlk',
    'klZzzzzzzZlk',
    'klZZZZZZZZlk',
    '.kllllllllk.',
    '..kkkkkkkk..',
  ],
  // === PIXEL ART BUILDINGS & JUNGLE TREES ===
  building_city_0: [
    'TTTTTTTTTTTTTTTTTTTT',
    'TttttttttttttttttttT',
    'TtRRRRRRRRRRRRRRRRtT',
    'TtRrrrrrrrrrrrrrrRtT',
    'TtRrAAArRRrrrAAArRtT',
    'TtRrAaArRRrrrAaArRtT',
    'TtRrAAArRRrrrAAArRtT',
    'TtRrrrrrrrrrrrrrrRtT',
    'TtRrrCCCrRRRrrrryRtT',
    'TtRrrCcCrRRRrrryyRtT',
    'TtRrrCCCrRRRrrrryRtT',
    'TtRrrrrrrrrrrrrrrRtT',
    'TtRRRRRRRRRRRRRRRRtT',
    'TttttttttttttttttttT',
    'RRRRRRRRRRRRRRRRRRRR',
  ],
  building_city_1: [
    'TTTTTTTTTTTTTTTTTTTT',
    'TbbbbbbbbbbbbbbbbbbT',
    'TbBBBBBBBBBBBBBBBBbT',
    'TbBbbbbbbbbbbbbbbBbT',
    'TbBbyybbbbbbbbyybBbT',
    'TbBbybRRRRRRRRbybBbT',
    'TbBbbRrrrrrrrrRbbBbT',
    'TbBbbRrAArrAArRbbBbT',
    'TbBbbRrAArrAArRbbBbT',
    'TbBbbRrrrrrrrrRbbBbT',
    'TbBbybRRRRRRRRbybBbT',
    'TbBbyybbbbbbbbyybBbT',
    'TbBBBBBBBBBBBBBBBBbT',
    'TttttttttttttttttttT',
    'RRRRRRRRRRRRRRRRRRRR',
  ],
  building_city_2: [
    'TTTTTTTTTTTTTTTTTTTT',
    'TttttttttttttttttttT',
    'TtRRRRRRRRRRRRRRRRtT',
    'TtRrCCCCrrrrCCCCrRtT',
    'TtRrCccCrrrrCccCrRtT',
    'TtRrCCCCrrrrCCCCrRtT',
    'TtRrrrrrrrrrrrrrrRtT',
    'TtRrAAAArrrrrAAArRtT',
    'TtRrAaAarrrrrAaArRtT',
    'TtRrAAAArrrrrAAArRtT',
    'TtRrrrrrrrrrrrrrrRtT',
    'TtRRRRRRRRRRRRRRRRtT',
    'TttttttttttttttttttT',
    'RRRRRRRRRRRRRRRRRRRR',
  ],
  building_city_3: [
    'TTTTTTTTTTTTTTTTTTTT',
    'TttttttttttttttttttT',
    'TtRrrrrrrrrrrrrrrRtT',
    'TtRrrBBBBBBBBBBrrRtT',
    'TtRrrBrrrrrrrrBrrRtT',
    'TtRrrBrryyyyrrBrrRtT',
    'TtRrrBrryrryrrBrrRtT',
    'TtRrrBrryyyyrrBrrRtT',
    'TtRrrBrryrryrrBrrRtT',
    'TtRrrBrrrrrrrrBrrRtT',
    'TtRrrBBBBBBBBBBrrRtT',
    'TtRrrrrrrrrrrrrrrRtT',
    'TttttttttttttttttttT',
    'RRRRRRRRRRRRRRRRRRRR',
  ],
  building_snow_0: [
    'nnnnnnnnnnnnnnnnnnnn',
    'nNNNNNNNNNNNNNNNNNNn',
    'nNnnnnnnnnnnnnnnnnNn',
    'nNnniiinnnnnnnattNnN',
    'nNnniinnnnnnnnaTTNnN',
    'nNnnnnnnnnnnnnattNnN',
    'nNnnnnNNNNNNNNnnnnNn',
    'nNnnnNnnnnnnnnNnnnNn',
    'nNnnnNnnniiinnNnnnNn',
    'nNnnnNnnnnnnnnNnnnNn',
    'nNnnnnNNNNNNNNnnnnNn',
    'nNNNNNNNNNNNNNNNNNNn',
    'NNNNNNNNNNNNNNNNNNNN',
    'TTTTTTTTTTTTTTTTTTTT',
  ],
  building_snow_1: [
    'nnnnnnnnnnnnnnnnnnnn',
    'nNNNNNNNNNNNNNNNNNNn',
    'nNnTTTTTTTTTTTTTTnNn',
    'nNnTnnnnnnnnnnnnTnNn',
    'nNnTniiinnnattnnTnNn',
    'nNnTniinnnnaTTnnTnNn',
    'nNnTnnnnnnnattonTnNn',
    'nNnTnnnnnnnnnnnnTnNn',
    'nNnTTTTTTTTTTTTTTnNn',
    'nNnnnnnnnnnnnnnnnnNn',
    'nNNNNNNNNNNNNNNNNNNn',
    'NNNNNNNNNNNNNNNNNNNN',
    'TTTTTTTTTTTTTTTTTTTT',
  ],
  tree_jungle: [
    '....kkkk....kkkk....',
    '..kkDDDDkkkkDDDDkk..',
    '.kDDddddddddddddDDk.',
    'kDDddLLLLLLLLLLddDDk',
    'kDdLLllllllllllLLdDk',
    'kDdLllfllllllfllLdDk',
    'kDdLllllllllllllLdDk',
    'kDdLLllDDDDDDllLLdDk',
    'kDDddLDDttttDDLddDDk',
    'kDdLLllDDDDDDllLLdDk',
    'kDdLllllflllllllLdDk',
    'kDdLLllllllllllLLdDk',
    '.kDDddLLLLLLLLddDDk.',
    '..kkDDDDddddDDDDkk..',
    '....kkkkDDDDkkkk....',
    '........kkkk........',
  ],
};

const spriteCache = new Map();

function getPixelSprite(key, flash = false) {
  const cacheKey = flash ? `${key}_flash` : key;
  if (spriteCache.has(cacheKey)) {
    return spriteCache.get(cacheKey);
  }

  const map = SPRITE_MAPS[key];
  if (!map) return null;

  const h = map.length;
  const w = map[0].length;
  const palKey = key.startsWith('tank')
    ? 'tank'
    : key.startsWith('icon_') || key === 'nuke_missile'
    ? 'icon'
    : key.startsWith('building_city')
    ? 'building_city'
    : key.startsWith('building_snow')
    ? 'building_snow'
    : key.startsWith('boss_serpent')
    ? 'boss_serpent'
    : key.replace(/_w[01]$/, '');
  const palette = { ...SPRITE_PALETTES.common, ...(SPRITE_PALETTES[palKey] || {}) };

  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const sctx = c.getContext('2d');

  for (let y = 0; y < h; y++) {
    const row = map[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      const color = palette[ch];
      if (!color) continue;
      sctx.fillStyle = flash ? (ch === 'k' ? '#fde047' : '#ffffff') : color;
      sctx.fillRect(x, y, 1, 1);
    }
  }

  spriteCache.set(cacheKey, c);
  return c;
}

const CHARACTER_DEFS = {
  male: {
    id: 'male',
    name: '택티컬 가이',
    tag: 'SURVIVOR',
    desc: '전술 조끼와 군모로 무장한 베테랑 생존자',
    accent: '#38bdf8',
  },
  female: {
    id: 'female',
    name: '스카우트 걸',
    tag: 'RUNNER',
    desc: '전술 고글과 포니테일이 돋보이는 민첩한 정찰병',
    accent: '#f43f5e',
  },
  cat: {
    id: 'cat',
    name: '전투 고양이',
    tag: 'MEOW OPS',
    desc: '뾰족한 귀와 스카프를 두른 용감한 치즈냥이',
    accent: '#f59e0b',
  },
};
