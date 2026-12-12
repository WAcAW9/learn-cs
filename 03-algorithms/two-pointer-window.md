---
title: 투 포인터와 슬라이딩 윈도우
description: 두 개의 인덱스를 움직여 이중 반복문을 O(n)으로 줄이는 투 포인터와 구간을 밀며 계산하는 슬라이딩 윈도우 기법을 정리해요.
updated: 2026-12-12
tags: [cs, 알고리즘, 배열]
---

## 무엇인가?

배열에서 **"두 원소의 쌍"** 이나 **"연속된 구간"** 을 찾는 문제는 이중 반복문으로 풀면 O(n²)이에요. 인덱스 두 개를 **똑똑하게 한 방향으로만** 움직이면 **O(n)** 으로 줄일 수 있어요.

| 기법 | 모양 | 대표 문제 |
|---|---|---|
| **투 포인터 (양끝)** | `L →   ← R` | 정렬된 배열에서 합이 X인 쌍 |
| **투 포인터 (같은 방향)** | `L → R →` | 합이 X인 연속 구간, 중복 제거 |
| **슬라이딩 윈도우** | `[  창문  ] →` | 길이 k 구간의 최대 합, 중복 없는 최장 부분 문자열 |

## 1. 양끝에서 좁혀 오기

**정렬된** 배열에서 합이 `target`인 두 수를 찾아요.

```kotlin
fun twoSumSorted(a: IntArray, target: Int): Pair<Int, Int>? {
    var l = 0
    var r = a.lastIndex
    while (l < r) {
        val sum = a[l] + a[r]
        when {
            sum == target -> return a[l] to a[r]
            sum < target -> l++        // 합을 키우려면 왼쪽을 오른쪽으로
            else -> r--                // 합을 줄이려면 오른쪽을 왼쪽으로
        }
    }
    return null
}

println(twoSumSorted(intArrayOf(1, 2, 4, 7, 11, 15), 15))   // (4, 11)
```

> [!NOTE]
> 정렬이 안 되어 있다면 정렬(O(n log n)) 후 쓰거나, **해시셋**으로 "target - x를 본 적 있나?"를 확인하는 방법(O(n))도 있어요. → [해시 테이블](../../02-data-structures/hash-table/)

## 2. 같은 방향으로: 합이 X인 연속 구간

**양수** 배열에서 합이 정확히 `target`인 연속 구간의 개수예요.

```kotlin
fun countSubarrays(a: IntArray, target: Int): Int {
    var count = 0; var sum = 0; var l = 0
    for (r in a.indices) {
        sum += a[r]                         // 오른쪽 확장
        while (sum > target && l <= r) {    // 너무 크면 왼쪽 줄이기
            sum -= a[l++]
        }
        if (sum == target) count++
    }
    return count
}

println(countSubarrays(intArrayOf(1, 2, 3, 4, 2, 5, 3, 1, 1, 2), 5))   // 3
```

`l`과 `r` 모두 **앞으로만** 가니까 합쳐서 최대 2n번 → **O(n)**.

> [!WARNING]
> 이 방법은 원소가 **모두 양수**일 때만 맞아요. 음수가 있으면 "왼쪽을 줄이면 합이 작아진다"가 깨져요. 그때는 **누적 합 + 해시맵**을 써요.

## 3. 슬라이딩 윈도우 (고정 길이)

길이 `k`인 연속 구간 중 합이 가장 큰 값이에요. 창문을 한 칸씩 밀면서 **들어오는 값은 더하고, 나가는 값은 빼요.**

```kotlin
fun maxSumWindow(a: IntArray, k: Int): Int {
    var window = a.take(k).sum()
    var best = window
    for (i in k until a.size) {
        window += a[i] - a[i - k]
        best = maxOf(best, window)
    }
    return best
}

println(maxSumWindow(intArrayOf(2, 1, 5, 1, 3, 2), 3))   // 9 (5 + 1 + 3)
```

매번 k개를 다시 더하면 O(n × k), 밀면서 갱신하면 **O(n)**.

## 4. 슬라이딩 윈도우 (가변 길이)

**같은 글자가 반복되지 않는 가장 긴 부분 문자열**의 길이예요.

```kotlin
fun longestUnique(s: String): Int {
    val lastSeen = HashMap<Char, Int>()
    var best = 0; var l = 0
    for ((r, c) in s.withIndex()) {
        val prev = lastSeen[c]
        if (prev != null && prev >= l) l = prev + 1   // 중복이 창 안에 있으면 왼쪽을 그 다음으로
        lastSeen[c] = r
        best = maxOf(best, r - l + 1)
    }
    return best
}

println(longestUnique("abcabcbb"))   // 3 ("abc")
println(longestUnique("pwwkew"))     // 3 ("wke")
```

## 실무에서의 슬라이딩 윈도우

- **최근 1분간 요청 수 제한** (Rate Limiting): 시간 창을 밀며 요청 수 세기
- **이동 평균**: 최근 7일 평균 사용량, 센서 값 부드럽게
- TCP의 **흐름 제어**도 "윈도우" 개념을 써요 → [TCP와 UDP](../../05-network/tcp-udp/)

## 정리

- 두 인덱스를 **한 방향으로만** 움직여 O(n²) → **O(n)**.
- 양끝 투 포인터는 **정렬된 배열**, 같은 방향은 **양수 배열의 구간**.
- 슬라이딩 윈도우는 **들어오는 값 더하고 나가는 값 빼기**, 가변 창은 조건이 깨질 때 왼쪽 당기기.
