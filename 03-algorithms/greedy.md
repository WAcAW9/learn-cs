---
title: 그리디
description: 매 순간 가장 좋아 보이는 선택을 하는 그리디 알고리즘이 언제 정답이고 언제 틀리는지, 회의실 배정과 거스름돈 예제로 정리해요.
updated: 2026-12-12
tags: [cs, 알고리즘, 그리디]
---

## 무엇인가?

**그리디(Greedy, 탐욕법)** 는 **매 순간 지금 가장 좋아 보이는 선택**을 하고, 뒤돌아보지 않는 방법이에요.

- 장점: 단순하고 **빠름** (보통 정렬 + 한 번 훑기 = O(n log n))
- 단점: **항상 최적인 것은 아님** → 정답이 되는 이유를 확인해야 해요.

## 그리디가 정답일 때

두 조건이 맞아야 해요.
1. **탐욕 선택 속성**: 지금의 최선 선택이 전체 최적 답의 일부가 된다
2. **최적 부분 구조**: 선택 후 남은 문제도 같은 방식으로 풀 수 있다

## 예제 1: 회의실 배정 ✅

회의실 하나에 겹치지 않게 **최대한 많은 회의**를 넣으려면?

**규칙: 끝나는 시간이 가장 빠른 회의부터 고른다.**

```kotlin
data class Meeting(val start: Int, val end: Int)

fun maxMeetings(meetings: List<Meeting>): List<Meeting> {
    val chosen = mutableListOf<Meeting>()
    var lastEnd = Int.MIN_VALUE
    for (m in meetings.sortedWith(compareBy({ it.end }, { it.start }))) {
        if (m.start >= lastEnd) {
            chosen.add(m)
            lastEnd = m.end
        }
    }
    return chosen
}

val result = maxMeetings(listOf(
    Meeting(1, 4), Meeting(3, 5), Meeting(0, 6), Meeting(5, 7),
    Meeting(3, 9), Meeting(5, 9), Meeting(6, 10), Meeting(8, 11),
))
println(result.size)   // 3  → 1~4, 5~7, 8~11
```

왜 맞을까? 가장 빨리 끝나는 회의를 고르면 **남은 시간이 가장 많이 남아요.** 다른 어떤 회의로 바꿔도 남은 시간이 같거나 줄어들 뿐이에요.

> [!NOTE]
> "시작이 빠른 순"이나 "짧은 회의 순"은 틀려요. 예: (0~10) 하나가 가장 먼저 시작하면 나머지를 다 막아요. **어떤 기준으로 고르느냐**가 그리디의 전부예요.

## 예제 2: 거스름돈 — 맞을 때와 틀릴 때

**큰 동전부터** 최대한 쓰기.

```kotlin
fun greedyCoins(coins: List<Int>, amount: Int): Int {
    var left = amount; var count = 0
    for (c in coins.sortedDescending()) {
        count += left / c
        left %= c
    }
    return if (left == 0) count else -1
}

println(greedyCoins(listOf(500, 100, 50, 10), 1260))   // 6 (500×2 + 100×2 + 50×1 + 10×1) ✅
println(greedyCoins(listOf(12, 5, 1), 15))             // 4 (12 + 1+1+1) ❌ 정답은 3 (5×3)
```

| 동전 | 그리디가 맞나? | 이유 |
|---|---|---|
| 500, 100, 50, 10 (한국 원화) | ✅ | 큰 동전이 작은 동전의 **배수** |
| 12, 5, 1 | ❌ | 배수 관계가 아님 → **[DP](../dynamic-programming/)** 필요 |

> [!WARNING]
> 그리디는 **반례 하나**로 무너져요. 그리디로 풀기 전에 "이 선택이 나중에 손해가 될 수 있나?"를 작은 예로 꼭 확인하세요. 확신이 없으면 DP를 고려하세요.

## 예제 3: 최소 대기 시간

한 창구에서 여러 사람을 처리할 때 **모두의 대기 시간 합**을 최소로 하려면? **처리 시간이 짧은 사람부터.**

```kotlin
fun minTotalWait(times: List<Int>): Int {
    var acc = 0; var total = 0
    for (t in times.sorted()) {
        acc += t          // 이 사람이 끝나는 시각
        total += acc
    }
    return total
}
println(minTotalWait(listOf(3, 1, 4, 3, 2)))   // 32
```

운영체제의 **SJF(Shortest Job First)** 스케줄링과 같은 아이디어예요. → [CPU 스케줄링](../../04-os/scheduling/)

## 실생활·실무의 그리디

| 곳 | 그리디 선택 |
|---|---|
| 허프만 코딩 (압축) | 가장 드문 글자 둘을 먼저 합치기 |
| 최소 신장 트리 (크루스칼) | 가장 싼 간선부터, 사이클 안 생기게 |
| [다익스트라](../shortest-path/) | 가장 가까운 정점부터 확정 |
| 캐시 교체 (LRU) | 가장 오래 안 쓴 것부터 버리기 (근사) |

## 그리디 vs DP

| | 그리디 | DP |
|---|---|---|
| 선택 | 지금 최선 하나만 | 가능한 경우를 모두 고려 |
| 속도 | 빠름 | 느림(표 크기만큼) |
| 정답 보장 | 조건이 맞을 때만 | 조건이 맞으면 항상 |

## 정리

- 그리디 = **매 순간 최선 선택, 되돌리지 않음**, 보통 **정렬 + 한 번 훑기**.
- **선택 기준**이 핵심(회의실은 "빨리 끝나는 순"), 반례 하나면 틀림.
- 확신이 없거나 반례가 있으면 **DP**로.
