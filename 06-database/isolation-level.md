---
title: 격리 수준
description: 동시에 실행되는 트랜잭션 사이에서 생기는 더티 리드, 반복 불가능한 읽기, 팬텀 리드와 이를 막는 네 가지 격리 수준, 갱신 손실과 락을 정리해요.
updated: 2026-12-12
tags: [cs, 데이터베이스, 트랜잭션, 동시성]
---

## 무엇인가?

ACID의 **I(격리성)** 를 완벽하게 지키면 트랜잭션을 **한 줄로 세워서 하나씩** 실행하는 것과 같아요. 안전하지만 **느려요.** 그래서 DB는 **격리 수준**으로 "얼마나 엄격하게 격리할지" 고르게 해줘요.

> 격리를 **느슨하게** 할수록 → 빠르지만 → **이상한 현상**이 생길 수 있어요.

## 생길 수 있는 문제 3가지

### 1. 더티 리드 (Dirty Read)

**아직 COMMIT 안 된** 값을 읽음.

```text
T1: UPDATE 잔액 = 0 (아직 커밋 안 함)
T2:                          SELECT 잔액 → 0  ← 이상!
T1: ROLLBACK (잔액은 원래 10만원)
→ T2는 존재한 적 없는 값을 봤음
```

### 2. 반복 불가능한 읽기 (Non-Repeatable Read)

같은 트랜잭션에서 **같은 행을 두 번 읽었는데 값이 다름**.

```text
T1: SELECT 가격 → 1000
T2:                UPDATE 가격 = 1200; COMMIT
T1: SELECT 가격 → 1200   ← 이상! (같은 트랜잭션인데 달라짐)
```

### 3. 팬텀 리드 (Phantom Read)

같은 조건으로 두 번 조회했는데 **없던 행이 생기거나 사라짐**.

```text
T1: SELECT COUNT(*) WHERE 나이 > 20 → 5
T2:                INSERT (나이 25); COMMIT
T1: SELECT COUNT(*) WHERE 나이 > 20 → 6   ← 이상! (유령 행)
```

## 4가지 격리 수준

| 격리 수준 | 더티 리드 | 반복 불가능 | 팬텀 | 성능 |
|---|---|---|---|---|
| **READ UNCOMMITTED** | 발생 | 발생 | 발생 | 가장 빠름 |
| **READ COMMITTED** | ✅ 방지 | 발생 | 발생 | |
| **REPEATABLE READ** | ✅ | ✅ 방지 | 발생 (표준 기준) | |
| **SERIALIZABLE** | ✅ | ✅ | ✅ 방지 | 가장 느림 |

> [!NOTE]
> **기본값은 DB마다 달라요.**
> - PostgreSQL, Oracle, SQL Server: **READ COMMITTED**
> - MySQL(InnoDB): **REPEATABLE READ** (자체 방식으로 팬텀도 상당 부분 막음)
> - SQLite: 쓰기를 한 번에 하나만 허용해서 사실상 **SERIALIZABLE**에 가까움

## MVCC: 읽기가 쓰기를 막지 않게

요즘 DB는 대부분 **MVCC(다중 버전 동시성 제어)** 를 써요. 행을 바꿀 때 **옛 버전을 남겨 두고**, 각 트랜잭션은 **자기가 시작한 시점의 스냅샷**을 읽어요.

```text
T1 시작 (스냅샷: 가격 1000)
T2: 가격 1200으로 변경, 커밋 → 새 버전 생성
T1: SELECT 가격 → 1000 (자기 스냅샷 기준)  → 반복 가능한 읽기
```

읽기는 잠금 없이 옛 버전을 보니 **읽기와 쓰기가 서로 기다리지 않아요.**

## 격리 수준으로도 안 막히는 것: 갱신 손실

```text
재고 = 10
T1: SELECT 재고 → 10            T2: SELECT 재고 → 10
T1: UPDATE 재고 = 10 - 1 = 9    T2: UPDATE 재고 = 10 - 1 = 9
→ 두 개 팔렸는데 재고는 9   ← 이상! (Lost Update)
```

해결 방법:

```sql
-- 1. 원자적 UPDATE: 읽고 계산하지 말고 DB에서 바로
UPDATE products SET stock = stock - 1 WHERE id = 7 AND stock > 0;

-- 2. 비관적 락: 읽을 때 잠금
SELECT stock FROM products WHERE id = 7 FOR UPDATE;

-- 3. 낙관적 락: 버전 번호로 충돌 감지
UPDATE products SET stock = 9, version = version + 1
WHERE id = 7 AND version = 3;     -- 0행이 바뀌었으면 누가 먼저 바꾼 것 → 재시도
```

| | 비관적 락 | 낙관적 락 |
|---|---|---|
| 가정 | 충돌이 **자주** 날 것 | 충돌이 **드물** 것 |
| 방식 | 미리 잠금 | 저장할 때 버전 확인 |
| 단점 | 기다림, 교착 가능 | 충돌 시 재시도 필요 |

> [!TIP]
> 낙관적 락은 앱에서도 써요. 여러 기기에서 같은 메모를 고칠 때 서버가 `version`이나 `updatedAt`을 비교해서 **409 Conflict**를 돌려주는 방식이에요. → [HTTP](../../05-network/http/)

## 정리

- 격리를 느슨하게 할수록 빠르지만 **더티 리드 · 반복 불가능한 읽기 · 팬텀 리드**가 생김.
- **READ UNCOMMITTED < READ COMMITTED < REPEATABLE READ < SERIALIZABLE**, 기본값은 DB마다 다름.
- 요즘 DB는 **MVCC**, 갱신 손실은 **원자적 UPDATE · 비관적 락 · 낙관적 락(version)** 으로.
