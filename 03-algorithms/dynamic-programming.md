---
title: 동적 계획법
description: 큰 문제를 작은 하위 문제로 나누고 답을 저장해 재사용하는 동적 계획법을 메모이제이션과 표 채우기 두 방식으로 정리해요.
updated: 2026-12-12
tags: [cs, 알고리즘, dp]
---

## 무엇인가?

**동적 계획법(DP, Dynamic Programming)** 은 "**한 번 푼 작은 문제의 답을 저장해 두고 재사용**"하는 방법이에요.

DP를 쓸 수 있는 조건 두 가지:
1. **겹치는 하위 문제**: 같은 작은 문제를 여러 번 풀게 됨
2. **최적 부분 구조**: 작은 문제의 최적 답으로 큰 문제의 최적 답을 만들 수 있음

## 예제 1: 피보나치

`fib(n) = fib(n-1) + fib(n-2)`

### 그냥 재귀: O(2ⁿ)

```kotlin
fun fib(n: Int): Long = if (n <= 1) n.toLong() else fib(n - 1) + fib(n - 2)
```

```text
                fib(5)
            /           \
        fib(4)          fib(3)       ← fib(3)을 두 번 계산
       /     \          /    \
   fib(3)  fib(2)   fib(2)  fib(1)  ← fib(2)는 세 번
```

`fib(50)`은 몇 분이 걸려도 안 끝나요.

### 방법 1: 메모이제이션 (위에서 아래로, Top-down)

재귀는 그대로 두고 **답을 기록**해요.

```kotlin
val memo = HashMap<Int, Long>()
fun fibMemo(n: Int): Long {
    if (n <= 1) return n.toLong()
    return memo.getOrPut(n) { fibMemo(n - 1) + fibMemo(n - 2) }
}
println(fibMemo(90))     // 2880067194370816120, 즉시
```

### 방법 2: 표 채우기 (아래에서 위로, Bottom-up)

작은 것부터 **반복문으로** 채워요.

```kotlin
fun fibTable(n: Int): Long {
    if (n <= 1) return n.toLong()
    val dp = LongArray(n + 1)
    dp[1] = 1
    for (i in 2..n) dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]
}
```

둘 다 **O(n)** 이에요.

| | 메모이제이션 | 표 채우기 |
|---|---|---|
| 방향 | 큰 문제 → 작은 문제 | 작은 문제 → 큰 문제 |
| 구현 | 재귀 + 캐시, 생각하기 쉬움 | 반복문, 순서를 정해야 함 |
| 단점 | 재귀 깊이 제한 | 필요 없는 칸도 계산할 수 있음 |

## DP 문제 푸는 4단계

1. **상태 정의**: `dp[i]`가 무엇을 뜻하는지 한 문장으로 쓰기
2. **점화식**: `dp[i]`를 더 작은 상태로 표현
3. **초기값**: 가장 작은 경우
4. **답의 위치**: `dp[n]`인지, 최댓값인지

## 예제 2: 계단 오르기

한 번에 1칸 또는 2칸 오를 수 있을 때 n칸 계단을 오르는 방법의 수는?

1. 상태: `dp[i]` = i번째 칸에 도착하는 방법 수
2. 점화식: i칸에는 **i-1칸에서 1칸** 또는 **i-2칸에서 2칸**으로 옴 → `dp[i] = dp[i-1] + dp[i-2]`
3. 초기값: `dp[0] = 1`, `dp[1] = 1`

(피보나치와 같은 모양이에요!)

## 예제 3: 동전 거스름돈 (최소 개수)

동전 `[1, 5, 12]`로 15원을 만드는 최소 동전 수는?

```kotlin
fun minCoins(coins: IntArray, amount: Int): Int {
    val INF = Int.MAX_VALUE / 2
    val dp = IntArray(amount + 1) { INF }       // dp[x] = x원을 만드는 최소 개수
    dp[0] = 0
    for (x in 1..amount) {
        for (c in coins) {
            if (c <= x) dp[x] = minOf(dp[x], dp[x - c] + 1)
        }
    }
    return if (dp[amount] >= INF) -1 else dp[amount]
}

println(minCoins(intArrayOf(1, 5, 12), 15))     // 3 (5 + 5 + 5)
```

> [!NOTE]
> "큰 동전부터 쓰기"(그리디)는 12 + 1 + 1 + 1 = **4개**로 틀린 답을 내요. 모든 경우를 따져야 할 때 DP가 필요해요. → [그리디](../greedy/)

## 예제 4: 최장 공통 부분 수열 (LCS)

두 문자열에서 순서를 유지하며 공통으로 뽑을 수 있는 가장 긴 길이예요. **Git diff**가 바뀐 줄을 찾는 원리와 관련 있어요.

```kotlin
fun lcs(a: String, b: String): Int {
    val dp = Array(a.length + 1) { IntArray(b.length + 1) }
    for (i in 1..a.length) for (j in 1..b.length) {
        dp[i][j] = if (a[i - 1] == b[j - 1]) dp[i - 1][j - 1] + 1
                   else maxOf(dp[i - 1][j], dp[i][j - 1])
    }
    return dp[a.length][b.length]
}

println(lcs("ABCBDAB", "BDCABA"))   // 4  (예: BCBA)
```

> [!TIP]
> DP가 어렵게 느껴지는 건 정상이에요. **작은 n(1, 2, 3)으로 손으로 표를 채워 보는 것**이 가장 빠른 연습법이에요. 표가 채워지면 점화식이 보여요.

## 정리

- DP = **겹치는 하위 문제의 답을 저장해 재사용**, 지수 시간 → 다항 시간.
- **메모이제이션(재귀 + 캐시)** 또는 **표 채우기(반복문)**.
- 풀이 순서: **상태 정의 → 점화식 → 초기값 → 답 위치**.
