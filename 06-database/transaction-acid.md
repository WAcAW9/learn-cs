---
title: 트랜잭션과 ACID
description: 여러 작업을 하나로 묶어 모두 성공하거나 모두 취소되게 하는 트랜잭션과 ACID 속성, COMMIT과 ROLLBACK, 로그와 잠금으로 보장하는 원리를 정리해요.
updated: 2026-12-12
tags: [cs, 데이터베이스, 트랜잭션]
---

## 무엇인가?

**트랜잭션(Transaction)** 은 **"전부 성공하거나, 전부 없던 일로"** 처리되어야 하는 작업 묶음이에요.

대표 예: 계좌 이체

```sql
UPDATE accounts SET balance = balance - 10000 WHERE id = 1;   -- A 출금
UPDATE accounts SET balance = balance + 10000 WHERE id = 2;   -- B 입금
```

첫 줄만 실행되고 서버가 꺼지면? **A의 돈만 사라져요.** 두 줄을 하나의 트랜잭션으로 묶어야 해요.

```sql
BEGIN;
UPDATE accounts SET balance = balance - 10000 WHERE id = 1;
UPDATE accounts SET balance = balance + 10000 WHERE id = 2;
COMMIT;        -- 모두 확정
-- 중간에 문제가 생기면 ROLLBACK; → 모두 취소
```

## ACID

트랜잭션이 지켜야 하는 4가지 성질이에요.

| 성질 | 의미 | 이체 예 |
|---|---|---|
| **A**tomicity (원자성) | **전부 아니면 전무** | 출금만 되고 입금 안 되는 일은 없음 |
| **C**onsistency (일관성) | 규칙(제약 조건)을 **항상 지킨** 상태로 | 잔액이 음수가 되면 안 된다는 규칙 유지 |
| **I**solation (격리성) | 동시에 실행돼도 **서로 간섭하지 않는 것처럼** | 이체 중간 상태를 다른 트랜잭션이 보지 못함 |
| **D**urability (지속성) | COMMIT되면 **전원이 꺼져도 남음** | 이체 완료 후 정전돼도 기록 유지 |

## 어떻게 보장할까?

| 성질 | 주요 수단 |
|---|---|
| 원자성 | **Undo 로그**: 바꾸기 전 값을 기록 → 실패하면 되돌림 |
| 지속성 | **WAL(Write-Ahead Log)**: 데이터보다 **로그를 먼저 디스크에** 기록 → 재시작 시 로그로 복구 |
| 격리성 | **잠금(Lock)**, **MVCC**(버전 여러 개 유지) → [격리 수준](../isolation-level/) |
| 일관성 | 제약 조건 + 위 세 가지의 결과 |

> [!NOTE]
> WAL은 [파일 시스템의 저널링](../../04-os/file-system/)과 같은 아이디어예요. SQLite(Room)도 WAL 모드를 기본으로 써서, 읽기와 쓰기가 서로를 덜 막아요.

## 앱 코드에서 트랜잭션

```kotlin
// Room: 블록 전체가 하나의 트랜잭션
suspend fun moveMemo(memoId: Long, toFolder: Long) {
    db.withTransaction {
        memoDao.updateFolder(memoId, toFolder)
        folderDao.decrementCount(fromFolderOf(memoId))
        folderDao.incrementCount(toFolder)
    }   // 중간에 예외 → 전부 롤백
}

@Dao
interface OrderDao {
    @Transaction                       // DAO 메서드 단위 트랜잭션
    suspend fun replaceAll(items: List<OrderEntity>) {
        deleteAll()
        insertAll(items)
    }
}
```

> [!TIP]
> 트랜잭션은 성능에도 좋아요. SQLite에서 1,000건을 **하나씩** 넣으면 1,000번 디스크에 확정하지만, **한 트랜잭션**으로 묶으면 한 번만 확정해서 수십 배 빨라져요.

## 주의할 점

> [!WARNING]
> - 트랜잭션은 **짧게** 유지하세요. 오래 잡고 있으면 다른 작업이 잠금 때문에 기다려요.
> - 트랜잭션 안에서 **네트워크 호출**을 하지 마세요. 응답이 늦으면 DB 잠금이 그만큼 길어져요.
> - 동시에 여러 트랜잭션이 서로의 잠금을 기다리면 **교착 상태**가 생기고, DB가 하나를 실패시켜요 → **재시도** 코드가 필요해요. → [교착 상태](../../04-os/deadlock/)

## 분산 환경에서는?

서버가 여러 대, DB가 여러 개(마이크로서비스)면 하나의 ACID 트랜잭션으로 묶기 어려워요. 그래서:
- **2PC(2단계 커밋)**: 모두에게 "준비됐어?" → 모두 OK면 커밋 (느리고 복잡)
- **사가(Saga)**: 단계별로 실행하고, 실패하면 **보상 작업**(결제 취소 등)으로 되돌림
- **결과적 일관성**: 잠깐 불일치를 허용하고 결국 맞춰짐 → [NoSQL](../nosql/)

## 정리

- 트랜잭션 = **전부 성공 or 전부 취소**, `BEGIN … COMMIT / ROLLBACK`.
- **ACID**: 원자성 · 일관성 · 격리성 · 지속성, **로그(Undo·WAL)와 잠금·MVCC**로 보장.
- 앱에서는 `withTransaction`/`@Transaction`, **짧게**, 안에서 네트워크 금지, 교착은 재시도.
