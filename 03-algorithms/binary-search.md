---
title: 이진 탐색
description: 정렬된 데이터에서 범위를 절반씩 줄여 O(log n)에 찾는 이진 탐색의 구현, 경계 실수 피하기, lower bound와 답 탐색 활용을 정리해요.
updated: 2026-12-12
tags: [cs, 알고리즘, 탐색]
---

## 무엇인가?

**이진 탐색**은 **정렬된** 데이터에서 가운데 값과 비교해 **찾는 범위를 절반씩** 줄여요. 사전에서 단어 찾기, 업다운 숫자 맞히기 게임과 같아요.

```text
[1, 3, 5, 7, 9, 11, 13, 15]   에서 11 찾기

1) 가운데 7  → 11이 더 큼 → 오른쪽 절반   [9, 11, 13, 15]
2) 가운데 11 → 찾음!   (8개 중 2번 만에)
```

| 데이터 수 | 순차 탐색 (최악) | 이진 탐색 (최악) |
|---|---|---|
| 1,000 | 1,000번 | 10번 |
| 1,000,000 | 1,000,000번 | 20번 |
| 10억 | 10억 번 | 30번 |

## 구현

```kotlin
fun binarySearch(a: IntArray, target: Int): Int {
    var lo = 0
    var hi = a.lastIndex
    while (lo <= hi) {
        val mid = lo + (hi - lo) / 2       // (lo + hi) / 2 는 오버플로 위험
        when {
            a[mid] == target -> return mid
            a[mid] < target -> lo = mid + 1
            else -> hi = mid - 1
        }
    }
    return -1                               // 없음
}
```

> [!WARNING]
> 이진 탐색은 **경계 실수**가 정말 많아요.
> - `lo <= hi`인지 `lo < hi`인지
> - `mid + 1`/`mid - 1`인지 `mid`인지
> - 범위가 **닫힌 구간 [lo, hi]** 인지 **반열린 구간 [lo, hi)** 인지
>
> 한 가지 템플릿을 정해서 **항상 같은 방식**으로 쓰세요. 그리고 원소 0개, 1개, 2개로 꼭 손으로 돌려 보세요.

> [!NOTE]
> `(lo + hi) / 2`는 둘 다 큰 수일 때 `Int` 범위를 넘을 수 있어요. 실제로 Java 표준 라이브러리에 수년간 있었던 버그예요. → [데이터 표현](../../01-computer-architecture/data-representation/)

## 라이브러리

```kotlin
val list = listOf(1, 3, 5, 7, 9)
println(list.binarySearch(7))       // 3
println(list.binarySearch(4))       // -3  → 없으면 -(넣을 위치) - 1
```

## Lower bound: "처음으로 ~ 이상인 위치"

실전에서는 "정확히 같은 값"보다 **경계**를 찾는 경우가 더 많아요.

```kotlin
// target 이상인 첫 인덱스 (없으면 a.size)
fun lowerBound(a: IntArray, target: Int): Int {
    var lo = 0
    var hi = a.size                         // 반열린 구간 [lo, hi)
    while (lo < hi) {
        val mid = lo + (hi - lo) / 2
        if (a[mid] < target) lo = mid + 1 else hi = mid
    }
    return lo
}

val a = intArrayOf(1, 3, 3, 3, 7)
println(lowerBound(a, 3))                   // 1 (첫 번째 3)
println(lowerBound(a, 4) - lowerBound(a, 3)) // 3 (값 3의 개수)
```

활용:
- 정렬된 점수에서 **80점 이상이 몇 명?**
- 시간순 로그에서 **오후 2시 이후 첫 로그**
- 정렬된 목록에 **순서를 유지하며 삽입할 위치**

## 답을 이진 탐색하기 (Parametric Search)

"**조건을 만족하는 가장 작은(큰) 값**"을 찾는 문제에도 써요. 답의 후보가 "안 됨, 안 됨, …, 됨, 됨"처럼 **한 번만 바뀌면** 이진 탐색할 수 있어요.

```kotlin
// 하루 최대 처리량 cap으로 days일 안에 모든 작업을 순서대로 끝낼 수 있나?
fun canFinish(jobs: IntArray, days: Int, cap: Int): Boolean {
    var used = 1; var cur = 0
    for (j in jobs) {
        if (j > cap) return false
        if (cur + j > cap) { used++; cur = 0 }
        cur += j
    }
    return used <= days
}

// 가능한 최소 cap
fun minCapacity(jobs: IntArray, days: Int): Int {
    var lo = 1; var hi = jobs.sum()
    while (lo < hi) {
        val mid = lo + (hi - lo) / 2
        if (canFinish(jobs, days, mid)) hi = mid else lo = mid + 1
    }
    return lo
}
```

> [!TIP]
> 다른 예: Git의 **`git bisect`** 는 커밋 기록을 이진 탐색해서 **버그가 처음 생긴 커밋**을 찾아줘요. 1,000개 커밋도 약 10번 확인으로 찾아요.

## 정리

- 이진 탐색 = **정렬된** 데이터에서 범위를 **절반씩** → **O(log n)**.
- 경계 실수 주의: **템플릿 하나**로 통일, `mid = lo + (hi - lo) / 2`.
- 실전은 **lower bound**(첫 ~이상)와 **답 이진 탐색**(조건이 한 번만 바뀔 때).
