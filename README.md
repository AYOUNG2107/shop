# 바람상점

## 소개

바람상점은 상품 목록을 보고, 상품을 검색하고, 장바구니를 이용하는 교육용 쇼핑몰입니다. 실제 결제 기능은 없으며 개인정보를 저장하지 않습니다.

## 파일 역할

| 파일 | 역할 |
| --- | --- |
| `.env.example` | 환경 변수 예시입니다. 실제 비밀값은 넣지 않습니다. |
| `.github/copilot-instructions.md` | 프로젝트 작업 규칙과 Copilot 안내입니다. |
| `.github/workflows/ci.yml` | GitHub Actions에서 테스트하고, `main`에 올릴 때 GitHub Pages에 배포합니다. |
| `.gitignore` | Git에 올리지 않을 파일과 폴더를 정합니다. |
| `README.md` | 프로젝트 소개와 실행 방법을 안내합니다. |
| `app.js` | 상품과 장바구니 화면을 표시하고 사용자 입력을 처리합니다. |
| `cart.js` | 장바구니 변경, 수량 확인, 합계와 배송비 계산을 담당합니다. |
| `cd shop` | Git 커밋 로그 출력이 저장된 파일입니다. |
| `docs/비밀값_점검표.md` | 비밀값을 확인하는 점검표입니다. |
| `docs/장애보고서_v2.md` | 장바구니 수량 입력 장애 사례를 기록합니다. |
| `images/mug_photo.png` | 머그컵 상품 사진입니다. |
| `images/note_photo..png` | 노트 상품 사진입니다. |
| `images/pouch_photo.png` | 파우치 상품 사진입니다. |
| `index.html` | 쇼핑몰 화면의 HTML 구조입니다. |
| `package.json` | 프로젝트 정보와 `npm start`, `npm test` 명령을 담고 있습니다. |
| `products.json` | 상품 이름과 가격 정보를 담고 있습니다. |
| `search.js` | 상품 검색을 처리합니다. |
| `storage.js` | 브라우저 저장 공간에 장바구니를 저장하고 불러옵니다. |
| `style.css` | 쇼핑몰 화면의 디자인을 정합니다. |
| `tests/cart.test.mjs` | 장바구니와 가격 계산을 시험합니다. |
| `tests/search.test.mjs` | 상품 검색을 시험합니다. |
| `tests/storage.test.mjs` | 장바구니 저장과 불러오기를 시험합니다. |

## 준비

- Windows
- Visual Studio Code(VS Code)
- Node.js 22 이상
- Git

## 실행

VS Code Copilot에게 다음과 같이 요청합니다.

> 이 쇼핑몰을 내 컴퓨터에서 볼 수 있게 띄워 줘

또는 VS Code 터미널에서 다음 명령을 실행하고, 터미널에 표시된 로컬 서버 주소를 엽니다.

```powershell
npm start
```

`index.html`을 더블클릭해서 열지 마세요.

## 테스트

PowerShell에서 실행합니다.

```powershell
npm test
```

PowerShell에서 `npm test`가 막히면 다음 명령을 사용합니다.

```powershell
npm.cmd test
```

테스트는 모두 20개입니다.

## 배포

이 저장소의 `.github/workflows`에는 Azure Static Web Apps 배포 파일이 없습니다. 현재 있는 `ci.yml`은 `main`에 올릴 때 GitHub Pages에 배포합니다.

Azure Static Web Apps 설정은 배포 파일에서 확인할 수 없어 다음 값은 확인이 필요합니다.

| 설정 | 값 |
| --- | --- |
| 앱 위치 (`app_location`) | 확인 필요 |
| 출력 위치 (`output_location`) | 확인 필요 |
| 앱 빌드 건너뛰기 (`skip_app_build`) | 확인 필요 |
| 배포 주소 | 【여기에 내 배포 주소】 |

## 장애 사례

[장애 보고서 v2](docs/장애보고서_v2.md)

## 한계

실제 결제, 회원 기능, 주문 접수 기능은 없습니다. 브라우저에 표시되는 합계는 보여 주기용입니다. 실제 서비스에서는 서버에서 금액을 다시 계산해야 합니다.
