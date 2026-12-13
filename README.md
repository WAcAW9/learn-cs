# CS 기초 노트

컴퓨터 구조부터 자료구조, 알고리즘, 운영체제, 네트워크, 데이터베이스까지 개발자가 알아야 할 CS 기초를 개념 하나씩 핵심만 정리하는 노트다.

사이트: https://wacaw9.github.io/learn-cs/

## 새 페이지 채우기

1. 정리할 페이지 파일(예: `01-computer-architecture/components.md`)을 열고, `_templates/page-template.md`의 틀을 복사해 붙여 채운다.
2. 맨 위 `description`, `updated`, `tags`도 채운다.
3. 다 썼으면 `_data/nav.yml`에서 그 페이지의 `badge: "wip"`를 지우거나 `"new"`로 바꾼다.
4. 커밋 → 푸시하면 1~2분 뒤 사이트에 반영된다.

## 새 페이지 추가하기

1. 폴더 안에 `영문-이름.md` 파일을 만든다.
2. `_data/nav.yml`의 해당 폴더 아래에 `title`과 `url`(`/폴더/파일이름/`)을 추가한다.

## 폴더 구조

```
learn-cs/
├── _config.yml        ← 사이트 제목, 주소
├── _data/nav.yml      ← 왼쪽 목차 (순서 = 이전/다음 순서)
├── _templates/        ← 새 페이지 틀 (사이트에는 안 올라감)
├── index.md           ← 첫 페이지 (전체 목차)
├── 00-start/           ← 00-시작하기
├── 01-computer-architecture/ ← 01-컴퓨터-구조
├── 02-data-structures/ ← 02-자료구조
├── 03-algorithms/      ← 03-알고리즘
├── 04-os/              ← 04-운영체제
├── 05-network/         ← 05-네트워크
├── 06-database/        ← 06-데이터베이스
├── 07-software-design/ ← 07-소프트웨어-설계
├── 08-dev-basics/      ← 08-개발-실무-기초
├── appendix/           ← 부록
├── _layouts/, _includes/, assets/   ← 디자인 (거의 안 건드려도 됨)
└── search.json        ← 검색용 (자동 생성)
```

## 쓸 수 있는 안내 박스

```
> [!NOTE]       참고
> [!TIP]        팁
> [!IMPORTANT]  중요
> [!WARNING]    주의
> [!CAUTION]    경고
```

색을 바꾸려면 `assets/css/style.css` 맨 위의 `--accent`, `--accent-bg`(다크/라이트 각각)를 바꾼다.
