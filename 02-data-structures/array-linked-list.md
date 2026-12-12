---
title: 배열과 연결 리스트
description: 연속된 메모리에 담는 배열과 노드를 포인터로 잇는 연결 리스트의 구조, 연산별 시간 복잡도, 언제 무엇을 쓸지 비교해요.
updated: 2026-12-12
tags: [cs, 자료구조]
---

## 무엇인가?

여러 값을 **순서대로** 담는 가장 기본적인 두 방법이에요.

```text
배열 (Array): 메모리에 나란히
 주소  100   104   108   112
     [ 10 ][ 20 ][ 30 ][ 40 ]

연결 리스트 (Linked List): 흩어진 노드를 화살표로 연결
 [10|•]──▶[20|•]──▶[30|•]──▶[40|null]
  head
```

## 배열

**같은 크기의 칸이 메모리에 연속으로** 놓여 있어요. 그래서 `i`번째 칸의 위치를 바로 계산할 수 있어요.

```text
a[i]의 주소 = 시작 주소 + i × 칸 크기   → 한 번에 접근, O(1)
```

하지만 중간에 넣거나 빼려면 **뒤의 값을 전부 한 칸씩 밀어야** 해요.

```text
[10][20][30][40]  에서 index 1에 15 넣기
[10][  ][20][30][40]  ← 20, 30, 40을 모두 뒤로 이동 → O(n)
```

### 동적 배열 (ArrayList)

Kotlin의 `MutableList`(`ArrayList`)는 **꽉 차면 약 1.5~2배 큰 배열을 새로 만들어 복사**해요. 가끔 복사가 일어나지만 평균적으로 끝에 추가하는 비용은 O(1)이에요(분할 상환).

## 연결 리스트

각 **노드**가 값과 **다음 노드의 위치(참조)** 를 가져요.

```kotlin
class Node<T>(val value: T, var next: Node<T>? = null)

class SinglyLinkedList<T> {
    private var head: Node<T>? = null

    fun addFirst(value: T) {          // O(1): 화살표만 바꾸면 끝
        head = Node(value, head)
    }

    fun get(index: Int): T {          // O(n): 처음부터 따라가야 함
        var cur = head
        repeat(index) { cur = cur?.next }
        return cur?.value ?: throw IndexOutOfBoundsException()
    }

    fun removeFirst(): T? {
        val v = head?.value
        head = head?.next
        return v
    }
}
```

**이중 연결 리스트**는 `prev` 화살표도 있어서 뒤로도 이동할 수 있어요(Java·Kotlin의 `LinkedList`).

## 비교

| 연산 | 배열 (ArrayList) | 연결 리스트 |
|---|---|---|
| `i`번째 읽기 | **O(1)** | O(n) |
| 맨 끝 추가 | O(1) (평균) | O(1) (tail 있을 때) |
| 맨 앞 추가·삭제 | O(n) | **O(1)** |
| 중간 삽입·삭제 | O(n) | 위치를 알면 O(1), 찾는 데 O(n) |
| 메모리 | 값만, 연속 | 값 + 참조, 흩어짐 |
| 캐시 효율 | **좋음** | 나쁨 |

> [!IMPORTANT]
> 이론상 연결 리스트가 유리해 보이는 경우에도, 실제로는 **배열이 더 빠른 경우가 많아요.** 메모리에 붙어 있어서 [CPU 캐시](../../01-computer-architecture/memory-cache/)를 잘 활용하기 때문이에요. 특별한 이유가 없으면 **`ArrayList`(`mutableListOf`)가 기본**이에요.

## 언제 무엇을?

| 상황 | 선택 |
|---|---|
| 대부분의 목록, 인덱스로 접근 | **배열/ArrayList** |
| 맨 앞·뒤에서 넣고 빼기가 잦음 | **`ArrayDeque`** (배열 기반 원형 큐) |
| 중간 노드 위치를 들고 있으면서 자주 삽입·삭제 | 연결 리스트 (예: LRU 캐시 구현) |

```kotlin
val list = mutableListOf(1, 2, 3)     // ArrayList
list.add(4)                           // 끝에 추가, 빠름
list.add(0, 0)                        // 앞에 추가, 전부 밀림 (느림)

val deque = ArrayDeque<Int>()
deque.addFirst(0)                     // 앞에 추가도 O(1)
deque.addLast(4)
```

## 정리

- 배열 = **연속 메모리 → 인덱스 접근 O(1)**, 중간 삽입·삭제 O(n).
- 연결 리스트 = **노드 + 참조 → 앞쪽 삽입·삭제 O(1)**, 접근 O(n).
- 실무 기본은 **ArrayList**, 양끝 작업은 **ArrayDeque**.
