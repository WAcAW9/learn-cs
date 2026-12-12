---
title: 스택과 큐
description: 나중에 넣은 것이 먼저 나오는 스택과 먼저 넣은 것이 먼저 나오는 큐의 동작, 구현, 앱과 알고리즘에서 쓰이는 곳을 정리해요.
updated: 2026-12-12
tags: [cs, 자료구조]
---

## 무엇인가?

넣고 빼는 **순서 규칙**이 정해진 자료구조예요.

```text
스택 (Stack) — LIFO: Last In, First Out      큐 (Queue) — FIFO: First In, First Out
   push ↓  ↑ pop                              enqueue → [ 1 | 2 | 3 ] → dequeue
      │ 3 │ ← top                                     뒤로 넣고      앞에서 뺌
      │ 2 │
      │ 1 │
      └───┘   접시 쌓기                                줄 서기
```

| 연산 | 스택 | 큐 |
|---|---|---|
| 넣기 | `push` (위에) | `enqueue`/`offer` (뒤에) |
| 빼기 | `pop` (위에서) | `dequeue`/`poll` (앞에서) |
| 보기 | `peek` (맨 위) | `peek` (맨 앞) |
| 시간 | 모두 **O(1)** | 모두 **O(1)** |

## Kotlin에서

`ArrayDeque` 하나로 둘 다 할 수 있어요.

```kotlin
// 스택
val stack = ArrayDeque<Int>()
stack.addLast(1); stack.addLast(2); stack.addLast(3)
println(stack.removeLast())   // 3
println(stack.last())         // 2 (peek)

// 큐
val queue = ArrayDeque<Int>()
queue.addLast(1); queue.addLast(2); queue.addLast(3)
println(queue.removeFirst())  // 1
println(queue.first())        // 2 (peek)
```

> [!TIP]
> Java의 `Stack` 클래스는 오래된 설계(동기화 비용)라서 잘 쓰지 않아요. **`ArrayDeque`** 를 쓰세요.

## 스택이 쓰이는 곳

| 곳 | 설명 |
|---|---|
| **함수 호출 (콜 스택)** | 함수를 부를 때마다 쌓이고, 끝나면 빠짐. 재귀가 너무 깊으면 `StackOverflowError` |
| **뒤로 가기** | 화면 이동 기록 = 백스택 (Android Navigation, Flutter Navigator) |
| 실행 취소 (Undo) | 마지막 작업부터 되돌리기 |
| 괄호 검사, 계산기 | 짝 맞추기, 후위 표기식 |
| [DFS](../../03-algorithms/dfs-bfs/) | 깊이 우선 탐색 |

### 예제: 괄호 짝 검사

```kotlin
fun isValid(s: String): Boolean {
    val pairs = mapOf(')' to '(', ']' to '[', '}' to '{')
    val stack = ArrayDeque<Char>()
    for (c in s) {
        when (c) {
            '(', '[', '{' -> stack.addLast(c)
            ')', ']', '}' -> if (stack.removeLastOrNull() != pairs[c]) return false
        }
    }
    return stack.isEmpty()
}

println(isValid("([]){}"))   // true
println(isValid("([)]"))     // false
```

## 큐가 쓰이는 곳

| 곳 | 설명 |
|---|---|
| **이벤트 처리** | 메인 스레드의 메시지 큐 (터치, 그리기 이벤트를 순서대로) |
| 작업 대기열 | 다운로드 순서, 프린터 대기열 |
| 메시지 큐 | 서버 간 비동기 통신 (Kafka, RabbitMQ) |
| [BFS](../../03-algorithms/dfs-bfs/) | 너비 우선 탐색, 최단 거리 |

> [!NOTE]
> Android의 `Looper`/`Handler`, Flutter·Dart의 **이벤트 루프**가 모두 **큐**예요. 메인 스레드는 큐에서 이벤트를 하나씩 꺼내 처리해요. 하나가 오래 걸리면 뒤의 이벤트(터치, 화면 그리기)가 줄줄이 밀려서 앱이 버벅여요.

## 변형

| 이름 | 특징 |
|---|---|
| **덱 (Deque)** | 양쪽 끝에서 넣고 빼기 가능 (스택 + 큐) |
| **원형 큐** | 배열 끝과 처음을 이어서 공간 재사용 (`ArrayDeque` 내부 구조) |
| **우선순위 큐** | 넣은 순서가 아니라 **우선순위**대로 나옴 → [힙](../heap/) |

## 정리

- 스택 = **LIFO**(접시), 큐 = **FIFO**(줄), 모든 연산 **O(1)**.
- 스택: **콜 스택, 뒤로 가기, Undo, DFS** / 큐: **이벤트 루프, 작업 대기열, BFS**.
- Kotlin에서는 둘 다 **`ArrayDeque`**.
