---
title: 힙과 우선순위 큐
description: 가장 크거나 작은 값을 항상 맨 위에 두는 힙의 구조, 배열로 구현하는 법, 삽입과 삭제 과정, 우선순위 큐 활용을 정리해요.
updated: 2026-12-12
tags: [cs, 자료구조, 힙]
---

## 무엇인가?

**힙(Heap)** 은 **가장 작은(또는 큰) 값을 항상 맨 위(루트)에** 두는 완전 이진 트리예요.

```text
최소 힙 (Min Heap): 부모 ≤ 자식

            (1)
          /     \
        (3)      (2)
       /   \    /
     (7)  (4) (5)
```

- **최소 힙**: 부모 ≤ 자식 → 루트가 최솟값
- **최대 힙**: 부모 ≥ 자식 → 루트가 최댓값
- 형제끼리는 순서가 **없어요.** (완전히 정렬된 게 아님)

> [!NOTE]
> 여기서 힙은 **자료구조** 이름이에요. 운영체제의 "힙 메모리 영역"(new로 만든 객체가 사는 곳)과는 **다른 개념**이에요.

## 왜? 우선순위 큐

**우선순위 큐**는 넣은 순서가 아니라 **우선순위가 높은 것부터** 꺼내는 큐예요. 힙으로 만들면 빨라요.

| 구현 | 넣기 | 최솟값 꺼내기 |
|---|---|---|
| 정렬 안 된 리스트 | O(1) | O(n) |
| 정렬된 리스트 | O(n) | O(1) |
| **힙** | **O(log n)** | **O(log n)** |

## 배열로 구현

완전 이진 트리라서 **빈칸 없이 배열에** 담을 수 있어요.

```text
인덱스:  0   1   2   3   4   5
값:    [ 1,  3,  2,  7,  4,  5 ]

i의 부모 = (i - 1) / 2
i의 왼쪽 자식 = 2i + 1,  오른쪽 자식 = 2i + 2
```

### 삽입: 위로 올리기 (sift up)

맨 끝에 넣고, 부모보다 작으면 **자리 바꾸기**를 반복해요.

### 삭제: 아래로 내리기 (sift down)

루트를 꺼내고, **맨 끝 값을 루트로** 옮긴 뒤 더 작은 자식과 자리 바꾸기를 반복해요.

```kotlin
class MinHeap {
    private val a = mutableListOf<Int>()

    fun push(x: Int) {
        a.add(x)
        var i = a.lastIndex
        while (i > 0) {
            val p = (i - 1) / 2
            if (a[p] <= a[i]) break
            a[p] = a[i].also { a[i] = a[p] }   // swap
            i = p
        }
    }

    fun pop(): Int? {
        if (a.isEmpty()) return null
        val top = a[0]
        val last = a.removeAt(a.lastIndex)
        if (a.isNotEmpty()) {
            a[0] = last
            var i = 0
            while (true) {
                val l = 2 * i + 1; val r = l + 1
                var m = i
                if (l < a.size && a[l] < a[m]) m = l
                if (r < a.size && a[r] < a[m]) m = r
                if (m == i) break
                a[m] = a[i].also { a[i] = a[m] }
                i = m
            }
        }
        return top
    }
}
```

높이가 log n이라 두 연산 모두 **O(log n)** 이에요.

## 실전: PriorityQueue

직접 만들 일은 거의 없어요. 표준 라이브러리를 쓰세요.

```kotlin
import java.util.PriorityQueue

val pq = PriorityQueue<Int>()                         // 기본: 최소 힙
pq.addAll(listOf(5, 1, 8, 3))
println(pq.poll())                                    // 1

val maxPq = PriorityQueue<Int>(compareByDescending { it })   // 최대 힙

data class Task(val name: String, val priority: Int)
val tasks = PriorityQueue<Task>(compareBy { it.priority })
tasks.add(Task("메일 답장", 3))
tasks.add(Task("서버 장애", 1))
println(tasks.poll().name)                            // 서버 장애
```

## 어디에 쓰일까?

| 곳 | 설명 |
|---|---|
| **작업 스케줄링** | 우선순위 높은 작업부터 (OS 스케줄러, 타이머 이벤트) |
| **[다익스트라](../../03-algorithms/shortest-path/)** | 가장 가까운 노드부터 꺼내기 |
| **상위 K개** | "점수 상위 10명" → 크기 K인 최소 힙 유지, O(n log K) |
| 힙 정렬 | 다 넣고 하나씩 꺼내면 정렬, O(n log n) |
| 실시간 중앙값 | 최대 힙 + 최소 힙 두 개 |

### 예제: 상위 3개

```kotlin
fun top3(nums: List<Int>): List<Int> {
    val heap = PriorityQueue<Int>()          // 최소 힙, 크기 3 유지
    for (n in nums) {
        heap.add(n)
        if (heap.size > 3) heap.poll()       // 가장 작은 것 버림
    }
    return heap.sortedDescending()
}
println(top3(listOf(5, 1, 9, 3, 7, 8)))      // [9, 8, 7]
```

## 정리

- 힙 = **루트가 항상 최소(최대)** 인 완전 이진 트리, **배열**로 구현.
- 삽입·삭제 **O(log n)**, 최솟값 보기 **O(1)** → **우선순위 큐**의 표준 구현.
- 스케줄링, 다익스트라, **상위 K개**에 활용, Kotlin은 **`PriorityQueue`**.
