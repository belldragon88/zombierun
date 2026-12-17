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
  jjwfly: {
    'h': '#1e293b', // 다크 헤어
    'c': '#0f172a', // 블랙 탱크탑/벨트
    'C': '#334155', // 탱크탑 하이라이트
    'm': '#b97a56', // 근육 음영
    'v': '#38bdf8', // 선글라스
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
  zombie_carrier: {
    'p': '#a3e635', // 부풀어오른 포자 주머니
    'P': '#4d7c0f', // 포자 음영
    'o': '#fb923c', // 발광 주황 포자 핵
    'z': '#65a30d', // 숙주 피부
    'Z': '#365314', // 어두운 피부
    'e': '#fde047', // 눈
  },
  zombie_mini: {
    'z': '#bef264', // 작은 유충 피부
    'Z': '#4d7c0f', // 음영
    'e': '#ef4444', // 눈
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
  humvee: {
    'a': '#4d7c0f', // 군용 올리브그린 장갑
    'A': '#365314', // 어두운 장갑
    'l': '#84cc16', // 라임 하이라이트
    't': '#1e293b', // 타이어/범퍼
    'i': '#38bdf8', // 방탄 유리
    'm': '#94a3b8', // 루프 기관총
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
  jjwfly: [
    '....kkkkkk......',
    '..kksssssskk....',
    '.kSSssmmssSSk...',
    '.kSSscCCcsSSk...',
    'kssrcchhhcsssk..',
    'kSsrccvhhhsssk..',
    'kSSrccvhhhsvvk..',
    'kSSrcchhhhsssk..',
    'kSSrccvhhhsvvk..',
    'kSsrccvhhhsssk..',
    'kssrcchhhcsssk..',
    '.kSSscCCcsSSk...',
    '.kSSssmmssSSk...',
    '..kksssssskk....',
    '....kkkkkk......',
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
  zombie_carrier_w0: [
    '....kkkkkkkk....',
    '..kkPPPPPPPPkk..',
    '.kPPppoooopppPk.',
    'kPPppoooooooppPk',
    'kPppooPPPPoopppk',
    'kPppooPPPPoozzek',
    'kPppppppppppzzzk',
    'kPppooPPPPoozzzk',
    'kPppooPPPPoozzek',
    'kPPppoooooooppPk',
    '.kPPppoooopppPk.',
    '..kkPPPPPPPPkk..',
    '....kkkkkkkk....',
    '................',
  ],
  zombie_carrier_w1: [
    '...kkkkkkkkkk...',
    '.kkPPPPPPPPPPkk.',
    'kPPpppooooppppPk',
    'kPpppooooooopppk',
    'kPppooPPPPoozzek',
    'kPppooPPPPoozzzk',
    'kPppppppppppzzzk',
    'kPppooPPPPoozzek',
    'kPpppooooooopppk',
    'kPPpppooooppppPk',
    '.kkPPPPPPPPPPkk.',
    '...kkkkkkkkkk...',
    '................',
    '................',
  ],
  zombie_mini_w0: [
    '..kkkkkk..',
    '.kZZZZzzk.',
    'kZZzzzezzk',
    'kZZzzzzzzk',
    '.kZZzzezk.',
    '..kkkkkk..',
  ],
  zombie_mini_w1: [
    '..kkkkkk..',
    '.kZZZZzzk.',
    'kZZzzzezzk',
    'kZZzzzzzzk',
    '.kZZzzezk.',
    '..kkkkkk..',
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
  humvee: [
    '..kkk........kkk..',
    '.ktttkkkkkkkktttk.',
    'kAAAAAAAAAAAAAAAAk',
    'kAaaaaaiiiiaaaaaAk',
    'kAaaaaiimmmiiaaaAk',
    'kAaaaaammmmmaammkk',
    'kAaaaaiimmmiiaaaAk',
    'kAaaaaaiiiiaaaaaAk',
    'kAAAAAAAAAAAAAAAAk',
    '.ktttkkkkkkkktttk.',
    '..kkk........kkk..',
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
  jjwfly: {
    id: 'jjwfly',
    name: 'JJWFLY',
    tag: 'HIDDEN HERO',
    desc: '근육질 상체로 쌍기관총을 난사하는 전설의 코만도',
    accent: '#facc15',
  },
};

// === HIGH-RESOLUTION (96x96) INTUITIVE ITEM ICON CACHE ===
const hiResIconCache = new Map();

function getHiResItemIcon(sub) {
  if (hiResIconCache.has(sub)) return hiResIconCache.get(sub);

  const S = 96;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const outline = (lw = 6) => {
    g.strokeStyle = '#090d16';
    g.lineWidth = lw;
    g.stroke();
  };

  if (sub === 'shotgun' || sub === 'double_shotgun') {
    g.save();
    g.translate(48, 48);
    g.rotate(-0.45);
    // Wood stock
    g.fillStyle = '#b45309';
    g.beginPath();
    g.moveTo(-36, 4);
    g.lineTo(-14, -4);
    g.lineTo(-12, 8);
    g.lineTo(-34, 18);
    g.closePath();
    outline(7);
    g.fill();
    // Barrels
    g.fillStyle = '#cbd5e1';
    if (sub === 'double_shotgun') {
      g.fillRect(-14, -10, 50, 7);
      g.strokeRect(-14, -10, 50, 7);
      g.fillRect(-14, -1, 50, 7);
      g.strokeRect(-14, -1, 50, 7);
    } else {
      g.fillRect(-14, -7, 50, 9);
      g.strokeRect(-14, -7, 50, 9);
      // Pump grip
      g.fillStyle = '#92400e';
      g.fillRect(2, 2, 18, 7);
      g.strokeRect(2, 2, 18, 7);
    }
    g.restore();
    if (sub === 'double_shotgun') {
      g.font = '900 24px sans-serif';
      g.textAlign = 'right';
      g.textBaseline = 'bottom';
      g.strokeStyle = '#090d16';
      g.lineWidth = 6;
      g.strokeText('x2', 88, 90);
      g.fillStyle = '#fb923c';
      g.fillText('x2', 88, 90);
    }
  } else if (sub === 'gatling') {
    g.save();
    g.translate(48, 48);
    g.rotate(-0.35);
    // Ammo drum
    g.fillStyle = '#ca8a04';
    g.beginPath();
    g.arc(-16, 12, 14, 0, Math.PI * 2);
    outline(6);
    g.fill();
    // Body
    g.fillStyle = '#334155';
    g.fillRect(-28, -10, 28, 20);
    g.strokeStyle = '#090d16';
    g.lineWidth = 5;
    g.strokeRect(-28, -10, 28, 20);
    // 3 visible rotating barrels
    g.fillStyle = '#e2e8f0';
    for (const by of [-8, -1, 6]) {
      g.fillRect(0, by, 38, 5);
      g.strokeRect(0, by, 38, 5);
    }
    g.fillStyle = '#facc15';
    g.fillRect(24, -10, 6, 22);
    g.restore();
  } else if (sub === 'plasma') {
    g.save();
    g.translate(48, 48);
    g.rotate(-0.35);
    g.fillStyle = '#1e293b';
    g.fillRect(-34, -8, 56, 18);
    g.strokeStyle = '#090d16';
    g.lineWidth = 6;
    g.strokeRect(-34, -8, 56, 18);
    // Glowing plasma core
    const grad = g.createRadialGradient(4, 0, 2, 4, 0, 18);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, '#38bdf8');
    grad.addColorStop(1, '#0284c7');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(4, 0, 13, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#7dd3fc';
    g.fillRect(20, -4, 18, 8);
    g.restore();
  } else if (sub === 'chain_lightning') {
    g.fillStyle = '#c4b5fd';
    g.beginPath();
    g.moveTo(56, 10);
    g.lineTo(26, 50);
    g.lineTo(46, 50);
    g.lineTo(36, 86);
    g.lineTo(72, 42);
    g.lineTo(52, 42);
    g.closePath();
    outline(8);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(53, 18);
    g.lineTo(34, 46);
    g.lineTo(48, 46);
    g.lineTo(42, 74);
    g.lineTo(64, 45);
    g.lineTo(50, 45);
    g.closePath();
    g.fill();
  } else if (sub === 'flamethrower') {
    // Red/orange fuel tank + nozzle + bright flame
    g.fillStyle = '#ea580c';
    g.fillRect(14, 34, 22, 36);
    g.strokeStyle = '#090d16';
    g.lineWidth = 5;
    g.strokeRect(14, 34, 22, 36);
    g.fillStyle = '#94a3b8';
    g.fillRect(34, 42, 28, 10);
    g.strokeRect(34, 42, 28, 10);
    // Flame
    g.fillStyle = '#f97316';
    g.beginPath();
    g.moveTo(60, 46);
    g.quadraticCurveTo(78, 16, 84, 36);
    g.quadraticCurveTo(90, 56, 62, 58);
    g.closePath();
    outline(6);
    g.fill();
    g.fillStyle = '#fef08a';
    g.beginPath();
    g.arc(70, 44, 7, 0, Math.PI * 2);
    g.fill();
  } else if (sub === 'rocket') {
    g.save();
    g.translate(48, 48);
    g.rotate(-0.6);
    // Launcher tube
    g.fillStyle = '#4d7c0f';
    g.fillRect(-32, -8, 46, 16);
    g.strokeStyle = '#090d16';
    g.lineWidth = 5;
    g.strokeRect(-32, -8, 46, 16);
    // Red warhead nose
    g.fillStyle = '#ef4444';
    g.beginPath();
    g.moveTo(14, -12);
    g.lineTo(40, 0);
    g.lineTo(14, 12);
    g.closePath();
    outline(6);
    g.fill();
    g.restore();
  } else if (sub === 'railgun') {
    g.save();
    g.translate(48, 48);
    g.rotate(-0.35);
    g.fillStyle = '#1e293b';
    g.fillRect(-34, -10, 40, 20);
    g.strokeStyle = '#090d16';
    g.lineWidth = 5;
    g.strokeRect(-34, -10, 40, 20);
    // Twin magnetic rails
    g.fillStyle = '#38bdf8';
    g.fillRect(6, -11, 34, 6);
    g.fillRect(6, 5, 34, 6);
    // Beam core
    g.fillStyle = '#ffffff';
    g.fillRect(8, -2.5, 34, 5);
    g.restore();
  } else if (sub === 'horse') {
    // Clear side profile of horse head & mane
    g.fillStyle = '#b45309';
    g.beginPath();
    g.moveTo(24, 78);
    g.lineTo(28, 44);
    g.lineTo(38, 22);
    g.lineTo(46, 12);
    g.lineTo(54, 24);
    g.lineTo(76, 36);
    g.lineTo(74, 48);
    g.lineTo(54, 48);
    g.lineTo(52, 78);
    g.closePath();
    outline(7);
    g.fill();
    g.fillStyle = '#fcd34d';
    g.fillRect(26, 26, 8, 26);
    g.fillStyle = '#090d16';
    g.beginPath();
    g.arc(54, 30, 3.5, 0, Math.PI * 2);
    g.fill();
  } else if (sub === 'car') {
    // Clear front-3/4 or top-down sports car
    g.fillStyle = '#2563eb';
    g.beginPath();
    g.roundRect(14, 30, 68, 36, 10);
    outline(7);
    g.fill();
    g.fillStyle = '#93c5fd';
    g.fillRect(28, 36, 36, 24);
    g.fillStyle = '#facc15';
    g.fillRect(74, 34, 6, 8);
    g.fillRect(74, 54, 6, 8);
    g.fillStyle = '#0f172a';
    g.fillRect(20, 24, 14, 6);
    g.fillRect(62, 24, 14, 6);
    g.fillRect(20, 66, 14, 6);
    g.fillRect(62, 66, 14, 6);
  } else if (sub === 'tank') {
    // Treads + green hull + turret + long cannon
    g.fillStyle = '#1e293b';
    g.fillRect(14, 22, 60, 12);
    g.fillRect(14, 62, 60, 12);
    g.fillStyle = '#4d7c0f';
    g.fillRect(18, 28, 52, 40);
    g.strokeStyle = '#090d16';
    g.lineWidth = 5;
    g.strokeRect(18, 28, 52, 40);
    g.fillStyle = '#84cc16';
    g.beginPath();
    g.arc(42, 48, 15, 0, Math.PI * 2);
    outline(5);
    g.fill();
    g.fillStyle = '#cbd5e1';
    g.fillRect(52, 43, 34, 10);
    g.strokeRect(52, 43, 34, 10);
  } else if (sub === 'drone' || sub === 'rocket_drone' || sub === 'lightning_drone') {
    const accent = sub === 'rocket_drone' ? '#fb923c' : sub === 'lightning_drone' ? '#a78bfa' : '#38bdf8';
    // X-frame arms
    g.strokeStyle = '#090d16';
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(22, 22); g.lineTo(74, 74);
    g.moveTo(74, 22); g.lineTo(22, 74);
    g.stroke();
    g.strokeStyle = '#94a3b8';
    g.lineWidth = 5;
    g.stroke();
    // 4 spinning rotor rings
    for (const [rx, ry] of [[22, 22], [74, 22], [22, 74], [74, 74]]) {
      g.strokeStyle = accent;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(rx, ry, 11, 0, Math.PI * 2);
      g.stroke();
    }
    // Center core
    g.fillStyle = '#1e293b';
    g.beginPath();
    g.arc(48, 48, 15, 0, Math.PI * 2);
    outline(5);
    g.fill();
    g.fillStyle = accent;
    g.beginPath();
    g.arc(48, 48, 7, 0, Math.PI * 2);
    g.fill();
  } else if (sub === 'scope') {
    // Clear sniper scope / lens
    g.save();
    g.translate(48, 48);
    g.rotate(-0.45);
    g.fillStyle = '#334155';
    g.fillRect(-34, -8, 44, 16);
    g.strokeStyle = '#090d16';
    g.lineWidth = 5;
    g.strokeRect(-34, -8, 44, 16);
    g.fillStyle = '#1e293b';
    g.fillRect(8, -14, 24, 28);
    g.strokeRect(8, -14, 24, 28);
    g.fillStyle = '#38bdf8';
    g.beginPath();
    g.arc(24, 0, 10, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(26, -3, 3, 0, Math.PI * 2);
    g.fill();
    g.restore();
  } else if (sub === 'specops') {
    // Green tactical military helmet + goggles
    g.fillStyle = '#4d7c0f';
    g.beginPath();
    g.arc(48, 48, 26, Math.PI, 0);
    g.lineTo(74, 62);
    g.lineTo(22, 62);
    g.closePath();
    outline(7);
    g.fill();
    g.fillStyle = '#38bdf8';
    g.fillRect(28, 46, 40, 13);
    g.strokeStyle = '#090d16';
    g.lineWidth = 4;
    g.strokeRect(28, 46, 40, 13);
  } else if (sub === 'bomb') {
    // Classic round black bomb + lit fuse
    g.strokeStyle = '#d97706';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(54, 28);
    g.quadraticCurveTo(64, 14, 76, 18);
    g.stroke();
    g.fillStyle = '#fde047';
    g.beginPath();
    g.arc(76, 18, 8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1e293b';
    g.beginPath();
    g.arc(46, 54, 26, 0, Math.PI * 2);
    outline(7);
    g.fill();
    g.fillStyle = '#94a3b8';
    g.beginPath();
    g.arc(36, 44, 6, 0, Math.PI * 2);
    g.fill();
  } else if (sub === 'nuke') {
    // Classic unmistakable Radiation Trefoil!
    g.fillStyle = '#facc15';
    g.beginPath();
    g.arc(48, 48, 36, 0, Math.PI * 2);
    outline(7);
    g.fill();
    g.fillStyle = '#090d16';
    for (let i = 0; i < 3; i++) {
      const a0 = -Math.PI / 2 + (i * Math.PI * 2) / 3 - 0.52;
      const a1 = a0 + 1.04;
      g.beginPath();
      g.moveTo(48, 48);
      g.arc(48, 48, 28, a0, a1);
      g.closePath();
      g.fill();
    }
    g.fillStyle = '#facc15';
    g.beginPath();
    g.arc(48, 48, 10, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#090d16';
    g.beginPath();
    g.arc(48, 48, 6, 0, Math.PI * 2);
    g.fill();
  } else if (sub === 'cooldown') {
    // Crisp 6-pointed Snowflake
    g.strokeStyle = '#090d16';
    g.lineWidth = 11;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      g.beginPath();
      g.moveTo(48 - Math.cos(a) * 30, 48 - Math.sin(a) * 30);
      g.lineTo(48 + Math.cos(a) * 30, 48 + Math.sin(a) * 30);
      g.stroke();
    }
    g.strokeStyle = '#67e8f9';
    g.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      g.beginPath();
      g.moveTo(48 - Math.cos(a) * 30, 48 - Math.sin(a) * 30);
      g.lineTo(48 + Math.cos(a) * 30, 48 + Math.sin(a) * 30);
      g.stroke();
    }
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(48, 48, 7, 0, Math.PI * 2);
    g.fill();
  } else if (sub === 'armor') {
    // Clear blue Tactical Armor Vest
    g.fillStyle = '#2563eb';
    g.beginPath();
    g.moveTo(24, 20);
    g.lineTo(38, 20);
    g.lineTo(42, 30);
    g.lineTo(54, 30);
    g.lineTo(58, 20);
    g.lineTo(72, 20);
    g.lineTo(76, 44);
    g.lineTo(68, 48);
    g.lineTo(68, 78);
    g.lineTo(28, 78);
    g.lineTo(28, 48);
    g.lineTo(20, 44);
    g.closePath();
    outline(7);
    g.fill();
    g.fillStyle = '#93c5fd';
    g.fillRect(36, 40, 24, 24);
  } else if (sub === 'repair') {
    // Crisp silver Wrench
    g.save();
    g.translate(48, 48);
    g.rotate(-0.78);
    g.fillStyle = '#cbd5e1';
    g.fillRect(-7, -20, 14, 52);
    g.strokeStyle = '#090d16';
    g.lineWidth = 5;
    g.strokeRect(-7, -20, 14, 52);
    g.beginPath();
    g.arc(0, -24, 15, 0.6, Math.PI * 2 - 0.6);
    outline(5);
    g.fill();
    g.restore();
  } else if (sub === 'ally') {
    // First-Aid Cross badge
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(48, 48, 30, 0, Math.PI * 2);
    outline(6);
    g.fill();
    g.fillStyle = '#ef4444';
    g.fillRect(40, 26, 16, 44);
    g.fillRect(26, 40, 44, 16);
  }

  hiResIconCache.set(sub, c);
  return c;
}
