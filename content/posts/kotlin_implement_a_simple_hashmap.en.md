---
title: "Implementing a Minimal HashMap From Scratch in Kotlin"
date: 2021-10-16T17:43:32+08:00
draft: false
tags: ["Kotlin", "HashMap"]
categories: ["Algorithms"]
---

This implementation is based on the hash table chapter (around page 256) of *Data Structures (C Language Edition)*. It uses the simplest combination: direct addressing with separate chaining.
<!--more-->
Written in Kotlin:
```kotlin
package main.kotlin

/**
 * A simple hand-written hash table
 * Basic array + linked list (no red-black tree)
 * Originally wanted a configurable hash function (scrapped—too complex),
 * so this version uses simple modulo addressing + separate chaining.
 *
 * @Date 2021-10-16.
 * @author Johnathan Lin
 */

data class Node(
  val key: Int, // key
  var value: Int, // value
  var next: Node? // on hash collision, insert near the head of the chain
)

fun main() {
  // Hash table array (nullable entries)
  val size = 100
  val hashArr: Array<Node?> = Array(size) { null }

  // Insert sample entries: key 8 -> value 24
  println("Insert key 8 value 24")
  set(hashArr, size, 8, 24) { k, s -> k % s }
  println("Insert key 108 value 32")
  set(hashArr, size, 108, 32) { k, s -> k % s }
  var v = get(hashArr, size, 108) { k, s -> k % s }
  println("Get key 108: $v")
  println("Remove key 108")
  remove(hashArr, size, 108) { k, s -> k % s }
  v = get(hashArr, size, 108) { k, s -> k % s }
  println("Get key 108: $v")
  v = get(hashArr, size, 8) { k, s -> k % s }
  println("Get key 8: $v")

}

/**
 * @param hashFunc Hash function taking (key, size)
 */
fun get(hashArr: Array<Node?>, size: Int, key: Int, hashFunc: (Int, Int) -> Int): Node? {
  val pos = hashFunc.invoke(key, size)
  val queueHead = hashArr[pos]
  if (queueHead == null) {
    return null
  } else {
    if (queueHead.key == key) {
      return queueHead
    }
    var p = queueHead
    while(p?.next != null) {
      if (p.next?.key == key) {
        return p.next
      }
      p = p.next
    }
  }
  return null
}

fun set(hashArr: Array<Node?>, size: Int, key: Int, value: Int, hashFunc: (Int, Int) -> (Int)) {
  // Insert a new node only if the key does not already exist
  val node = get(hashArr, size, key, hashFunc)
  if (node != null) {
    node.value = value
  } else {
    val pos = hashFunc.invoke(key, size)
    val newNode = Node(key, value, null)
    if (hashArr[pos] == null) {
      hashArr[pos] = newNode
    } else {
      val next = hashArr[pos]?.next
      if (next == null) {
        hashArr[pos]?.next = newNode
      } else {
        newNode.next = next
        hashArr[pos]?.next = newNode
      }
    }
  }

}

fun remove(hashArr: Array<Node?>, size: Int, key: Int, hashFunc: (Int, Int) -> (Int)) {
  val pos = hashFunc.invoke(key, size)
  val queueHead = hashArr[pos]
  if (queueHead == null) {
    return
  } else {
    if (queueHead.key == key) {
      if (queueHead.next != null) { // Wasn't there a famous JDK 7 HashMap bug around this?
        hashArr[pos] = queueHead.next
        return
      } else {
        hashArr[pos] = null
      }
    } else {
      var p = queueHead
      while(p?.next != null) {
        if (p.next?.key == key) {
          if (p.next?.next != null) {
            p.next = p.next?.next
          } else {
            p.next = null
          }
          return
        }
        p = p.next
      }
    }
  }
}

```

Output:

```plain
Insert key 8 value 24
Insert key 108 value 32
Get key 108: Node(key=108, value=32, next=null)
Remove key 108
Get key 108: null
Get key 8: Node(key=8, value=24, next=null)

Process finished with exit code 0

```
