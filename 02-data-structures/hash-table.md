---
title: 해시 테이블
description: 키를 해시 함수로 배열 위치에 대응시켜 평균 O(1)로 찾는 해시 테이블의 원리, 충돌 해결, hashCode와 equals 규칙을 정리해요.
updated: 2026-12-12
tags: [cs, 자료구조, 해시]
---

## 무엇인가?

**해시 테이블**은 **키(key)로 값(value)을 아주 빠르게 찾는** 자료구조예요. Kotlin의 `HashMap`, `HashSet`, Dart의 `Map`, `Set`이 모두 해시 테이블이에요.

```text
"apple" ──hash()──▶ 7392 ──% 8──▶ 버킷 0
"kiwi"  ──hash()──▶ 1205 ──% 8──▶ 버킷 5

버킷 배열:
 0: [apple → 1000원]
 1:
 ...
 5: [kiwi → 800원]
```

1. **해시 함수**가 키를 숫자(해시값)로 바꾸고
2. 그 숫자로 **배열의 칸(버킷)** 을 정해서
3. 거기에 바로 저장하고 바로 찾아요 → **평균 O(1)**

## 왜 빠를까?

| 찾는 방법 | 시간 |
|---|---|
| 리스트에서 `contains` (처음부터 비교) | O(n) |
| 정렬된 배열에서 이진 탐색 | O(log n) |
| **해시 테이블** | **평균 O(1)** |

```kotlin
val bannedIds: List<Long> = loadBannedIds()          // 10만 개
posts.filter { it.authorId !in bannedIds }           // ✗ 글마다 10만 번 비교

val bannedSet: Set<Long> = bannedIds.toHashSet()
posts.filter { it.authorId !in bannedSet }           // ✓ 글마다 한 번에 확인
```

> [!TIP]
> "**이 값이 있나?**"를 반복해서 확인한다면 `List` 대신 **`Set`**, 키로 찾는다면 **`Map`** 을 쓰세요. 코드 한 줄로 수백 배 빨라질 수 있어요.

## 충돌 (Collision)

서로 다른 키가 **같은 버킷**에 배정되는 경우예요. 버킷 수가 유한하니 반드시 생겨요.

| 해결 방법 | 방식 |
|---|---|
| **체이닝 (Chaining)** | 버킷마다 리스트를 두고 같이 담기 (Java `HashMap`, 길어지면 트리로 바꿈) |
| **개방 주소법 (Open Addressing)** | 비어 있는 다음 칸을 찾아 넣기 |

충돌이 많으면 한 버킷을 순서대로 뒤져야 해서 **최악 O(n)** 이 돼요. 그래서:

- **좋은 해시 함수**: 값을 고르게 흩뿌려야 해요.
- **리해싱(Rehashing)**: 꽉 찬 정도(load factor, 보통 0.75)를 넘으면 **버킷 배열을 2배로 늘리고 다시 배치**해요.

## hashCode와 equals 규칙

해시 테이블에 **내가 만든 객체를 키로** 넣을 때 꼭 지켜야 해요.

> [!IMPORTANT]
> - `a == b`(equals)이면 **반드시** `a.hashCode() == b.hashCode()`.
> - 해시값이 같다고 equals가 true일 필요는 없어요(충돌).
>
> 이걸 어기면 "넣었는데 못 찾는" 버그가 생겨요.

```kotlin
class Point(val x: Int, val y: Int)              // equals/hashCode 없음
val set = hashSetOf(Point(1, 2))
println(Point(1, 2) in set)                      // false ← 이상! (다른 객체로 취급)

data class P(val x: Int, val y: Int)             // data class가 둘 다 자동 생성
println(P(1, 2) in hashSetOf(P(1, 2)))           // true ✓
```

> [!WARNING]
> 키로 넣은 뒤에 그 객체의 값을 **바꾸면** 해시값이 달라져서 다시 못 찾아요. 키로 쓰는 객체는 **불변(`val`)** 으로 만드세요.

## 순서는?

| 종류 | 순서 |
|---|---|
| `HashMap` / `HashSet` | **보장 안 함** |
| `LinkedHashMap` / `LinkedHashSet` | **넣은 순서** 유지 (Kotlin `mutableMapOf()`, `mutableSetOf()`의 기본) |
| `TreeMap` / `sortedMapOf()` | **키 정렬 순서** (해시가 아니라 트리, O(log n)) |

## 다른 곳의 해시

- **비밀번호 저장**: 원문 대신 해시값 저장 (bcrypt, Argon2 같은 느린 해시 + salt)
- **파일 무결성 확인**: SHA-256 체크섬
- **Git 커밋 ID**: 내용의 해시

같은 "해시" 개념이지만 보안용 해시는 **되돌리기 어렵게** 설계된 다른 종류예요.

## 정리

- 해시 테이블 = **키 → 해시 → 버킷**, 평균 **O(1)** 조회·삽입·삭제.
- **충돌**은 체이닝/개방 주소로, 가득 차면 **리해싱**. 최악은 O(n).
- 키 객체는 **equals/hashCode를 함께**(data class), **불변**으로.
