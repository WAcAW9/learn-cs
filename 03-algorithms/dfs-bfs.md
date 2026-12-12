---
title: DFS와 BFS
description: 그래프와 트리를 탐색하는 깊이 우선 탐색과 너비 우선 탐색의 원리, 구현, 차이, 격자 미로에서 최단 거리를 구하는 예제를 정리해요.
updated: 2026-12-12
tags: [cs, 알고리즘, 그래프, 탐색]
---

## 무엇인가?

그래프의 **모든 정점을 빠짐없이 방문**하는 두 가지 방법이에요.

```text
        (1)
       /   \
     (2)   (3)
     / \     \
   (4) (5)   (6)

DFS (깊이 우선): 1 → 2 → 4 → 5 → 3 → 6   한 길로 끝까지 갔다가 돌아오기
BFS (너비 우선): 1 → 2 → 3 → 4 → 5 → 6   가까운 것부터 한 층씩
```

| | DFS | BFS |
|---|---|---|
| 비유 | 미로를 한 길로 끝까지 가 보기 | 물결이 퍼지듯 |
| 자료구조 | **스택** (또는 재귀) | **큐** |
| 장점 | 구현 간단, 메모리 적음(깊이만큼) | **가중치 없는 최단 거리** 보장 |
| 쓰임 | 경로 존재 여부, 모든 경우 탐색, 사이클 찾기, 위상 정렬 | 최단 거리, 가까운 친구 추천, 레벨 단위 처리 |

## 준비: 인접 리스트

```kotlin
val graph = mapOf(
    1 to listOf(2, 3),
    2 to listOf(1, 4, 5),
    3 to listOf(1, 6),
    4 to listOf(2), 5 to listOf(2), 6 to listOf(3),
)
```

## DFS

### 재귀

```kotlin
fun dfs(node: Int, visited: MutableSet<Int>) {
    if (!visited.add(node)) return          // 이미 방문했으면 끝
    print("$node ")
    for (next in graph[node].orEmpty()) dfs(next, visited)
}

dfs(1, mutableSetOf())                      // 1 2 4 5 3 6
```

### 스택

```kotlin
fun dfsIterative(start: Int) {
    val visited = mutableSetOf<Int>()
    val stack = ArrayDeque<Int>().apply { addLast(start) }
    while (stack.isNotEmpty()) {
        val node = stack.removeLast()
        if (!visited.add(node)) continue
        print("$node ")
        for (next in graph[node].orEmpty().reversed()) stack.addLast(next)
    }
}
```

> [!WARNING]
> 재귀 DFS는 깊이가 수만 이상이면 **`StackOverflowError`** 가 날 수 있어요. 깊이가 클 수 있으면 **스택 버전**을 쓰세요.

## BFS

```kotlin
fun bfs(start: Int): Map<Int, Int> {           // 정점 → 시작점에서의 거리
    val dist = mutableMapOf(start to 0)
    val queue = ArrayDeque<Int>().apply { addLast(start) }
    while (queue.isNotEmpty()) {
        val node = queue.removeFirst()
        for (next in graph[node].orEmpty()) {
            if (next !in dist) {                 // 넣을 때 방문 표시 (중복 방지)
                dist[next] = dist.getValue(node) + 1
                queue.addLast(next)
            }
        }
    }
    return dist
}

println(bfs(1))     // {1=0, 2=1, 3=1, 4=2, 5=2, 6=2}
```

> [!IMPORTANT]
> BFS는 **큐에 넣을 때** 방문 표시를 해야 해요. 꺼낼 때 표시하면 같은 정점이 큐에 여러 번 들어가서 느려져요.

## 예제: 격자 미로 최단 거리

`0`은 길, `1`은 벽이에요. 왼쪽 위에서 오른쪽 아래까지 몇 칸?

```kotlin
fun shortestPath(maze: List<String>): Int {
    val rows = maze.size; val cols = maze[0].length
    val dist = Array(rows) { IntArray(cols) { -1 } }
    val queue = ArrayDeque<Pair<Int, Int>>()
    val dirs = listOf(0 to 1, 1 to 0, 0 to -1, -1 to 0)   // 오른쪽, 아래, 왼쪽, 위

    dist[0][0] = 0
    queue.addLast(0 to 0)
    while (queue.isNotEmpty()) {
        val (r, c) = queue.removeFirst()
        if (r == rows - 1 && c == cols - 1) return dist[r][c]
        for ((dr, dc) in dirs) {
            val nr = r + dr; val nc = c + dc
            if (nr in 0 until rows && nc in 0 until cols &&
                maze[nr][nc] == '0' && dist[nr][nc] == -1
            ) {
                dist[nr][nc] = dist[r][c] + 1
                queue.addLast(nr to nc)
            }
        }
    }
    return -1                                            // 도착 불가
}

val maze = listOf(
    "0010",
    "0000",
    "1101",
    "0000",
)
println(shortestPath(maze))   // 6
```

격자 문제는 **칸 = 정점, 상하좌우 = 간선**인 그래프로 보면 돼요.

## 복잡도

둘 다 모든 정점과 간선을 한 번씩 보니 **O(V + E)** (V = 정점, E = 간선). 격자라면 O(행 × 열).

## 어디에 쓰일까?

- **BFS**: SNS "알 수도 있는 친구"(2단계 친구), 지하철 최소 환승, 웹 크롤러
- **DFS**: 폴더 전체 탐색, 퍼즐·조합 모두 시도(백트래킹), **순환 의존성 찾기**
- **트리 순회**: UI 트리 탐색(DFS), 레벨별 처리(BFS) → [트리](../../02-data-structures/tree-bst/)

## 정리

- DFS = **깊게 먼저, 스택/재귀**, BFS = **가까운 것부터, 큐**.
- **가중치 없는 최단 거리는 BFS**, 방문 표시는 **넣을 때**.
- 복잡도는 둘 다 **O(V + E)**, 격자는 칸을 정점으로.
