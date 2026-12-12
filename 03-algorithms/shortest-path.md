---
title: 최단 경로
description: 가중치 그래프에서 최단 거리를 구하는 다익스트라 알고리즘을 중심으로, BFS·벨만-포드·플로이드-워셜을 언제 쓰는지 비교해요.
updated: 2026-12-12
tags: [cs, 알고리즘, 그래프]
---

## 무엇인가?

**간선마다 비용(거리, 시간, 요금)이 다른** 그래프에서 출발점부터 각 지점까지 **비용 합이 가장 작은 경로**를 찾는 문제예요. 지도 앱의 길 찾기가 대표적이에요.

```text
        7
   (A)─────(B)
    │ ╲      │
  2 │   ╲3   │ 1
    │     ╲  │
   (C)─────(D)
        4

A → D:  A-D 직접 = 3   ✓
A → B:  A-B 직접 = 7,  A-D-B = 3 + 1 = 4  ✓  (돌아가는 게 더 짧음)
```

## 어떤 알고리즘?

| 상황 | 알고리즘 | 복잡도 |
|---|---|---|
| 가중치 **없음** (모두 1) | [BFS](../dfs-bfs/) | O(V + E) |
| 가중치 **0 이상** | **다익스트라** | O(E log V) |
| **음수** 가중치 있음 | 벨만-포드 | O(V × E) |
| **모든 쌍** 사이 거리 (정점 수백 개 이하) | 플로이드-워셜 | O(V³) |

## 다익스트라 (Dijkstra)

아이디어: **지금까지 확정된 곳 중 가장 가까운 곳**부터 꺼내서, 그곳을 거쳐 가면 더 짧아지는 이웃의 거리를 갱신해요. "가장 가까운 것 꺼내기"는 [우선순위 큐(힙)](../../02-data-structures/heap/)가 해줘요.

```text
1. 출발점 거리 0, 나머지 ∞
2. 큐에서 거리가 가장 작은 정점 u를 꺼냄
3. u의 이웃 v마다: dist[u] + w(u,v) < dist[v] 이면 갱신하고 큐에 넣음  (완화, relaxation)
4. 큐가 빌 때까지 반복
```

```kotlin
import java.util.PriorityQueue

data class Edge(val to: Int, val cost: Int)

fun dijkstra(graph: List<List<Edge>>, start: Int): IntArray {
    val dist = IntArray(graph.size) { Int.MAX_VALUE }
    dist[start] = 0
    val pq = PriorityQueue<Pair<Int, Int>>(compareBy { it.first })   // (거리, 정점)
    pq.add(0 to start)

    while (pq.isNotEmpty()) {
        val (d, u) = pq.poll()
        if (d > dist[u]) continue                  // 이미 더 짧은 길로 처리됨
        for ((v, w) in graph[u]) {
            val nd = d + w
            if (nd < dist[v]) {
                dist[v] = nd
                pq.add(nd to v)
            }
        }
    }
    return dist
}

fun main() {
    // A=0, B=1, C=2, D=3 (무방향)
    val g = List(4) { mutableListOf<Edge>() }
    fun link(a: Int, b: Int, w: Int) { g[a].add(Edge(b, w)); g[b].add(Edge(a, w)) }
    link(0, 1, 7); link(0, 2, 2); link(0, 3, 3); link(1, 3, 1); link(2, 3, 4)

    println(dijkstra(g, 0).toList())   // [0, 4, 2, 3]
}
```

> [!WARNING]
> 다익스트라는 **음수 간선**이 있으면 틀린 답을 낼 수 있어요. "가장 가까운 곳은 이제 확정"이라는 가정이 깨지기 때문이에요. 음수가 있으면 벨만-포드를 쓰세요.

> [!TIP]
> `if (d > dist[u]) continue` 줄을 빠뜨리면 이미 처리한 정점을 또 처리해서 느려져요. 다익스트라 구현의 단골 실수예요.

### 경로 자체도 필요하면

거리를 갱신할 때 **어디서 왔는지(`prev[v] = u`)** 를 기록하고, 도착점에서 거꾸로 따라가면 돼요.

## 벨만-포드 (Bellman-Ford)

**모든 간선을 V-1번 반복해서 완화**해요. 느리지만 음수 간선을 다룰 수 있고, V번째에도 갱신되면 **음수 사이클**(돌수록 줄어드는 길)이 있다는 뜻이에요.

## 플로이드-워셜 (Floyd-Warshall)

"**k를 거쳐 가면 더 짧은가?**"를 모든 k, i, j에 대해 확인해요. 코드는 3중 반복문으로 아주 짧아요.

```kotlin
fun floydWarshall(dist: Array<LongArray>) {            // dist[i][j]: 직접 비용, 없으면 큰 값
    val n = dist.size
    for (k in 0 until n)
        for (i in 0 until n)
            for (j in 0 until n)
                if (dist[i][k] + dist[k][j] < dist[i][j])
                    dist[i][j] = dist[i][k] + dist[k][j]
}
```

> [!NOTE]
> "없음"을 `Long.MAX_VALUE`로 두면 더할 때 **오버플로**가 나요. 충분히 큰 값(예: `1e15.toLong()`)을 쓰세요.

## 실제 길 찾기는?

실제 지도 앱은 수억 개의 도로를 다뤄서 다익스트라를 그대로 쓰지 않아요. 목적지 방향을 추정하는 **A\*** 알고리즘, 미리 계산해 둔 지름길(Contraction Hierarchies) 등을 결합해요. 하지만 기본 원리는 다익스트라예요.

## 정리

- 가중치 없음 → **BFS**, 0 이상 → **다익스트라(우선순위 큐)**, 음수 → **벨만-포드**, 모든 쌍 → **플로이드-워셜**.
- 다익스트라 = **가장 가까운 것부터 꺼내 이웃 완화**, O(E log V).
- 오래된 큐 항목 건너뛰기, 큰 값 오버플로 주의, 경로는 **prev 배열**로.
