---
title: "[Compilers] FIRST, FOLLOW, and SELECT Sets"
date: 2018-04-30T16:23:34+08:00
draft: false
categories: ["Tech"]
---


## FIRST Set

`FIRST(α)` is the set of terminal symbols that can begin strings derived from `α`.

### Definition

Let `G = (VT, VN, S, P)` be a context-free grammar. `FIRST(α) = { a | α ⇒* aβ, a ∈ VT, α, β ∈ V* }`.

In addition, if `α ⇒* ε`, then `ε ∈ FIRST(α)`.

Here `VT` is the set of terminals, `VN` is the set of non-terminals, `S` is the start symbol, and `P` is the set of productions (`α → β`).
<!--more-->
### Computing FIRST Sets

Compute `FIRST(X)` for every grammar symbol `X ∈ V`:

1. If `X ∈ VT`, then `FIRST(X) = {X}`.
2. If `X ∈ VN` and there is a production `X → a...` (where `a ∈ VT`), add `a` to `FIRST(X)`.
3. If `X ∈ VN` and `X → ε` is a production, add `ε` to `FIRST(X)`.
4. If `X → Y...` is a production and `Y ∈ VN`, add all non-`ε` elements of `FIRST(Y)` to `FIRST(X)`.
5. If `X → Y1 Y2 ... Yk` is a production where `Y1, Y2, ..., Y(i-1) ∈ VN` (`1 ≤ i ≤ k`), and for every `j` (`1 ≤ j ≤ i-1`), `FIRST(Yj)` contains `ε` (meaning `Y1...Y(i-1) ⇒* ε`), then add all non-`ε` elements of `FIRST(Yj)` and all elements of `FIRST(Yi)` to `FIRST(X)`.
   In particular, if `FIRST(Yj)` contains `ε` for all `j = 1, 2, ..., k`, add `ε` to `FIRST(X)`.

Repeat steps 2–5 until no `FIRST` set grows any further.

## FOLLOW Set

`FOLLOW(A)` is the set of terminal symbols that can appear immediately to the right of non-terminal `A` in some sentential form.

### Definition

Let `G = (VT, VN, S, P)` be a context-free grammar, `A ∈ VN`, and `S` be the start symbol.
`FOLLOW(A) = { a | S ⇒* μAβ, a ∈ VT, a ∈ FIRST(β), μ ∈ VT*, β ∈ V+ }`. If `S ⇒* μAβ` and `β ⇒* ε` (or `S ⇒* ...A`), then `# ∈ FOLLOW(A)`, where `#` is the end-of-input marker.

### Computing FOLLOW Sets
1. Add `#` (the end-of-input marker) to `FOLLOW(S)`, where `S` is the start symbol.
2. If there is a production `A → αBβ`, add everything in `FIRST(β)` except `ε` to `FOLLOW(B)`.
3. If there is a production `A → αB`, or `A → αBβ` where `FIRST(β)` contains `ε`, add everything in `FOLLOW(A)` to `FOLLOW(B)`.

## SELECT Set

`SELECT` is the lookahead selection set for a production.

### Definition and Calculation

Given a production `A → α` (`A ∈ VN`, `α ∈ V*`):
- If `α` cannot derive `ε`: `SELECT(A → α) = FIRST(α)`
- If `α` can derive `ε`: `SELECT(A → α) = (FIRST(α) - {ε}) ∪ FOLLOW(A)`

Note that `SELECT` sets are defined per production, not per non-terminal.

## Worked Example

From *Principles of Compilers* (3rd Edition), page 100, Problem 2:

Given the following grammar `G`:
```
E → TE'
E' → +E | ε
T → FT'
T' → T | ε
F → PF'
F' → *F' | ε
P → (E) | a | b | ^
```

Questions:

1. Compute the `FIRST` and `FOLLOW` sets for every non-terminal.
2. Prove that this grammar is `LL(1)`.
3. Construct its predictive parsing table.
4. Write its recursive descent parser.

Solution:

### 1. Compute FIRST and FOLLOW for Every Non-Terminal

```
FIRST(P) = {a, b, (, ^}
FIRST(F) = FIRST(P) = {a, b, (, ^}
FIRST(T) = FIRST(F) = {a, b, (, ^}
FIRST(E) = FIRST(T) = {a, b, (, ^}
FIRST(E') = {+, ε}
FIRST(T') = FIRST(T) ∪ {ε} = {a, b, (, ^, ε}
FIRST(F') = {*, ε}

FOLLOW(E) = {#, )}
FOLLOW(E') = FOLLOW(E) = {#, )}
FOLLOW(T) = (FIRST(E') - {ε}) ∪ FOLLOW(E) = {+, #, )}
FOLLOW(T') = FOLLOW(T) = {+, #, )}
FOLLOW(F) = (FIRST(T') - {ε}) ∪ FOLLOW(T) = {a, b, (, #, ^, +, )}
FOLLOW(F') = FOLLOW(F) = {a, b, (, #, ^, +, )}
FOLLOW(P) = (FIRST(F') - {ε}) ∪ FOLLOW(F) = {*, a, b, (, #, ^, +, )}
```

| |FIRST|FOLLOW|
|:---|:---|:---|
|E	|{a,b,(,^}	|{#,)}|
|E'	|{+,ε}	|{#,)}|
|T	|{a,b,(,^}	|{+,#,)}|
|T'	|{a,b,(,^,ε}|{+,#,)}|
|F	|{a,b,(,^}|{a,b,(,#,^,+,)}|
|F'	|{*,ε}	|{a,b,(,#,^,+,)}|
|P	|{a,b,(,^}	|{*,a,b,(,#,^,+,)}|

### 2. Prove That the Grammar Is LL(1)

Check the productions with multiple alternatives:
```
E' → +E | ε
T' → T | ε
F' → *F' | ε
P → (E) | a | b | ^
```

```
FIRST(+E) ∩ FIRST(ε) = {+} ∩ {ε} = ∅
FIRST(T) ∩ FIRST(ε) = {(, a, b, ^} ∩ {ε} = ∅
FIRST(*F') ∩ FIRST(ε) = {*} ∩ {ε} = ∅
FIRST((E)) ∩ FIRST(a) ∩ FIRST(b) ∩ FIRST(^) = ∅

FIRST(E') ∩ FOLLOW(E') = {+, ε} ∩ {#, )} = ∅
FIRST(T') ∩ FOLLOW(T') = {(, a, b, ^, ε} ∩ {+, #, )} = ∅
FIRST(F') ∩ FOLLOW(F') = {*, ε} ∩ {(, a, b, ^, +, ), #} = ∅
```

Therefore, the grammar is `LL(1)`.
