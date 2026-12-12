---
title: 트리와 이진 탐색 트리
description: 계층 구조를 표현하는 트리의 용어와 순회 방법, 정렬된 상태로 빠르게 찾는 이진 탐색 트리와 균형 트리, B-Tree를 정리해요.
updated: 2026-12-12
tags: [cs, 자료구조, 트리]
---

## 무엇인가?

**트리(Tree)** 는 **부모-자식 관계**로 이어진 계층 구조예요. 위에서 아래로 뻗고, **사이클(순환)이 없어요.**

```text
            (8)          ← 루트 (root)
           /   \
        (3)     (10)     ← 3의 부모는 8
        /  \       \
      (1)  (6)     (14)  ← 자식이 없으면 리프 (leaf)
           / \
         (4) (7)
```

| 용어 | 의미 |
|---|---|
| 루트 | 맨 위 노드 |
| 리프 | 자식이 없는 노드 |
| 높이 (height) | 루트에서 가장 먼 리프까지의 단계 수 |
| 서브트리 | 어떤 노드 아래의 작은 트리 |
| 이진 트리 | 자식이 **최대 2개** |

## 우리 주변의 트리

- **폴더 구조** (파일 시스템)
- **UI 트리**: Compose의 Composition, Flutter의 Widget/Element 트리, HTML DOM
- JSON, XML 문서
- 회사 조직도, 댓글과 대댓글

## 순회 (Traversal)

```kotlin
class TreeNode(val value: Int, var left: TreeNode? = null, var right: TreeNode? = null)

fun preorder(n: TreeNode?)  { n ?: return; print("${n.value} "); preorder(n.left); preorder(n.right) }
fun inorder(n: TreeNode?)   { n ?: return; inorder(n.left); print("${n.value} "); inorder(n.right) }
fun postorder(n: TreeNode?) { n ?: return; postorder(n.left); postorder(n.right); print("${n.value} ") }
```

| 순회 | 순서 | 위 트리 결과 | 쓰임 |
|---|---|---|---|
| 전위 (pre) | 나 → 왼 → 오 | 8 3 1 6 4 7 10 14 | 트리 복사, 구조 출력 |
| **중위 (in)** | 왼 → 나 → 오 | **1 3 4 6 7 8 10 14** | BST를 **정렬 순서**로 |
| 후위 (post) | 왼 → 오 → 나 | 1 4 7 6 3 14 10 8 | 폴더 크기 계산, 삭제 |
| 레벨 순서 | 위층부터 | 8 3 10 1 6 14 4 7 | [BFS](../../03-algorithms/dfs-bfs/) |

## 이진 탐색 트리 (BST)

규칙: **왼쪽 서브트리 < 나 < 오른쪽 서브트리**

위 트리가 BST예요. 6을 찾으려면:

```text
8보다 작다 → 왼쪽 (3)
3보다 크다 → 오른쪽 (6)  찾음! — 단계마다 절반씩 버림
```

```kotlin
fun search(node: TreeNode?, target: Int): Boolean = when {
    node == null -> false
    target == node.value -> true
    target < node.value -> search(node.left, target)
    else -> search(node.right, target)
}

fun insert(node: TreeNode?, value: Int): TreeNode {
    if (node == null) return TreeNode(value)
    if (value < node.value) node.left = insert(node.left, value)
    else node.right = insert(node.right, value)
    return node
}
```

| | 평균 | 최악 |
|---|---|---|
| 찾기·삽입·삭제 | **O(log n)** | O(n) |

### 최악의 경우

1, 2, 3, 4, 5를 **순서대로** 넣으면 한쪽으로만 늘어진 **막대기**가 돼요. 결국 연결 리스트와 같아져요.

```text
(1)
   \
   (2)
      \
      (3) ...   → 높이 n, 찾기 O(n)
```

## 균형 트리

삽입·삭제할 때 **스스로 모양을 고쳐서** 높이를 log n으로 유지해요.

| 이름 | 특징 | 쓰이는 곳 |
|---|---|---|
| AVL 트리 | 엄격한 균형 | 조회가 많은 경우 |
| **레드-블랙 트리** | 느슨한 균형, 삽입·삭제 빠름 | Java `TreeMap`, `HashMap` 충돌 버킷 |
| **B-Tree / B+Tree** | 노드 하나에 **여러 키**, 높이가 아주 낮음 | **데이터베이스 인덱스**, 파일 시스템 |

> [!NOTE]
> DB는 디스크에서 데이터를 읽으니 **읽는 횟수(높이)** 를 줄이는 게 핵심이에요. B+Tree는 노드 하나에 수백 개의 키를 담아서, 수백만 행도 **3~4번만에** 찾아요. → [인덱스](../../06-database/db-index/)

```kotlin
// 정렬된 상태를 유지하는 맵이 필요할 때
val scores = sortedMapOf("민수" to 80, "가영" to 95, "철수" to 70)   // TreeMap
println(scores.firstKey())        // 가영 (키 정렬)
```

## 정리

- 트리 = **사이클 없는 계층 구조**, UI·폴더·JSON이 모두 트리.
- 순회: 전위·**중위(BST 정렬)**·후위·레벨.
- BST는 평균 **O(log n)**, 치우치면 O(n) → **균형 트리**, DB는 **B+Tree**.
