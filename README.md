# 모션 실습실 — 코드 모션그래픽 3단계 강의 사이트

## 페이지
| 파일 | 내용 |
|---|---|
| `index.html` | 홈: 단계 지도, 진행률, AI 열기 |
| `intro.html` | 도입: AI 영상 3가지 방식 → 코드 모션 → VLAB 시연 |
| `step1.html` | 1단계: 기획 인터뷰(5문항) → 비주얼 → 모션 → 첫 작품 |
| `step2.html` | 2단계: 효과 22개 갤러리 (3개 적용 시 3단계 열림) |
| `step3.html` | 3단계: 갈래(A 글자만 / B 무료 이미지 / C 내 상품) → 효과 3개 → 조립 프롬프트 → 점검 → 녹화 |
| `export-remotion.html` | 영상 내보내기: Remotion으로 mp4 렌더 7단계 (Node.js 설치 → 프로젝트 → AI 변환 → 렌더 → 배경음악) |
| `photo-tool.html` | 사진 끼우기 도우미 (AI 코드의 photo1~4.jpg 자리에 내 사진) |
| `resources.html` | 자료실 |

## 강사가 바꾸는 곳
- **문구·프롬프트·효과 목록·추천 세트·점검표** → `assets/js/content.js` 한 파일
- **패들렛 주소** → `content.js` 맨 위 `PADLET: ''` 에 주소 넣기 (비우면 버튼 숨김)
- **2단계 효과 샘플 22개** → `examples/fx.html?n=01` ~ `22` 에 **VLAB 브랜드(색·문구)로 만든 코드 예시**가 들어 있어 영상 파일이 필요 없어요. 카드와 팝업에서 계속 반복 재생돼요.
  - 문구·색·움직임을 바꾸려면 `examples/fx.html` 의 해당 번호 함수만 고치면 돼요.
  - 끝 화면에서 멈춰 보려면 주소 끝에 `&still` (예: `examples/fx.html?n=06&still`)
- **3단계 완성 예시 영상** → `videos/example_a.mp4`(웃음 힐링 토크쇼) · `example_b.mp4`(제일사진영상학원) · `example_c.mp4`(쿡앤쿡)

## 배포 (GitHub Pages)
이 `motion-lab` 폴더를 저장소에 통째로 올리면 `https://<아이디>.github.io/<저장소>/motion-lab/` 로 열립니다.
`example_a.mp4`가 약 35MB라 링크로 열 때 느릴 수 있어요. 가능하면 10MB 이하로 줄여 다시 넣으세요.

## 저장
수강생의 체크·선택값은 각자 브라우저에만 저장됩니다(서버 없음). 하단 「처음부터 다시」로 지울 수 있어요.
