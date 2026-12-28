# 게임 프로토타입

`멤버폴더/게임폴더/index.html`을 넣고 push하면 사이트와 게임 목록이 자동으로 갱신됩니다.

## 처음 한 번만

1. GitHub Desktop에서 **File → Add local repository**로 이 폴더를 고르고, 안내에 따라 저장소를 만듭니다.
2. **Publish repository**를 누릅니다. 무료 플랜이라면 **Keep this code private** 체크를 해제합니다.
3. GitHub 웹의 저장소에서 **Settings → Pages → Source**를 **GitHub Actions**로 바꿉니다.
4. **Actions → 배포 → Run workflow**를 누릅니다. 2번 직후의 첫 자동 배포는 Pages가 꺼져 있어 실패할 수 있는데, 이 실행이 성공하면 됩니다.
5. **Settings → Collaborators**에서 팀원을 초대합니다.
6. `member-a`, `member-b` 폴더 이름을 각자 이름으로 바꿉니다.

주소: `https://<GitHub아이디>.github.io/<저장소이름>/`

## 새 게임 추가

1. `_template` 폴더를 자기 폴더 안에 복사하고 이름을 바꿉니다. 예: `member-a/jump-game`
2. `index.html`의 `<title>`과 `description`을 고칩니다. 이 내용이 목록에 나옵니다.
3. 대표 이미지를 `cover.png`(또는 jpg, webp, gif)로 게임 폴더에 넣습니다. 16:9 비율이 좋습니다. 없으면 제목으로 표지를 만들어 줍니다.
4. 원하면 짧은 영상을 `preview.mp4`(또는 webm)로 넣습니다. 목록에서 마우스를 올리면 재생됩니다. 1MB 안팎을 권합니다.
5. 커밋하고 push합니다.

## 업데이트

작업 전에 **Pull**, 고친 뒤 **Commit → Push**. 게임 주소는 그대로입니다.

## 안 될 때

- **내 컴퓨터에서는 되는데 웹에서 안 됨:** 파일 이름의 대소문자를 확인하세요. 웹에서는 `Player.png`와 `player.png`가 다른 파일입니다.
- **이미지나 소리가 안 나옴:** `/img/a.png`가 아니라 `img/a.png`처럼 상대 경로로 쓰세요.
- **예전 화면이 나옴:** Ctrl+Shift+R(Mac은 Cmd+Shift+R)로 새로고침하세요.
- **목록에 게임이 없음:** 게임 폴더 바로 아래에 `index.html`이 있는지 보세요. `_`나 `.`으로 시작하는 폴더는 제외됩니다.
- **Vite 등 빌드 도구를 쓰는 경우:** 원본 소스가 아니라 빌드 결과물을 게임 폴더에 넣고, 경로를 상대 경로로 설정하세요(Vite는 `base: "./"`).

## 주의

저장소와 사이트는 공개됩니다. API 키, 비밀번호, 공개하면 안 되는 에셋은 올리지 마세요.
