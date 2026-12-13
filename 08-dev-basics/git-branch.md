---
title: Git과 브랜치 전략
description: Git의 세 영역과 기본 명령어부터 브랜치 병합·리베이스, 충돌 해결, 작업 되돌리기, 브랜치 전략(Git Flow·GitHub Flow), 커밋 습관까지 정리한다.
updated: 2026-12-12
tags: [git, 실무, 협업]
---

## 무엇인가?

Git은 파일 변경 기록을 저장하는 버전 관리 도구다. 언제든 과거로 돌아가고, 여러 사람이 동시에 작업한 내용을 합칠 수 있다. GitHub는 Git 저장소를 올려 두고 협업하는 서비스다.

## 세 영역

```text
작업 폴더 ──git add──▶ 스테이징 영역 ──git commit──▶ 로컬 저장소 ──git push──▶ 원격(GitHub)
(수정 중)              (다음 커밋에 넣을 것)          (기록)                  ◀──git pull──
```

## 기본 명령어

```bash
git init                         # 새 저장소
git clone <주소>                  # 원격 저장소 복사
git status                       # 지금 상태 (가장 자주 쓰기!)
git add 파일 / git add .          # 스테이징
git commit -m "메모 삭제 기능 추가"
git log --oneline --graph        # 기록 보기
git diff                         # 바뀐 내용
git push / git pull
```

## 브랜치

브랜치는 독립된 작업 줄기다. 기능을 만들 때 `main`을 건드리지 않고 따로 작업한다.

```bash
git switch -c feature/memo-search    # 새 브랜치 만들고 이동
# ... 작업, 커밋 ...
git switch main
git merge feature/memo-search        # 합치기
git branch -d feature/memo-search    # 다 쓴 브랜치 삭제
```

```text
main      ●───●─────────────●  (merge commit)
               \           /
feature         ●───●───●
```

## 병합(merge) vs 리베이스(rebase)

| | merge | rebase |
|---|---|---|
| 방식 | 두 줄기를 합치는 커밋을 만듦 | 내 커밋을 상대 브랜치 끝으로 옮겨 다시 쌓음 |
| 기록 | 실제 흐름 그대로 갈래가 남음 | 한 줄로 깔끔하게 이어짐 |
| 주의 | - | 이미 push해 공유한 커밋은 rebase 금지(다른 사람 기록이 꼬임) |

```bash
git switch feature/memo-search
git rebase main          # main의 최신 변경 위로 내 커밋을 다시 쌓기
```

## 충돌 해결

같은 파일의 같은 부분을 둘 다 고치면 충돌이 난다.

```text
<<<<<<< HEAD
val pageSize = 20
=======
val pageSize = 50
>>>>>>> feature/memo-search
```

1. 표시를 보고 남길 코드로 직접 고친 뒤 표시 줄을 지운다.
2. `git add 파일`로 수정한 파일을 스테이징한다.
3. `git commit`으로 마무리한다(rebase 중이면 `git rebase --continue`).

> [!TIP]
> Android Studio나 VS Code의 충돌 해결 도구(왼쪽/오른쪽/결과 3단 화면)를 쓰면 훨씬 편하다. 작은 단위로 자주 합쳐야 충돌을 가장 잘 줄일 수 있다.

## 되돌리기

| 상황 | 명령 |
|---|---|
| 수정한 파일을 마지막 커밋 상태로 | `git restore 파일` |
| 스테이징 취소 | `git restore --staged 파일` |
| 마지막 커밋 메시지 수정(push 전) | `git commit --amend` |
| 커밋을 **취소하는 새 커밋** 만들기(공유한 기록에 안전) | `git revert <커밋>` |
| 커밋 자체를 없애기(**로컬 전용**) | `git reset --soft HEAD~1` (변경 내용은 유지) |
| 작업 중인 내용 잠시 치우기 | `git stash` / `git stash pop` |

> [!CAUTION]
> `git reset --hard`와 `git push --force`는 기록과 작업 내용을 지운다. 공유 브랜치(main)에는 쓰지 말자. 실수했다면 `git reflog`로 이전 상태를 찾을 수 있다.

## 브랜치 전략

| 전략 | 브랜치 | 맞는 곳 |
|---|---|---|
| **GitHub Flow** | `main` + 짧은 `feature/*` → PR로 리뷰 후 병합 | 웹 서비스, 작은 팀, 자주 배포 |
| **Git Flow** | `main`, `develop`, `feature/*`, `release/*`, `hotfix/*` | 버전 단위 출시(모바일 앱), 큰 팀 |
| 트렁크 기반 | 모두 `main`에 하루 여러 번 반영, 미완성 기능은 기능 플래그로 숨김 | CI/CD가 잘 갖춰진 팀 |

> [!NOTE]
> 모바일 앱은 스토어 심사 때문에 출시를 준비하는 버전과 다음 버전을 동시에 개발해야 한다. 그래서 Git Flow 계열이나 `release/*` 브랜치를 쓰는 경우가 많다.

## 좋은 커밋 습관

- 한 커밋에는 한 가지 변경만 담는다(기능 추가와 리팩터링, 오타 수정을 섞지 않는다).
- 커밋 메시지에는 무엇을 왜 바꿨는지 적는다. 예: `fix: 로그아웃 후 이전 화면으로 돌아가던 문제 수정`
- 팀에서 정한 규칙(Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`)을 따른다.
- `.gitignore`로 빌드 결과물과 비밀 파일(`local.properties`, `key.properties`, `.env`, 키스토어)을 제외한다.

## 정리

- 작업 폴더 → add → commit → push, 수시로 `git status`.
- 기능은 브랜치에서 작업하고, 합칠 때는 merge(기록 보존) 또는 rebase(깔끔, 공유한 커밋엔 금지).
- 되돌리기는 공유 기록엔 revert, 전략은 GitHub Flow / Git Flow, 커밋은 작고 명확하게.
