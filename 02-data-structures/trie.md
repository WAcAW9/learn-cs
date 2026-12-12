---
title: 트라이
description: 문자열을 글자 단위로 나눠 트리에 저장해 접두사 검색과 자동완성을 빠르게 하는 트라이의 구조와 구현을 정리해요.
updated: 2026-12-12
tags: [cs, 자료구조, 문자열]
---

## 무엇인가?

**트라이(Trie, 접두사 트리)** 는 문자열을 **한 글자씩 트리의 가지로** 저장하는 자료구조예요. 같은 접두사를 가진 단어들은 **같은 길을 공유**해요.

```text
단어: car, cat, cart, dog

        (root)
        /    \
      c        d
      |        |
      a        o
     / \       |
    r*  t*     g*
    |
    t*          * = 단어의 끝
```

## 왜?

검색창 **자동완성**을 생각해 보세요. "ca"를 입력하면 "ca"로 시작하는 단어를 보여줘야 해요.

| 방법 | "ca"로 시작하는 단어 찾기 |
|---|---|
| 리스트 전체에서 `startsWith` | 모든 단어 확인 O(단어 수 × 길이) |
| **트라이** | "c" → "a"로 **두 칸만 이동**한 뒤 그 아래만 모으기 |

트라이에서 단어 하나를 찾는 시간은 **단어 길이 L에만 비례(O(L))** 해요. 저장된 단어가 100만 개여도 상관없어요.

## 구현

```kotlin
class Trie {
    private class Node {
        val children = HashMap<Char, Node>()
        var isEnd = false
    }

    private val root = Node()

    fun insert(word: String) {
        var node = root
        for (c in word) node = node.children.getOrPut(c) { Node() }
        node.isEnd = true
    }

    fun contains(word: String): Boolean = find(word)?.isEnd == true

    fun startsWith(prefix: String): Boolean = find(prefix) != null

    fun autocomplete(prefix: String, limit: Int = 10): List<String> {
        val start = find(prefix) ?: return emptyList()
        val result = mutableListOf<String>()
        fun dfs(node: Node, path: StringBuilder) {
            if (result.size >= limit) return
            if (node.isEnd) result.add(path.toString())
            for ((c, child) in node.children.toSortedMap()) {
                path.append(c); dfs(child, path); path.deleteCharAt(path.lastIndex)
            }
        }
        dfs(start, StringBuilder(prefix))
        return result
    }

    private fun find(s: String): Node? {
        var node = root
        for (c in s) node = node.children[c] ?: return null
        return node
    }
}

fun main() {
    val trie = Trie()
    listOf("car", "cat", "cart", "dog").forEach(trie::insert)
    println(trie.contains("car"))        // true
    println(trie.contains("ca"))         // false (접두사일 뿐)
    println(trie.startsWith("ca"))       // true
    println(trie.autocomplete("ca"))     // [car, cart, cat]
}
```

## 장단점

| 장점 | 단점 |
|---|---|
| 찾기·삽입 **O(L)** (단어 길이) | 노드가 많아 **메모리를 많이 씀** |
| **접두사 검색·자동완성**에 최적 | 단순 "있나?" 확인은 해시셋이 더 간단 |
| 사전 순 정렬 순회가 자연스러움 | 구현이 조금 복잡 |

> [!TIP]
> "정확히 이 단어가 있나?"만 필요하면 **`HashSet`** 이 낫고, "**~로 시작하는**"이 필요하면 트라이를 떠올리세요.

## 어디에 쓰일까?

- 검색창 **자동완성**, 연락처 검색
- 맞춤법 검사, 금칙어 필터
- 라우터의 **IP 주소 접두사 매칭** (가장 긴 접두사 일치)
- 웹 프레임워크의 **URL 라우팅** (`/users/:id/posts`)

> [!NOTE]
> 한글은 "가"처럼 완성형 글자 단위로 넣으면 "ㄱ"만 입력했을 때 매칭이 안 돼요. 초성 검색이 필요하면 **자모 단위로 분리**해서 넣는 방법을 써요.

## 정리

- 트라이 = **글자 단위 트리**, 같은 접두사는 길을 공유.
- 찾기·삽입 **O(단어 길이)**, **접두사 검색·자동완성**에 강함.
- 메모리를 많이 쓰니, 정확 일치만 필요하면 **HashSet**.
