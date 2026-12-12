---
title: SOLID 원칙
description: 변경에 강한 객체지향 설계를 위한 다섯 가지 원칙 SRP, OCP, LSP, ISP, DIP를 나쁜 예와 좋은 예로 비교해서 정리해요.
updated: 2026-12-12
tags: [cs, 설계, solid]
---

## 무엇인가?

**SOLID**는 "**고치기 쉽고, 기능을 더하기 쉬운**" 코드를 만들기 위한 5가지 설계 원칙의 앞 글자예요.

| 원칙 | 한 줄 요약 |
|---|---|
| **S**RP 단일 책임 | 클래스는 **바뀌는 이유가 하나**여야 한다 |
| **O**CP 개방-폐쇄 | 확장에는 **열려** 있고, 수정에는 **닫혀** 있어야 한다 |
| **L**SP 리스코프 치환 | 자식은 부모 자리에 넣어도 **문제없이 동작**해야 한다 |
| **I**SP 인터페이스 분리 | 쓰지 않는 메서드에 **의존하지 않게** 인터페이스를 작게 |
| **D**IP 의존 역전 | 구체 클래스가 아니라 **추상(인터페이스)에 의존** |

## S — 단일 책임 원칙

```kotlin
// ✗ 화면, 네트워크, 저장, 포맷팅을 한 클래스가
class UserManager {
    fun fetchUser(id: Long): User { /* HTTP */ }
    fun saveToDb(user: User) { /* SQL */ }
    fun formatBirthday(user: User): String { /* 날짜 포맷 */ }
    fun showOnScreen(user: User) { /* UI */ }
}
```

API가 바뀌어도, DB가 바뀌어도, 디자인이 바뀌어도 **이 클래스를 고쳐야** 해요.

```kotlin
// ✓ 이유별로 나누기
class UserApi            // 서버 명세가 바뀌면
class UserDao            // DB 구조가 바뀌면
class UserRepository     // 데이터 정책이 바뀌면
class ProfileViewModel   // 화면 동작이 바뀌면
```

## O — 개방-폐쇄 원칙

```kotlin
// ✗ 결제 수단이 늘 때마다 이 함수를 고쳐야 함
fun pay(type: String, amount: Long) = when (type) {
    "card" -> { /* ... */ }
    "kakao" -> { /* ... */ }
    // "toss" 추가하려면 여기 수정...
    else -> error("unknown")
}

// ✓ 새 결제 수단은 클래스를 "추가"만
interface PaymentMethod { fun pay(amount: Long) }
class CardPayment : PaymentMethod { override fun pay(amount: Long) { /* ... */ } }
class KakaoPayment : PaymentMethod { override fun pay(amount: Long) { /* ... */ } }

class Checkout(private val method: PaymentMethod) {
    fun complete(amount: Long) = method.pay(amount)     // 이 코드는 바뀌지 않음
}
```

> [!NOTE]
> `when` 자체가 나쁜 건 아니에요. Kotlin의 **sealed class + when**은 "종류가 정해진 경우"에 컴파일러가 빠짐없이 확인해줘서 좋아요. 종류가 **계속 늘어나는** 곳이라면 인터페이스가 맞아요.

## L — 리스코프 치환 원칙

```kotlin
// ✗ 유명한 예: 정사각형은 직사각형이다?
open class Rectangle { open var width = 0; open var height = 0 }
class Square : Rectangle() {
    override var width get() = super.width; set(v) { super.width = v; super.height = v }
    override var height get() = super.height; set(v) { super.width = v; super.height = v }
}

fun resize(r: Rectangle) {
    r.width = 5; r.height = 4
    check(r.width * r.height == 20)     // Square를 넣으면 16 → 깨짐!
}
```

자식이 부모의 **약속(동작 규칙)** 을 어기면 부모 타입으로 쓰는 코드가 망가져요. "수학적으로 is-a"보다 **"동작이 호환되는가"** 가 기준이에요.

## I — 인터페이스 분리 원칙

```kotlin
// ✗ 너무 큰 인터페이스
interface Machine { fun print(); fun scan(); fun fax() }
class SimplePrinter : Machine {
    override fun print() { /* ok */ }
    override fun scan() = throw UnsupportedOperationException()   // 억지 구현
    override fun fax() = throw UnsupportedOperationException()
}

// ✓ 작게 나누기
interface Printer { fun print() }
interface Scanner { fun scan() }
class SimplePrinter : Printer { override fun print() { } }
class OfficeMachine : Printer, Scanner { /* ... */ }
```

## D — 의존 역전 원칙

```kotlin
// ✗ ViewModel이 구체 클래스에 직접 의존
class MemoViewModel : ViewModel() {
    private val repo = RoomMemoRepository(AppDatabase.get())   // DB를 바꾸거나 테스트하기 어려움
}

// ✓ 인터페이스에 의존하고, 구현은 밖에서 넣어줌
interface MemoRepository { suspend fun all(): List<Memo> }

class MemoViewModel(private val repo: MemoRepository) : ViewModel()

// 실제 앱: RoomMemoRepository 주입 (Hilt)
// 테스트:  FakeMemoRepository 주입
```

```text
의존 방향
✗  ViewModel ──▶ RoomMemoRepository
✓  ViewModel ──▶ MemoRepository(인터페이스) ◀── RoomMemoRepository
                    (상위가 정한 약속을 하위가 구현 → "역전")
```

> [!TIP]
> DIP를 편하게 해주는 도구가 **의존성 주입(DI)** 이에요. Hilt(Android), get_it·Riverpod(Flutter)이 그 역할을 해요.

## 너무 지키려다 생기는 문제

> [!WARNING]
> 원칙은 **도구**예요. 작은 앱에서 모든 클래스에 인터페이스를 만들면 오히려 코드만 늘어요. "**이 부분이 앞으로 바뀌거나 늘어날까?**", "**테스트에서 바꿔 끼워야 할까?**"에 "예"일 때 적용하세요.

## 정리

- **SRP** 바뀌는 이유 하나 · **OCP** 추가로 확장 · **LSP** 자식은 부모의 약속을 지킴.
- **ISP** 작은 인터페이스 · **DIP** 인터페이스에 의존하고 구현은 주입.
- 목표는 **변경에 강한 코드**, 필요할 때 적용.
