---
name: Solstice
colors:
  surface: '#FAF6ED'
  surface-bright: '#FFFCF6'
  surface-variant: '#F2E8D6'
  on-surface: '#2D211C'
  on-surface-variant: '#504138'
  text-muted: '#706055'
  divider-subtle: '#D9CBB8'
  primary: '#C53216'
  on-primary: '#FFFBF4'
  primary-hover: '#AB260D'
  inverse-surface: '#3B291D'
  inverse-on-surface: '#FAF6ED'
  focus: '#9D320A'
typography:
  display-lg:
    fontFamily: Yeseva One, Noto Serif KR
    fontSize: 48px
    lineHeight: '1.3'
  display-lg-mobile:
    fontFamily: Yeseva One, Noto Serif KR
    fontSize: 32px
  body-md:
    fontFamily: Archivo, Pretendard Variable
    fontSize: 16px
    lineHeight: '1.65'
  caption:
    fontFamily: Archivo, Pretendard Variable
    fontSize: 14px
spacing:
  unit: 4px
  max-width: 1248px
  margin-desktop: 64px
  margin-tablet: 24px
  margin-mobile: 16px
---

# Your Future 디자인 가이드

## 공통 화면

상단 메뉴의 순서는 계산기, 연금 가이드, 계산 근거, 업데이트로 통일한다.
현재 페이지 링크에 `aria-current="page"`를 지정해 글자색과 밑줄로 위치를 표시한다.
화면 너비가 44rem 이하일 때는 로고 아래에 네 메뉴를 한 줄로 배치한다.

크림색 바탕에 짙은 갈색 본문을 배치하고 주홍색으로 주요 행동과 비교할 수치를 강조한다.
숫자는 고정 폭 숫자 글리프를 사용하고 금액과 단위는 함께 표시한다.
버튼과 링크에는 키보드 초점 표시를 유지한다. 동작 줄이기 설정을 따른다.

## 화면별 구성

- 계산기에서 반원 눈금은 현재 나이부터 연금 수령 시작까지 남은 기간을 나타낸다. 수령 나이와 남은 기간은 계산기와 같은 함수로 구한다. 좁은 화면에서는 눈금 아래에 입력란과 계산 버튼을 배치한다.
- 연금 가이드에서 기금 적립금과 누적 운용수익금을 구분한다. 막대그래프의 연도별 수치는 연도 선택과 표에서도 확인할 수 있다.
- 계산 근거에서 산식과 적용 기준을 짙은 갈색 영역에 묶고, 가정별 설명과 원자료 링크를 이어서 배치한다.
- 업데이트 페이지에는 통계 자료를 추가하거나 갱신한 기록만 최신순으로 표시한다. 같은 날의 자료는 한 항목으로 묶는다. 가장 오래된 항목은 ‘최초 등록’으로 표시한다. 날짜와 주요 변경 내용은 항상 보여주고, 통계표와 원자료는 펼쳐서 확인할 수 있게 한다.

## 스타일 파일

`assets/fonts.css`와 `utilities.css` 다음에 `workspace.css`를 불러오고 마지막으로 페이지 이름과 같은 CSS 파일을 연결한다.
`workspace.css`는 공통 색상과 크기를 정의한 `tokens.css`와 기본 요소 스타일인 `base.css`를 가져온다.
서체 파일과 사용 허가 문서는 `assets/fonts/`에 있다.
공유 이미지 `docs/preview.png`는 1200 × 630 화면에서 계산기를 처음 열었을 때의 모습이다.
