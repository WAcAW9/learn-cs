---
title: 문자 인코딩 (유니코드 · UTF-8)
description: 글자를 숫자로 바꾸는 문자 집합과 인코딩, ASCII와 유니코드, UTF-8·UTF-16의 차이, 한글이 깨지는 이유, 이모지 길이 문제와 Base64·URL 인코딩을 정리해요.
updated: 2026-12-12
tags: [cs, 인코딩, 실무]
---

## 무엇인가?

컴퓨터는 숫자만 저장해요. 그래서 글자를 저장하려면 **"이 글자 = 이 숫자"** 라는 약속이 필요해요.

| 용어 | 의미 | 예 |
|---|---|---|
| **문자 집합** | 글자마다 번호 붙이기 | 유니코드: '가' = U+AC00 |
| **인코딩** | 그 번호를 **바이트로** 저장하는 방법 | UTF-8: '가' = `EA B0 80` (3바이트) |

## ASCII

영어 알파벳, 숫자, 기호 **128개**를 7비트로 표현해요. `'A'` = 65, `'a'` = 97, `'0'` = 48.

한글, 일본어, 이모지는 들어갈 자리가 없어서 나라마다 제각각 확장(한국은 **EUC-KR, CP949**)을 만들었고, 서로 호환되지 않아 **글자 깨짐**의 원인이 됐어요.

## 유니코드 (Unicode)

**전 세계 모든 글자에 하나의 번호(코드 포인트)** 를 붙인 표준이에요.

```text
'A'  = U+0041
'가' = U+AC00
'😀' = U+1F600
```

번호는 하나지만, **바이트로 저장하는 방법(인코딩)** 은 여러 가지예요.

## UTF-8 vs UTF-16

| | UTF-8 | UTF-16 |
|---|---|---|
| 글자당 크기 | **1~4바이트** (가변) | 2 또는 4바이트 |
| 영어 | 1바이트 (**ASCII와 호환**) | 2바이트 |
| 한글 | **3바이트** | 2바이트 |
| 이모지 | 4바이트 | 4바이트 (**서로게이트 쌍**) |
| 쓰이는 곳 | **웹, 파일, JSON, 리눅스 — 사실상 표준** | Java/Kotlin·Dart·JavaScript의 **문자열 내부** 표현 |

```kotlin
println("A".toByteArray(Charsets.UTF_8).size)     // 1
println("가".toByteArray(Charsets.UTF_8).size)    // 3
println("😀".toByteArray(Charsets.UTF_8).size)    // 4
```

> [!IMPORTANT]
> 파일, DB, API는 **UTF-8로 통일**하세요. 대부분의 문제는 "UTF-8로 저장했는데 다른 인코딩으로 읽었다" 하나로 설명돼요.

## 글자가 깨지는 이유

```text
"안녕"을 UTF-8로 저장 → EC 95 88 EB 85 95
이 바이트를 CP949로 읽음 → "�ȳ�" 같은 엉뚱한 글자 (모지바케)
```

해결: **쓰는 쪽과 읽는 쪽의 인코딩을 같게**.
- HTTP: `Content-Type: application/json; charset=utf-8`
- HTML: `<meta charset="utf-8">`
- 코드: `File.readText(Charsets.UTF_8)` (Kotlin 기본값도 UTF-8)
- 엑셀에서 CSV 한글이 깨지면: UTF-8 **BOM**을 붙여 저장

## 문자열 길이의 함정

Kotlin·Dart·JavaScript의 `length`는 **UTF-16 단위 개수**예요. 사람이 보는 "글자 수"와 다를 수 있어요.

```kotlin
println("가나다".length)       // 3
println("😀".length)          // 2   ← 서로게이트 쌍
println("👨‍👩‍👧".length)          // 8   ← 이모지 여러 개 + 결합 문자 (화면엔 1글자)
```

> [!WARNING]
> "최대 20자" 같은 제한, 문자열 자르기(`substring`)를 `length` 기준으로 하면 **이모지가 반으로 잘려** 깨진 글자(�)가 나올 수 있어요. 사람이 보는 글자 단위(**grapheme cluster**)로 세려면 `BreakIterator`(Android/Java), Dart의 `characters` 패키지를 쓰세요.

### 한글의 정규화

맥에서 만든 파일 이름의 "한글"이 다른 곳에서 **"ㅎㅏㄴㄱㅡㄹ"처럼 풀어져** 보이는 경우가 있어요. 같은 글자를 **완성형(NFC)** 과 **조합형(NFD)** 두 가지로 표현할 수 있기 때문이에요. 비교·검색 전에 `Normalizer.normalize(s, Normalizer.Form.NFC)`로 맞춰요.

## 비슷하지만 다른 "인코딩"들

| 이름 | 목적 | 예 |
|---|---|---|
| **URL 인코딩** (퍼센트 인코딩) | URL에 못 쓰는 글자를 안전하게 | `한글` → `%ED%95%9C%EA%B8%80`, 공백 → `%20` |
| **Base64** | **바이너리를 텍스트로** (이메일 첨부, JWT, data URL) | `"hi"` → `aGk=` (크기 약 33% 증가) |
| HTML 이스케이프 | HTML로 해석되지 않게 | `<` → `&lt;` → [웹 보안](../web-security/) |

```kotlin
println(java.net.URLEncoder.encode("한글 검색", "UTF-8"))   // %ED%95%9C%EA%B8%80+%EA%B2%80%EC%83%89
println(java.util.Base64.getEncoder().encodeToString("hi".toByteArray()))   // aGk=
```

> [!CAUTION]
> **Base64는 암호화가 아니에요.** 누구나 바로 되돌릴 수 있어요. JWT 페이로드가 읽히는 이유도 이거예요. → [쿠키 · 세션 · JWT](../../05-network/cookie-session-jwt/)

## 정리

- **유니코드 = 글자 번호**, **UTF-8 = 그 번호를 1~4바이트로 저장**(웹 표준, 한글 3바이트).
- 깨짐은 **쓰기·읽기 인코딩 불일치** → 모두 **UTF-8로 통일**.
- `length`는 UTF-16 단위라 **이모지 주의**, URL 인코딩·Base64는 **목적이 다른 변환**(암호화 아님).
