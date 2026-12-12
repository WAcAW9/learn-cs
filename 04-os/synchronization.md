---
title: 동기화 (뮤텍스 · 세마포어)
description: 여러 스레드가 같은 데이터를 동시에 바꿀 때 생기는 경쟁 상태와 임계 구역, 뮤텍스·세마포어·원자적 연산으로 해결하는 방법을 정리해요.
updated: 2026-12-12
tags: [cs, 운영체제, 동시성]
---

## 문제: 경쟁 상태 (Race Condition)

두 스레드가 같은 변수를 동시에 바꾸면 결과가 **실행할 때마다 달라져요.**

```kotlin
var count = 0

fun main() {
    val threads = List(2) {
        Thread { repeat(100_000) { count++ } }
    }
    threads.forEach { it.start() }
    threads.forEach { it.join() }
    println(count)     // 200000 이어야 하는데… 13만, 15만 등 매번 다름
}
```

`count++`는 한 줄이지만 실제로는 **3단계**예요.

```text
스레드 A               스레드 B
1. count 읽기 (0)
                       1. count 읽기 (0)
2. +1 계산 (1)
                       2. +1 계산 (1)
3. count에 쓰기 (1)
                       3. count에 쓰기 (1)   ← 두 번 더했는데 1!
```

- **임계 구역(Critical Section)**: 공유 데이터를 다루는 코드 구간. **한 번에 하나만** 들어가야 해요.
- **동기화**: 임계 구역에 하나씩만 들어가도록 조율하는 것.

## 해결 1: 뮤텍스 (Mutex, 락)

**열쇠가 하나뿐인 화장실**이에요. 열쇠(락)를 가진 스레드만 들어가고, 나머지는 기다려요.

```kotlin
val lock = Any()
var count = 0

Thread {
    repeat(100_000) {
        synchronized(lock) {     // 락 획득 → 임계 구역 → 락 해제
            count++
        }
    }
}
```

```kotlin
// Java 스타일
val lock = ReentrantLock()
lock.lock()
try { count++ } finally { lock.unlock() }   // 예외가 나도 반드시 해제
```

## 해결 2: 세마포어 (Semaphore)

**열쇠가 N개인 주차장**이에요. 동시에 **최대 N개**까지 들어갈 수 있어요.

```kotlin
val semaphore = java.util.concurrent.Semaphore(3)   // 동시에 3개까지

fun download(url: String) {
    semaphore.acquire()          // 자리 하나 차지 (없으면 대기)
    try {
        // 다운로드
    } finally {
        semaphore.release()      // 자리 반납
    }
}
```

| | 뮤텍스 | 세마포어 |
|---|---|---|
| 동시 진입 | **1개** | **N개** |
| 용도 | 공유 데이터 보호 | 자원 개수 제한 (DB 연결 풀, 동시 다운로드 수) |
| 소유 | 잠근 스레드가 풀어야 함 | 누구나 release 가능 |

> [!NOTE]
> 세마포어 N = 1이면 뮤텍스와 비슷하게 동작해서 **이진 세마포어**라고 불러요.

## 해결 3: 원자적 연산 (Atomic)

간단한 숫자 증가라면 락 없이 **CPU가 한 번에 처리하는 명령어(CAS: Compare-And-Swap)** 를 써요. 더 빠르고 간단해요.

```kotlin
val count = java.util.concurrent.atomic.AtomicInteger(0)
repeat(100_000) { count.incrementAndGet() }    // 항상 정확
```

## 코루틴에서는?

코루틴도 여러 스레드(`Dispatchers.Default`)에서 돌면 같은 문제가 생겨요.

```kotlin
val mutex = kotlinx.coroutines.sync.Mutex()
var count = 0

suspend fun increment() {
    mutex.withLock { count++ }       // 기다리는 동안 스레드를 막지 않고 suspend
}

val limiter = kotlinx.coroutines.sync.Semaphore(3)
suspend fun download(url: String) = limiter.withPermit { /* ... */ }
```

> [!WARNING]
> 코루틴 안에서 `synchronized` 블록 안에서 **suspend 함수를 부르면 안 돼요.** 락을 잡은 채로 다른 스레드에서 재개될 수 있어요. 코루틴에서는 **`Mutex`** 를 쓰세요.

### 가장 좋은 방법: 공유하지 않기

> [!TIP]
> 동기화는 어렵고 버그가 찾기 힘들어요. 가능하면 **공유 상태 자체를 없애세요.**
> - **불변 데이터**(`val`, `data class` + `copy`)는 동시에 읽어도 안전해요.
> - 상태를 **한 곳(한 스레드·한 코루틴)에서만** 바꾸고, 다른 곳은 메시지를 보내요 (Android의 메인 스레드 UI, Dart의 **Isolate**, `StateFlow.update { }`).

```kotlin
// StateFlow.update는 내부적으로 CAS로 안전하게 갱신
_uiState.update { it.copy(count = it.count + 1) }
```

## 고전 문제 맛보기

| 문제 | 핵심 |
|---|---|
| 생산자-소비자 | 버퍼가 가득 차면 생산자 대기, 비면 소비자 대기 (→ `Channel`, `BlockingQueue`) |
| 읽기-쓰기 | 읽기는 동시에 여럿, 쓰기는 혼자 (→ `ReadWriteLock`) |
| 식사하는 철학자 | 락을 여러 개 잡다가 서로 기다림 → [교착 상태](../deadlock/) |

## 정리

- 공유 데이터를 동시에 바꾸면 **경쟁 상태**, 보호할 구간이 **임계 구역**.
- **뮤텍스(1개)**, **세마포어(N개)**, 간단한 값은 **Atomic(CAS)**, 코루틴은 **`Mutex`/`Semaphore`**.
- 최선은 **공유하지 않기**: 불변 데이터와 한 곳에서만 상태 변경.
