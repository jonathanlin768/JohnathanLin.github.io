---
title: "Game Server Dev Notes (2): Avoiding Memory Leaks"
date: 2025-06-09T21:30:14+08:00
draft: false
categories: ["Tech", "Game Server Dev"]
---
A memory leak happens when a program manages memory poorly. Simply put, the program allocates memory, stops using it, and never frees it. That memory stays occupied and cannot be reused by the program or reclaimed by the OS.

# Why Do Memory Leaks Happen?
In Java, suppose object `A` holds a reference to object `B`. Even if `A` is the only thing referencing `B`, `B` cannot be freed as long as `A` stays alive. The JVM does not know your business logic. It only sees that `A` is still in use and still points to `B`, so it assumes `B` cannot be garbage-collected.

Usually, `A` fails to remove its reference to `B` because of a bug in business logic. For example, suppose `A` is a global singleton manager holding a collection of objects. If `B` should have been removed by business logic but wasn't, `B` stays inside `A` forever and never gets garbage-collected.

# How to Avoid Memory Leaks
1. Always think about an object's lifecycle when you create it.
Ask yourself: once this object is created, when should it be destroyed? When the current function returns? When the dungeon run ends? When the party disbands? When the player logs out? Or only when the server shuts down?
2. Prefer IDs or primitive types over direct object references.
If an object lives past the function that created it, some manager needs to own it. Will anything outside that manager also hold a reference to it? If so, make sure you know when that reference gets cleared. Even better: if the manager assigns each object a unique ID, store only that ID in other objects. Whenever you need the object, look it up from the manager by ID inside your method, use it on the call stack, and let the local reference disappear automatically when the stack frame pops.
3. Add periodic cleanup checks at the business-logic level.
If the logic is very complex or the codebase is old and you cannot track down every leak, consider running a periodic check to find stale objects in memory and force-remove them. Think of it as manual garbage collection at the application layer.
4. Set an expiration time to limit object lifetime.
For complex features, attach an expiration timestamp to objects. If an object is accessed after it has expired, clean it up right away.
