---
title: 객체지향 4대 특성
description: 객체지향 프로그래밍의 캡슐화, 추상화, 상속, 다형성을 Kotlin 예제로 설명하고, 상속보다 조합을 권하는 이유까지 정리해요.
updated: 2026-12-12
tags: [cs, 설계, oop]
---

## 무엇인가?

**객체지향 프로그래밍(OOP)** 은 프로그램을 **데이터와 그 데이터를 다루는 동작을 묶은 "객체"** 들의 협력으로 만드는 방식이에요.

```kotlin
class BankAccount(private var balance: Long) {     // 데이터
    fun deposit(amount: Long) { balance += amount } // 동작
}
```

4대 특성은 **캡슐화 · 추상화 · 상속 · 다형성**이에요.

## 1. 캡슐화 (Encapsulation)

**데이터를 숨기고, 정해진 방법으로만** 바꿀 수 있게 해요.

```kotlin
class BankAccount(initial: Long) {
    var balance: Long = initial
        private set                              // 밖에서 직접 바꿀 수 없음

    fun withdraw(amount: Long) {
        require(amount > 0) { "금액은 양수여야 해요" }
        require(amount <= balance) { "잔액이 부족해요" }
        balance -= amount                        // 규칙을 통과해야만 변경
    }
}

val acc = BankAccount(10_000)
// acc.balance = -999   ❌ 컴파일 에러
acc.withdraw(3_000)     // ✅
```

**왜?** 잔액이 음수가 되는 일이 **절대 생기지 않음**을 이 클래스 하나만 보면 보장할 수 있어요.

> [!TIP]
> ViewModel의 `private val _uiState = MutableStateFlow(...)` + `val uiState = _uiState.asStateFlow()` 패턴이 바로 캡슐화예요. 상태는 ViewModel만 바꿀 수 있어요.

## 2. 추상화 (Abstraction)

**복잡한 내부는 감추고 핵심 기능만** 드러내요. "무엇을 하는지"만 알면 "어떻게 하는지"는 몰라도 돼요.

```kotlin
interface ImageLoader {
    suspend fun load(url: String): Bitmap
}
// 쓰는 쪽은 캐시, 네트워크, 디코딩 과정을 몰라도 됨
```

자동차 운전자는 엔진 구조를 몰라도 **핸들·페달(인터페이스)** 만 알면 운전할 수 있어요.

## 3. 상속 (Inheritance)

기존 클래스의 기능을 **물려받아** 확장해요.

```kotlin
open class Animal(val name: String) {
    open fun sound() = "..."
    fun introduce() = "$name: ${sound()}"
}

class Dog(name: String) : Animal(name) {
    override fun sound() = "멍멍"
}

println(Dog("바둑이").introduce())   // 바둑이: 멍멍
```

> [!NOTE]
> Kotlin 클래스는 기본이 `final`이라 `open`을 붙여야 상속할 수 있어요. **의도하지 않은 상속을 막으려는** 설계예요.

## 4. 다형성 (Polymorphism)

**같은 호출이 객체에 따라 다르게 동작**해요.

```kotlin
interface Shape { fun area(): Double }
class Circle(val r: Double) : Shape { override fun area() = Math.PI * r * r }
class Rect(val w: Double, val h: Double) : Shape { override fun area() = w * h }

val shapes: List<Shape> = listOf(Circle(1.0), Rect(2.0, 3.0))
shapes.forEach { println(it.area()) }    // 각자 자기 방식으로 계산
```

`Shape`만 알고 쓰는 코드는 **새 도형이 추가돼도 바뀌지 않아요.** 이게 다형성의 힘이에요.

| 종류 | 의미 |
|---|---|
| **오버라이딩** | 하위 클래스가 상위 메서드를 **재정의** (위 예) — 실행 시점에 결정 |
| 오버로딩 | 이름은 같고 **매개변수가 다른** 함수 여러 개 — 컴파일 시점에 결정 |

## 상속보다 조합 (Composition over Inheritance)

상속은 강력하지만 **부모가 바뀌면 자식이 모두 영향**을 받고, 계층이 깊어지면 이해하기 어려워요.

```kotlin
// ❌ 상속으로 기능 섞기: 로그도 남기고 캐시도 하는 저장소?
// class CachedLoggingRepository : LoggingRepository() ... 계층 폭발

// ✅ 조합: 필요한 부품을 갖고 있기 (has-a)
class MemoRepository(
    private val api: MemoApi,
    private val cache: Cache,
    private val logger: Logger,
)
```

| | 상속 (is-a) | 조합 (has-a) |
|---|---|---|
| 관계 | 개는 동물**이다** | 자동차는 엔진을 **가진다** |
| 결합도 | 강함 | 약함 |
| 바꾸기 | 컴파일 시점 고정 | 실행 중에도 부품 교체 가능 (테스트에 가짜 주입) |

> [!TIP]
> Compose와 Flutter가 좋은 예예요. 버튼을 **상속해서** 커스텀하지 않고, 작은 컴포넌트를 **조합해서** 화면을 만들어요.

## 정리

- **캡슐화**: 데이터를 숨기고 규칙으로만 변경 / **추상화**: 핵심만 드러냄.
- **상속**: 물려받아 확장 / **다형성**: 같은 호출, 객체마다 다른 동작.
- 실무 원칙: **상속보다 조합**, 인터페이스에 의존하기.
