---
title: 정렬
description: 선택·삽입·버블 정렬부터 병합·퀵·힙 정렬까지 동작 원리와 복잡도, 안정 정렬의 의미, 실무에서 정렬 쓰는 법을 정리해요.
updated: 2026-12-12
tags: [cs, 알고리즘, 정렬]
---

## 한눈에 비교

| 정렬 | 평균 | 최악 | 추가 메모리 | 안정 | 한 줄 요약 |
|---|---|---|---|---|---|
| 선택 | O(n²) | O(n²) | O(1) | ✗ | 가장 작은 걸 찾아 앞으로 |
| 버블 | O(n²) | O(n²) | O(1) | ✓ | 이웃끼리 비교해 큰 걸 뒤로 |
| **삽입** | O(n²) | O(n²) | O(1) | ✓ | 카드 정리하듯 제자리에 끼우기 (거의 정렬된 데이터엔 O(n)) |
| **병합** | O(n log n) | O(n log n) | O(n) | ✓ | 반으로 나눠 정렬 후 합치기 |
| **퀵** | O(n log n) | O(n²) | O(log n) | ✗ | 기준값으로 나누기, 실제로 매우 빠름 |
| 힙 | O(n log n) | O(n log n) | O(1) | ✗ | 힙에 넣고 하나씩 꺼내기 |

## 기본 정렬: 삽입 정렬

손에 든 카드를 정리하는 방법이에요.

```kotlin
fun insertionSort(a: IntArray) {
    for (i in 1 until a.size) {
        val key = a[i]
        var j = i - 1
        while (j >= 0 && a[j] > key) {   // 나보다 큰 것들을 한 칸씩 뒤로
            a[j + 1] = a[j]
            j--
        }
        a[j + 1] = key
    }
}
```

> [!NOTE]
> O(n²)이지만 **데이터가 적거나 거의 정렬돼 있으면** 매우 빨라요. 그래서 실제 정렬 라이브러리도 작은 구간은 삽입 정렬로 처리해요.

## 병합 정렬 (Merge Sort)

**분할 정복**: 반으로 나누고 → 각각 정렬하고 → 합쳐요.

```text
[5 2 4 7 1 3]
[5 2 4] [7 1 3]          나누기
[5][2 4] [7][1 3]
[2 4 5]  [1 3 7]         정렬된 것끼리
[1 2 3 4 5 7]            합치기 (앞에서부터 작은 것 고르기)
```

```kotlin
fun mergeSort(list: List<Int>): List<Int> {
    if (list.size <= 1) return list
    val mid = list.size / 2
    val left = mergeSort(list.subList(0, mid))
    val right = mergeSort(list.subList(mid, list.size))

    val result = ArrayList<Int>(list.size)
    var i = 0; var j = 0
    while (i < left.size && j < right.size) {
        if (left[i] <= right[j]) result.add(left[i++]) else result.add(right[j++])
    }
    while (i < left.size) result.add(left[i++])
    while (j < right.size) result.add(right[j++])
    return result
}
```

나누는 단계가 **log n층**, 각 층에서 합치는 데 **n** → **O(n log n)**, 항상 일정해요.

## 퀵 정렬 (Quick Sort)

**기준값(pivot)** 을 하나 골라 작은 건 왼쪽, 큰 건 오른쪽으로 나눈 뒤 각각 다시 정렬해요.

```kotlin
fun quickSort(list: List<Int>): List<Int> {
    if (list.size <= 1) return list
    val pivot = list[list.size / 2]
    val less = list.filter { it < pivot }
    val equal = list.filter { it == pivot }
    val greater = list.filter { it > pivot }
    return quickSort(less) + equal + quickSort(greater)
}
```

> [!WARNING]
> 기준값이 계속 최솟값·최댓값이면 한쪽으로만 나뉘어 **O(n²)** 이 돼요. 그래서 실제 구현은 기준값을 **무작위나 중간값**으로 고르고, 위 코드와 달리 새 리스트를 만들지 않고 **제자리에서** 나눠요.

## 안정 정렬 (Stable Sort)

**값이 같은 원소들의 원래 순서가 유지**되는 정렬이에요.

```kotlin
data class Student(val name: String, val grade: Int)
val students = listOf(Student("가영", 2), Student("나래", 1), Student("다솜", 2))

println(students.sortedBy { it.grade }.map { it.name })
// [나래, 가영, 다솜]   ← 같은 2학년인 가영·다솜의 원래 순서 유지
```

"이름순으로 정렬된 목록을 **학년으로 다시 정렬**해도 같은 학년 안에서는 이름순 유지" 같은 다중 정렬에 꼭 필요해요.

## 실무에서는

직접 구현하지 말고 **표준 라이브러리**를 쓰세요. 충분히 최적화되어 있어요.

```kotlin
val nums = mutableListOf(5, 2, 9, 1)
nums.sort()                                    // 제자리 정렬
val sorted = nums.sortedDescending()           // 새 리스트

data class Product(val name: String, val price: Int, val rating: Double)
products.sortedWith(
    compareByDescending<Product> { it.rating }   // 1순위: 평점 높은 순
        .thenBy { it.price }                     // 2순위: 가격 낮은 순
)
```

> [!NOTE]
> Kotlin/JVM의 객체 정렬은 **TimSort**(병합 + 삽입 정렬 혼합, **안정 정렬**)를 써요. 실제 데이터에 흔한 "부분적으로 정렬된 구간"을 잘 활용해서 매우 빨라요. Dart의 `List.sort()`는 안정 정렬을 보장하지 않으니 주의하세요.

## 비교하지 않는 정렬

값의 범위가 작을 때는 **세기**만으로 O(n)에 정렬할 수 있어요 (계수 정렬, 기수 정렬). 예: 0~100점 시험 점수.

```kotlin
fun countingSort(scores: IntArray): IntArray {
    val count = IntArray(101)
    for (s in scores) count[s]++
    return IntArray(scores.size).also { out ->
        var k = 0
        for (v in 0..100) repeat(count[v]) { out[k++] = v }
    }
}
```

## 정리

- 기본 정렬은 **O(n²)**, 좋은 정렬은 **O(n log n)**(병합·퀵·힙).
- 병합 = **항상 n log n·안정·추가 메모리**, 퀵 = **평균 가장 빠름·최악 n²**.
- 실무는 **`sortedWith(compareBy…thenBy)`**, JVM은 **TimSort(안정)**.
