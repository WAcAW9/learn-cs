---
title: 그래프
description: 노드와 간선으로 관계를 표현하는 그래프의 종류, 인접 행렬과 인접 리스트 표현법, 실제 쓰임을 정리한다.
updated: 2026-12-12
tags: [cs, 자료구조, 그래프]
---

## 무엇인가?

그래프(Graph)는 정점(노드, vertex)과 그들을 잇는 간선(edge)으로 관계를 표현한다. 트리도 그래프의 한 종류(사이클 없는 연결 그래프)다.

```text
   (A)───(B)
    │  ╲   │
    │   ╲  │
   (C)───(D)───(E)
```

| 실제 예 | 정점 | 간선 |
|---|---|---|
| 지도, 내비 | 교차로 | 도로 (거리, 시간 가중치) |
| SNS | 사람 | 친구, 팔로우 |
| 앱 화면 흐름 | 화면 | 이동 |
| 빌드 시스템 | 모듈 | 의존 관계 |
| 웹 | 페이지 | 링크 |

## 종류

| 구분 | 설명 | 예 |
|---|---|---|
| **무방향** | A–B면 B–A도 | 친구 관계 |
| **방향 (Directed)** | A→B만 | 팔로우, 모듈 의존 |
| **가중치 (Weighted)** | 간선에 비용 | 도로 거리 |
| **사이클 있음/없음** | 다시 돌아오는 길 | 방향 + 사이클 없음 = DAG |

> [!NOTE]
> DAG(Directed Acyclic Graph)는 실무에서 자주 본다. Gradle 모듈 의존, 작업 순서, Git 커밋 기록이 DAG다. 사이클이 생기면 "순환 의존성" 오류가 난다.

## 표현 방법

### 1. 인접 행렬

`n × n` 표에 연결 여부를 표시한다.

```text
     A  B  C  D  E
A  [ 0  1  1  1  0 ]
B  [ 1  0  0  1  0 ]
C  [ 1  0  0  1  0 ]
D  [ 1  1  1  0  1 ]
E  [ 0  0  0  1  0 ]
```

### 2. 인접 리스트

각 정점마다 연결된 정점 목록을 저장한다.

```kotlin
val graph: Map<Char, List<Char>> = mapOf(
    'A' to listOf('B', 'C', 'D'),
    'B' to listOf('A', 'D'),
    'C' to listOf('A', 'D'),
    'D' to listOf('A', 'B', 'C', 'E'),
    'E' to listOf('D'),
)

// 간선 목록으로부터 만들기 (무방향)
fun buildGraph(n: Int, edges: List<Pair<Int, Int>>): List<MutableList<Int>> {
    val g = List(n) { mutableListOf<Int>() }
    for ((u, v) in edges) { g[u].add(v); g[v].add(u) }
    return g
}

// 가중치 그래프
data class Edge(val to: Int, val cost: Int)
val weighted = List(5) { mutableListOf<Edge>() }
weighted[0].add(Edge(to = 1, cost = 7))
```

### 비교 (V = 정점 수, E = 간선 수)

| | 인접 행렬 | 인접 리스트 |
|---|---|---|
| 메모리 | O(V²) | O(V + E) |
| A–B 연결 확인 | O(1) | O(A의 이웃 수) |
| A의 이웃 전부 보기 | O(V) | O(이웃 수) |
| 적합 | 정점 적고 간선 많을 때 | 대부분의 경우 (간선이 적은 희소 그래프) |

> [!TIP]
> SNS처럼 사람은 수억 명인데 한 사람의 친구는 수백 명인 경우, 행렬은 메모리가 감당이 안 된다. 실무와 코딩 테스트 대부분은 인접 리스트다.

## 그래프로 푸는 문제

| 문제 | 알고리즘 |
|---|---|
| 연결되어 있나? 모든 곳 방문 | [DFS / BFS](../../03-algorithms/dfs-bfs/) |
| 가중치 없는 최단 거리 | BFS |
| 가중치 있는 최단 거리 | [다익스트라](../../03-algorithms/shortest-path/) |
| 작업 순서 정하기 (의존성) | 위상 정렬 (DAG) |
| 모든 곳을 최소 비용으로 연결 | 최소 신장 트리 (크루스칼, 프림) |

## 정리

- 그래프 = 정점 + 간선으로 관계 표현, 방향, 가중치, 사이클 여부로 구분.
- 표현은 인접 리스트(대부분)와 인접 행렬.
- 탐색은 DFS/BFS, 최단 경로는 BFS/다익스트라, 의존성 순서는 위상 정렬(DAG).
