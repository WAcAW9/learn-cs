---
title: 시간 · 공간 복잡도
description: 입력이 커질 때 알고리즘이 얼마나 느려지는지 나타내는 빅오 표기법과 대표 복잡도, 코드에서 복잡도를 계산하는 법을 정리해요.
updated: 2026-12-12
tags: [cs, 알고리즘, 복잡도]
---

## 무엇인가?

**복잡도**는 "입력(n)이 커질 때 **시간이나 메모리가 얼마나 늘어나는지**"를 나타내요. 실제 몇 초가 걸리는지가 아니라 **늘어나는 모양**을 봐요.

이걸 **빅오(Big-O) 표기법**으로 써요: 가장 크게 늘어나는 항만 남기고 상수는 버려요.

```text
3n² + 5n + 100  →  O(n²)
2n + 10         →  O(n)
```

## 대표 복잡도

| 빅오 | 이름 | n = 1,000일 때 대략 | 예 |
|---|---|---|---|
| **O(1)** | 상수 | 1 | 배열 인덱스 접근, 해시 조회 |
| **O(log n)** | 로그 | 10 | 이진 탐색, 균형 트리 |
| **O(n)** | 선형 | 1,000 | 리스트 한 번 훑기 |
| **O(n log n)** | 선형 로그 | 10,000 | 좋은 정렬 (병합·퀵·`sorted()`) |
| **O(n²)** | 제곱 | 1,000,000 | 이중 반복문 |
| O(2ⁿ) | 지수 | 우주의 원자보다 많음 | 모든 부분집합 |

```text
작업량
 │                        O(n²)  O(2^n)
 │                     ╱       ╱
 │                  ╱       ╱
 │               ╱    ╱───── O(n log n)
 │            ╱  ╱────────── O(n)
 │         ╱╱─────────────── O(log n)
 │══════════════════════════ O(1)
 └──────────────────────────▶ n
```

> [!TIP]
> 코딩 테스트 감각: 컴퓨터는 1초에 대략 **1억 번 안팎**의 간단한 연산을 해요. n = 10만이면 O(n²) = 100억 → **시간 초과**, O(n log n) ≈ 170만 → 여유.

## 코드에서 계산하기

```kotlin
// O(1): n과 상관없이 한 번
fun first(list: List<Int>) = list[0]

// O(n): n번 반복
fun sum(list: List<Int>): Int {
    var s = 0
    for (x in list) s += x
    return s
}

// O(n²): 반복 안에 반복
fun hasDuplicate(list: List<Int>): Boolean {
    for (i in list.indices)
        for (j in i + 1 until list.size)
            if (list[i] == list[j]) return true
    return false
}

// O(n): 같은 문제를 해시셋으로
fun hasDuplicateFast(list: List<Int>): Boolean {
    val seen = HashSet<Int>()
    for (x in list) if (!seen.add(x)) return true
    return false
}

// O(log n): 매번 절반
fun countHalvings(n: Int): Int {
    var x = n; var count = 0
    while (x > 1) { x /= 2; count++ }
    return count
}
```

규칙:
- **연달아** 있는 코드는 **더하기** → 가장 큰 것만: O(n) + O(n²) = O(n²)
- **안에 들어간** 코드는 **곱하기**: 반복 n번 × 안에서 O(n) = O(n²)

> [!WARNING]
> 숨은 반복을 조심하세요. `list.contains(x)`, `list.indexOf(x)`, `list.remove(x)`는 **O(n)** 이에요. 반복문 안에서 부르면 O(n²)이 돼요.

```kotlin
for (user in users) {                  // n
    if (user.id in blockedList) { }    // List면 O(m) → 전체 O(n × m)
}
```

## 공간 복잡도

추가로 쓰는 **메모리**가 얼마나 늘어나는지예요.

```kotlin
fun reversed(list: List<Int>) = list.reversed()     // 새 리스트 → O(n) 공간

fun reverseInPlace(a: IntArray) {                   // 제자리 → O(1) 공간
    var i = 0; var j = a.lastIndex
    while (i < j) { a[i] = a[j].also { a[j] = a[i] }; i++; j-- }
}
```

**재귀**는 호출마다 콜 스택을 쓰니까 깊이만큼 공간이 들어요.

> [!NOTE]
> 위 `hasDuplicateFast`처럼 **메모리를 더 써서 시간을 줄이는** 경우가 많아요(시간-공간 트레이드오프). 캐시가 대표적인 예예요.

## 최선·평균·최악

| 경우 | 의미 | 예: 퀵 정렬 |
|---|---|---|
| 최선 | 가장 운 좋을 때 | O(n log n) |
| 평균 | 보통 | O(n log n) |
| **최악** | 가장 나쁠 때 | O(n²) |

보통 빅오는 **최악**이나 **평균**을 말해요. 해시 테이블 "O(1)"은 **평균**이에요.

## 정리

- 복잡도 = **n이 커질 때 늘어나는 모양**, 빅오는 **최고차항만, 상수 무시**.
- **O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)**.
- 반복 중첩은 곱하기, 숨은 O(n)(`contains`) 주의, 메모리로 시간을 살 수 있어요.
