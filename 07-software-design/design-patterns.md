---
title: 디자인 패턴
description: 자주 만나는 설계 문제의 검증된 해법인 디자인 패턴 중 앱 개발에서 많이 쓰는 싱글톤, 팩토리, 빌더, 옵저버, 전략, 어댑터, 데코레이터, 파사드를 정리해요.
updated: 2026-12-12
tags: [cs, 설계, 디자인패턴]
---

## 무엇인가?

**디자인 패턴**은 자주 반복되는 설계 문제에 대한 **이름 붙은 해법**이에요. 고유명사처럼 "여기 옵저버 패턴 쓰자"라고 말하면 팀이 바로 이해할 수 있어요.

| 분류 | 관심사 | 이 페이지의 패턴 |
|---|---|---|
| **생성** | 객체를 어떻게 만들까 | 싱글톤, 팩토리, 빌더 |
| **구조** | 객체를 어떻게 조합할까 | 어댑터, 데코레이터, 파사드 |
| **행위** | 객체끼리 어떻게 소통할까 | 옵저버, 전략 |

> [!NOTE]
> 이미 쓰고 있는 것들이 많아요. 패턴을 외우기보다 "**아, 이게 그거였구나**"를 연결하는 게 목표예요.

## 생성 패턴

### 싱글톤 (Singleton)

**인스턴스가 딱 하나**만 있게 해요.

```kotlin
object AppConfig {                 // Kotlin object = 싱글톤
    val baseUrl = "https://api.example.com/"
}
```

쓰는 곳: DB, Retrofit 클라이언트, 이미지 로더 (만들기 비싸고 하나면 충분한 것)

> [!WARNING]
> 전역 싱글톤을 직접 부르면 **테스트에서 바꿔 끼우기 어려워요.** DI 컨테이너의 `@Singleton`처럼 **"하나만 만들되 주입받는"** 방식이 더 좋아요.

### 팩토리 (Factory)

**어떤 객체를 만들지 결정하는 일**을 한 곳에 모아요.

```kotlin
sealed interface Notification { fun send(msg: String) }
class PushNotification : Notification { override fun send(msg: String) { } }
class EmailNotification : Notification { override fun send(msg: String) { } }

object NotificationFactory {
    fun create(channel: String): Notification = when (channel) {
        "push" -> PushNotification()
        "email" -> EmailNotification()
        else -> error("지원하지 않는 채널: $channel")
    }
}
```

예: `ViewModelProvider.Factory`, `Retrofit.create()`

### 빌더 (Builder)

옵션이 많은 객체를 **단계별로** 만들어요.

```kotlin
val client = OkHttpClient.Builder()
    .connectTimeout(10, TimeUnit.SECONDS)
    .addInterceptor(logging)
    .build()

val notification = NotificationCompat.Builder(context, channelId)
    .setContentTitle("알림")
    .setSmallIcon(R.drawable.ic)
    .build()
```

> [!TIP]
> Kotlin에서는 **기본값이 있는 이름 붙은 인자**(`Config(timeout = 10, retry = 3)`)와 `apply { }`로 빌더 없이도 같은 효과를 낼 수 있어요. 빌더는 Java 라이브러리에서 많이 만나요.

## 행위 패턴

### 옵저버 (Observer)

**상태가 바뀌면 구독자에게 자동으로 알려요.**

```kotlin
class Counter {
    private val _count = MutableStateFlow(0)
    val count: StateFlow<Int> = _count        // 구독 가능

    fun increment() { _count.value++ }        // 바뀌면 구독자 모두에게 전달
}

// 구독
lifecycleScope.launch { counter.count.collect { println("현재: $it") } }
```

예: **Flow/StateFlow**, LiveData, Flutter의 `ChangeNotifier`·Stream, 버튼 클릭 리스너. 반응형 UI(Compose, Flutter)의 기본이에요.

### 전략 (Strategy)

**알고리즘을 갈아 끼울 수 있게** 해요.

```kotlin
fun interface SortStrategy { fun sort(items: List<Product>): List<Product> }

val byPrice = SortStrategy { it.sortedBy { p -> p.price } }
val byRating = SortStrategy { it.sortedByDescending { p -> p.rating } }

class ProductList(var strategy: SortStrategy) {
    fun show(items: List<Product>) = strategy.sort(items)
}
```

예: `Comparator`, 결제 수단 ([OCP 예제](../solid/)), Kotlin의 **람다 전달** 자체가 가벼운 전략 패턴이에요.

## 구조 패턴

### 어댑터 (Adapter)

**모양이 맞지 않는 인터페이스를 맞춰** 줘요. 110V ↔ 220V 변환 플러그.

```kotlin
// 서버 응답(DTO)을 앱 모델로
fun UserDto.toDomain() = User(id = id, name = userName)

// 옛 콜백 API를 코루틴으로
suspend fun Location.awaitLast(client: FusedLocationProviderClient) =
    suspendCancellableCoroutine { cont ->
        client.lastLocation.addOnSuccessListener { cont.resume(it) }
    }
```

예: RecyclerView **Adapter**(데이터 → View), Retrofit **CallAdapter**

### 데코레이터 (Decorator)

원래 객체를 **감싸서 기능을 덧붙여요.** 원래 코드는 그대로.

```kotlin
interface Repository { suspend fun load(): List<Item> }

class LoggingRepository(private val inner: Repository) : Repository {
    override suspend fun load(): List<Item> {
        val start = System.currentTimeMillis()
        return inner.load().also { println("load: ${System.currentTimeMillis() - start}ms") }
    }
}

val repo: Repository = LoggingRepository(CachingRepository(NetworkRepository()))
```

예: OkHttp **인터셉터**, Java IO의 `BufferedReader(FileReader(...))`, Compose **Modifier** 체인

### 파사드 (Facade)

복잡한 여러 하위 시스템 앞에 **간단한 창구 하나**를 둬요.

```kotlin
class CheckoutFacade(
    private val cart: CartRepository,
    private val payment: PaymentService,
    private val inventory: InventoryService,
    private val notifier: Notifier,
) {
    suspend fun placeOrder(): Result<Order> { /* 4개 시스템을 순서대로 조율 */ TODO() }
}
// 화면은 placeOrder() 하나만 알면 됨
```

예: **Repository**(여러 데이터 소스 앞의 창구), UseCase

## 정리

- 패턴 = 반복되는 문제의 **이름 붙은 해법**, 팀의 공용어.
- 생성: **싱글톤(DI로) · 팩토리 · 빌더** / 행위: **옵저버(Flow) · 전략(람다)**.
- 구조: **어댑터(DTO 변환) · 데코레이터(인터셉터, Modifier) · 파사드(Repository)**.
