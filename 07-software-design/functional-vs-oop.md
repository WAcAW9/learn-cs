---
title: 함수형 vs 객체지향
description: 상태와 동작을 객체로 묶는 객체지향과 순수 함수와 불변 데이터를 중심에 두는 함수형 프로그래밍의 핵심 개념을 비교하고, Kotlin과 Dart에서 함께 쓰는 법을 정리해요.
updated: 2026-12-12
tags: [cs, 설계, 함수형]
---

## 무엇인가?

| | 객체지향 (OOP) | 함수형 (FP) |
|---|---|---|
| 중심 | **객체** (상태 + 동작) | **함수** (입력 → 출력) |
| 상태 | 객체 안에서 **바뀜** | **불변**, 새 값을 만듦 |
| 프로그램 | 객체들이 메시지를 주고받음 | 함수를 **조합**한 데이터 변환 파이프라인 |
| 강점 | 현실 개념 모델링, 캡슐화 | **예측 가능**, 테스트 쉬움, 동시성에 안전 |

둘은 **경쟁이 아니라 도구**예요. Kotlin, Dart, Swift 같은 현대 언어는 둘을 **섞어 쓰도록** 설계됐어요.

## 함수형의 핵심 개념

### 1. 순수 함수 (Pure Function)

- **같은 입력 → 항상 같은 출력**
- **부수 효과 없음** (밖의 변수 변경, 파일·네트워크·로그 출력 X)

```kotlin
// ✅ 순수
fun totalPrice(items: List<Item>): Long = items.sumOf { it.price * it.qty }

// ❌ 순수하지 않음: 밖의 상태를 읽고 바꿈
var discount = 0.1
var lastTotal = 0L
fun totalPriceImpure(items: List<Item>): Long {
    lastTotal = (items.sumOf { it.price * it.qty } * (1 - discount)).toLong()
    return lastTotal
}
```

순수 함수는 **테스트가 쉽고**(입력만 주면 됨), **어디서 몇 번 불러도 안전**해요.

### 2. 불변성 (Immutability)

값을 바꾸지 않고 **바뀐 새 값을 만들어요.**

```kotlin
data class Todo(val title: String, val done: Boolean)

val todo = Todo("장보기", done = false)
val finished = todo.copy(done = true)      // 원본은 그대로

val list = listOf(1, 2, 3)
val added = list + 4                       // 새 리스트
```

> [!TIP]
> 불변 데이터는 **여러 스레드가 동시에 읽어도 안전**해요(→ [동기화](../../04-os/synchronization/)). 그리고 Compose·Flutter는 "**새 객체 = 바뀜**"으로 변경을 감지하기 때문에, UI 상태는 불변 + `copy`로 다루는 게 정석이에요.

### 3. 일급 함수와 고차 함수

함수를 **값처럼** 변수에 담고, 인자로 넘기고, 반환해요.

```kotlin
val isAdult: (User) -> Boolean = { it.age >= 18 }

fun <T> retry(times: Int, block: () -> T): T {          // 함수를 받는 고차 함수
    repeat(times - 1) { runCatching(block).onSuccess { return it } }
    return block()
}
```

### 4. 선언형 데이터 변환

"**어떻게**(반복문)" 대신 "**무엇을**(변환 단계)"을 써요.

```kotlin
// 명령형
val names = mutableListOf<String>()
for (u in users) {
    if (u.age >= 18) names.add(u.name.uppercase())
}
names.sort()

// 함수형
val names2 = users
    .filter { it.age >= 18 }
    .map { it.name.uppercase() }
    .sorted()
```

## 객체지향의 강점이 필요한 곳

- 상태와 규칙을 **함께 지켜야** 할 때 (캡슐화된 `BankAccount`)
- **생명주기**가 있는 것들 (ViewModel, 화면, 연결)
- 인터페이스와 다형성으로 **구현을 갈아 끼울** 때 (Repository, DI)

## 현대 앱 = 둘의 조합

```text
       객체지향의 틀                         함수형의 내용
┌──────────────────────────┐
│ ViewModel (객체, 생명주기) │   uiState = repository.items
│                           │       .map { it.filter(...) }        ← 순수 변환
│  private _state (캡슐화)   │   _state.update { it.copy(...) }      ← 불변 갱신
└──────────────────────────┘
       UI = f(state)  ← Compose / Flutter: 상태를 받아 화면을 반환하는 "함수"
```

| 현대 기술 | 함수형 아이디어 |
|---|---|
| **Compose, Flutter** | UI = 상태의 함수, 불변 상태 |
| **Flow, Stream** | `map`, `filter`, `combine`으로 데이터 흐름 변환 |
| Redux, MVI | `(이전 상태, 액션) -> 새 상태` 순수 리듀서 |
| sealed class / `Result` | 예외 대신 **값으로** 성공·실패 표현 |

> [!NOTE]
> 실제 앱은 네트워크·DB·화면 같은 **부수 효과가 꼭 필요**해요. 함수형 스타일의 핵심은 부수 효과를 없애는 게 아니라, **가장자리(Repository, 이벤트 처리)로 몰아두고 가운데 로직은 순수하게** 유지하는 거예요.

## 정리

- OOP = **상태 + 동작을 객체로**, FP = **순수 함수 + 불변 데이터**.
- FP 핵심: **순수 함수 · 불변성(copy) · 고차 함수 · 선언형 변환(map/filter)**.
- 현대 앱은 **객체지향의 틀 + 함수형의 내용**, 부수 효과는 가장자리로.
