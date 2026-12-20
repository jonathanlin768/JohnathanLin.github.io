---
title: "CSAPP Chapter 2: Representing and Manipulating Information"
date: 2023-04-30T21:08:43+08:00
draft: false
categories: ["Tech", "CSAPP"]
tags: ["CSAPP"]
---

> On March 23, 2023, I gave a tech talk at my company based on this post. Before the talk, I reorganized the material and added more details. I have updated this post to include those extra details.
<!--more-->
# What Is a Binary Number?
- In daily life we use decimal (base 10), which has digits 0, 1, 2, 3, 4, 5, 6, 7, 8, and 9. When we count past 9, we carry 1 to the next place to get 10, then keep counting up from the ones place: 11, 12, 13, ..., 19.
- At the lowest level, computers use binary (base 2), which only has 0 and 1. When we count past 1, we also carry 1 to the next place to get `10`. Keep in mind that binary `10` is not decimal ten—it is decimal two.

# How Does Binary Represent Integers?
|Binary|Decimal (Unsigned)|
|:--|:--|
|0000|0|
|0001|1|
|0010|2|
|0011|3|
|0100|4|
|0101|5|
|0110|6|
|0111|7|
|1000|8|
|1001|9|
|1010|10|
|1011|11|
|1100|12|
|1101|13|
|1110|14|
|1111|15|

# How Does Binary Represent Negative Numbers?
## Sign-Magnitude
We can use the highest (leftmost) bit as a sign bit, and the remaining bits as the number's magnitude.
For example, representing -3 in 4-bit sign-magnitude:

<span style="color:red">—</span> 3

<span style="color:red">1</span> 011

The leading `1` means negative, and `011` means `3`. Put together, you get `-3`.
So what is wrong with this approach?

### Problems With Sign-Magnitude
1. Both `0000` and `1000` represent `0`—one is `+0` and the other is `-0`. That does not match how zero works.
2. Addition and subtraction break. Look at `1 (0001) + (-3) (1011) = -4 (1100)`:
&nbsp;&nbsp;0001
+1011
\--------
&nbsp;&nbsp;1100

So how should we represent negative numbers in binary so addition and subtraction work properly?

## Two's Complement
Think of a clock to understand two's complement.

How many ways can you move the red hand from `8` to `6`?
![](/images/csapp_chapter2_clock1.png)
There are two ways, as shown below:
![](/images/csapp_chapter2_clock2.png)
To move the hand from `8` (red) to `6` (green), you can:

1. Turn it counter-clockwise from `8` to `6` (blue). That is `8 - 2 = 6`.
2. Turn it clockwise from `8` to `6` (yellow). That is `8 + 10 = 18`, and since a clock only has 12 hours, `18 - 12 = 6`.

The idea behind two's complement subtraction is: **do subtraction using addition by adding a number that wraps past the upper limit, letting the highest bit drop off.**

Just like a clock hand that can only turn clockwise, you can still reach any earlier hour by turning it further forward until it wraps around.

### Trying Arithmetic With Two's Complement
Try solving this equation: `1 + x = 0`


&nbsp;&nbsp;0001


\+&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;x


\---------


&nbsp;&nbsp;0000

If `x` can only be positive, there is no solution.
However, if we allow a 5th bit `1` that gets dropped, we can solve it:


&nbsp;&nbsp;0001


\+&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;x


\---------


<span style="color: blue">1</span>0000

That gives `x = 1111`.
From this, we see: **decimal `-1` can be represented as binary `1111`.**

Let's try another one:
`2 + x = -1` (decimal)


&nbsp;&nbsp;0010


\+&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;x


\---------


&nbsp;&nbsp;1111

In binary, `1111 > 0010`, so we don't even need a 5th bit. We directly get `x = 1101`, which represents decimal `-3`.

### Notice the Pattern?
So far we have found four binary-to-decimal pairs:
|Binary|Decimal|
|:----|:-----|
|1111|-1|
|0001|1|
|1101|-3|
|0011|3|

Notice that **to get the positive magnitude of a negative two's complement number, invert all the bits and add 1.**

For example, `-3` is `1101`. Invert the bits to get `0010`, then add `1` to get `0011`, which is `3`.

The key reason this works is that we fixed the integer width to 4 bits, so any 5th bit simply overflows and disappears.


> Question: In 4-bit two's complement, does every number have a valid opposite (negation)?
> 
> Answer: No. Binary `1000` (`-8`) cannot be negated in 4 bits because `+8` does not fit.

Here is the full 4-bit table for both unsigned and two's complement integers:
|Binary|Decimal (Unsigned)|Decimal (Two's Complement)|
|:--|:--|:--|
|0000|0|0|
|0001|1|1|
|0010|2|2|
|0011|3|3|
|0100|4|4|
|0101|5|5|
|0110|6|6|
|0111|7|7|
|1000|8|-8|
|1001|9|-7|
|1010|10|-6|
|1011|11|-5|
|1100|12|-4|
|1101|13|-3|
|1110|14|-2|
|1111|15|-1|

### Another Way to Understand Two's Complement
You can negate a number by inverting its bits and adding 1, but there is an even cleaner way to understand two's complement.
Suppose we use 5 bits:
|Bit Index|4|3|2|1|0|Decimal Value|
|:--|:--|:--|:--|:--|:--|:--|
|Bit Weight|-16|8|4|2|1||
|Binary #1|0|1|1|0|1|13|
|Binary #2|1|1|1|0|1|-3|
|Binary #3|1|1|1|1|1|-1|
|Binary #4|0|1|1|1|1|15|

In 5-bit two's complement, the highest bit (bit 4) has a negative weight of `-16`, while bits 0 through 3 have weights `1, 2, 4, 8`. Multiply each bit by its weight and add them up to get the decimal value.
For Binary #1: `0*(-16) + 1*8 + 1*4 + 0*2 + 1*1 = 13`.
For Binary #2: `1*(-16) + 1*8 + 1*4 + 0*2 + 1*1 = -3`.

Now we know `-3` in 5-bit two's complement is `11101`, and `+3` is `00011`.
Using the "invert and add 1" rule also converts `-3` to `+3`: `~11101 + 1 = 00010 + 1 = 00011`.

Two neat takeaways:
1. To get the smallest possible two's complement number, set the sign bit to `1` and all other bits to `0`.
   For 5 bits, that is `-16` (`10000`).
2. To get `-1`, set every bit to `1`. You can get `-1` directly by taking the bitwise NOT of `0`.

# Binary Addition and Multiplication
## Binary Addition

- Binary addition follows the exact same rule as decimal: when a column adds up to more than 1, carry 1 to the next column.
- Both unsigned and two's complement numbers are added bit by bit.
- Without overflow, here is 4-bit unsigned `4 + 6 = 10`:


&nbsp;&nbsp;0100


\+0110


\---------


&nbsp;&nbsp;1010
## Addition Overflow
Now look at adding two 4-bit unsigned numbers that overflow:


&nbsp;&nbsp;1000


\+1000


\---------


&nbsp;10000

The highest bit `1` is dropped, leaving `0000`, so the computer returns `0`.
## Binary Multiplication
Binary multiplication works just like decimal multiplication.

### Decimal Multiplication

&nbsp;&nbsp;12


x&nbsp;34


\---------


&nbsp;&nbsp;48

36

\---------


&nbsp;408

### Binary Multiplication
&nbsp;&nbsp;&nbsp;0011


x&nbsp;0101


\---------


&nbsp;&nbsp;&nbsp;0011

0011

\---------


&nbsp;001111

Because of the 4-bit limit, overflow occurs and the leading `00` bits are dropped.


# Bitwise Left Shift and Right Shift
## Left Shift
The left shift operator (`<<`) shifts the bits of the first operand to the left by the number of positions given by the second operand, filling the empty spaces on the right with zeros:
![](/images/csapp_lshift.gif)
As shown above, `100111 << 1` shifts left and pads a `0` on the right, giving `1001110`.

For unsigned binary numbers, shifting left by `n` bits is the same as multiplying by 2<sup>n</sup> (assuming no overflow).

## Losing High Bits on Left Shift
Because integers have a fixed bit width, any bits pushed past the left edge are lost:
![](/images/csapp_lshift_masked.gif)

In this 8-bit number, shifting left by 1 drops the leftmost `1` and pads a `0` on the right.
## Logical Right Shift
A logical right shift (also called unsigned or zero-fill right shift) shifts all bits—including the sign bit—to the right and fills the left side with zeros:

![](/images/csapp_rshift_logical.gif)

## Arithmetic Right Shift
An arithmetic right shift (signed right shift) preserves the sign by copying the sign bit into the newly opened positions on the left:
![](/images/csapp_rshift_arithmetic.gif)
- After shifting right by 1, the sign bit on the left is copied, so a negative number stays negative.
- For two's complement numbers, an arithmetic right shift by `n` bits divides by 2<sup>n</sup> (rounding down). For example, `1100 (-4) >> 1 = 1110 (-2)` and `1100 >> 2 = 1111 (-1)`.



## Shift Counts Are Often Taken Modulo Word Size
Source: [https://www.jianshu.com/p/304bfdda6b6a](https://www.jianshu.com/p/304bfdda6b6a)
When controlling hardware, you often turn specific bits on/off or check their state using bitwise operators.

Here is a classic interview question:
``` C
int a = 1, b = 32;

print("%d, %d", a<<b, 1<<32);
```
The output is `1, 0`.

`a << b` produces `1` because at runtime the hardware takes `b % 32` (which is `0`) before shifting.


# Boolean Algebra
Bitwise Boolean operations are AND (`&`), OR (`|`), NOT (`~`), and XOR (`^`).
As a reminder (even though it has been said a million times): `&` is not `&&`, `|` is not `||`, and `~` is not unary minus `-`.

- Bitwise AND

False if either bit is 0:

`0 & 0 = 0`; `1 & 0 = 0`; `0 & 1 = 0`; `1 & 1 = 1`.
- Bitwise OR

True if either bit is 1:

`0 | 0 = 0`; `1 | 0 = 1`; `0 | 1 = 1`; `1 | 1 = 1`.
- Bitwise NOT

`~1 = 0`; `~0 = 1`.
- Bitwise XOR

0 if the bits are the same, 1 if they are different:

`0 ^ 0 = 0`; `1 ^ 0 = 1`; `0 ^ 1 = 1`; `1 ^ 1 = 0`.

Two interesting tricks:
1. XOR property: `a ^ a = 0`, and `(a ^ b) ^ a = b` (because `0 ^ b = b`).
2. `(x | -x) >> 31` gives `0` when `x` is `0`, and `-1` when `x` is non-zero.

# Little-Endian and Big-Endian Byte Order
An easy way to remember this is with the number `0x12345678`, looking at memory addresses from lowest to highest (left to right):
Big-endian stores it as: `12 34 56 78`
Little-endian stores it as: `78 56 34 12`

# The `unsigned int` Trap in C
Since array lengths are always `>= 0`, some people use `unsigned int` to get an extra bit of range. In C, `size_t` is defined as `long unsigned int`.
However, using an unsigned loop variable can cause subtle bugs that are easy to miss.

Normal working code:
``` C
   
    int a[5] = { 1, 2, 3, 4, 5 };

    int cnt = 5;
      printf("show values\n");
    for (int j = 0;j < cnt;j++) {
        printf("a[%d]=%d\n", j, a[j]);
    }

    int i;
    printf("start loop\n");
    for (i = cnt -2;i >= 0;i--) {
        printf("in loop,%u %u\n", i, cnt);
        a[i] += a[i+1];
    }
    printf("end loop\n");

    printf("show values\n");
    for (int j = 0;j < cnt;j++) {
        printf("a[%d]=%d\n", j, a[j]);
    }

```

This code takes a 5-element array `a` and accumulates sums from back to front, so `a[0]` ends up holding the total sum of all elements.

Output:
``` shell
show values
a[0]=1
a[1]=2
a[2]=3
a[3]=4
a[4]=5
start loop
in loop,3 5
in loop,2 5
in loop,1 5
in loop,0 5
end loop
show values
a[0]=15
a[1]=14
a[2]=12
a[3]=9
a[4]=5
```

Now what happens if we change `int i` to `size_t i`?
Broken code:
``` C
   
    int a[5] = { 1, 2, 3, 4, 5 };

    int cnt = 5;
      printf("show values\n");
    for (int j = 0;j < cnt;j++) {
        printf("a[%d]=%d\n", j, a[j]);
    }

    size_t i;
    printf("start loop\n");
    for (i = cnt -2;i >= 0;i--) {
        printf("in loop,%u %u\n", i, cnt);
        a[i] += a[i+1];
    }
    printf("end loop\n");

    printf("show values\n");
    for (int j = 0;j < cnt;j++) {
        printf("a[%d]=%d\n", j, a[j]);
    }

```
Output:
``` shell
show values
a[0]=1
a[1]=2
a[2]=3
a[3]=4
a[4]=5
start loop
in loop,3 5
in loop,2 5
in loop,1 5
in loop,0 5
in loop,4294967295 5
in loop,4294967294 5
Segmentation fault (core dumped)
```
As explained in [this CSDN post](https://blog.csdn.net/wang93IT/article/details/72782379):
> In C/C++, accessing invalid memory at runtime triggers `Segmentation fault (core dumped)`.

When `i` reaches `0`, `i--` wraps around to a huge positive number. Then `a[i]` reads invalid memory and crashes.
The simplest fix is not using `size_t` (or any unsigned type) as a countdown loop index. But what if the array is huge, since `sizeof()` itself returns `size_t`?

In the CSAPP lectures, the professor gave a clever fix, even if it looks a bit unusual at first:
Fixed code:
``` C
   
    int a[5] = { 1, 2, 3, 4, 5 };

    int cnt = 5;
      printf("show values\n");
    for (int j = 0;j < cnt;j++) {
        printf("a[%d]=%d\n", j, a[j]);
    }

    size_t i;
    printf("start loop\n");
    for (i = cnt -2;i < cnt;i--) {
        printf("in loop,%u %u\n", i, cnt);
        a[i] += a[i+1];
    }
    printf("end loop\n");

    printf("show values\n");
    for (int j = 0;j < cnt;j++) {
        printf("a[%d]=%d\n", j, a[j]);
    }

```
Look closely at the loop condition in `for (i = cnt -2;i < cnt;i--)`: it changed from `i >= 0` to `i < cnt`.

Output:
``` shell
show values
a[0]=1
a[1]=2
a[2]=3
a[3]=4
a[4]=5
start loop
in loop,3 5
in loop,2 5
in loop,1 5
in loop,0 5
end loop
show values
a[0]=15
a[1]=14
a[2]=12
a[3]=9
a[4]=5
```
Now it works cleanly. It takes advantage of unsigned underflow: when `0` decrements, it wraps around to a huge number that is no longer `< cnt`, ending the loop.

Why does subtracting a positive number from unsigned `0` produce a huge number?
Take 5-bit `00000` minus `1`. You get `11111`.
In two's complement, `11111` means `-1`. In unsigned representation, `11111` is `UMax`, the largest unsigned number possible.

# Floating-Point Numbers
"Floating point" literally means the decimal (binary) point can float to different positions, unlike fixed-point numbers.
## What Is a Fixed-Point Number?
In a fixed-point number, the point stays in a fixed spot. Bits to the left represent the integer part, and bits to the right represent the fractional part.

Suppose we have 1 byte (8 bits):

|Binary Bits|0|1|1|0|0|1|0|0|
|:--|:--|:--|:--|:--|:--|:--|:--|:--|:--|
|Decimal Weight|8|4|2|1|0.5|0.25|0.125|0.0625|

Here, 8 bits represent the fractional number `6.25`.

## Decimal Scientific Notation
Floating-point numbers work much like decimal scientific notation. Let's review decimal scientific notation first:
1234 -> 1.234 * 10<sup>3</sup>
87.65 -> 8.765 * 10<sup>1</sup>
-214.748 -> -2.14748 * 10<sup>2</sup>
0.00314 -> 3.14 * 10<sup>-3</sup> 

By multiplying by a power of 10, we move the decimal point into a standard form:

 a * 10<sup>b</sup>

## IEEE 754 Floating-Point Format

In IEEE 754, binary fractions use a similar form:
(-1)<sup>s</sup> * M * 2<sup>E</sup>

Where:
- `s` is the sign bit: `0` for positive, `1` for negative.
- `M` is the significand (mantissa), a binary fraction. For normalized numbers, `1 <= M < 2`; for denormalized numbers, `0 <= M < 1`.
- `E` is the exponent, a signed integer.



## Decimal vs. Binary Comparison
- Decimal

Formula: a * 10<sup>b</sup>
Rules: `1 ≤ |a| < 10`, `b` is an integer.

- Binary
Formula: (-1)<sup>s</sup> * M * 2<sup>E</sup>
Rules:
  - `s` is the sign (`0` positive, `1` negative).
  - `M` is the significand; for normalized numbers, `1 ≤ M < 2`.
  - `E` is the exponent (an integer).

## Bit Layout
A floating-point number's bits are split into three fields:
- A single sign bit `s` directly encodes the sign.
- An `n`-bit fraction field `frac` encodes the significand `M` (though its exact value also depends on whether `exp` is zero).
- A `k`-bit exponent field `exp` encodes the exponent `E`.

![](/images/csapp_float_bit.png)


## Sign Bit `s`
Formula: (-1)<sup>s</sup> * M * 2<sup>E</sup>

When `s` is `0`, the number is positive; when `s` is `1`, it is negative.

Since `M ≥ 0`, `s` alone controls the sign.
## Significand `M`
For normalized numbers, `1 ≤ M < 2`, so `M` always looks like `1.xxxxx` in binary, where `xxxxx` is the fractional part.

IEEE 754 takes advantage of this: since the leading digit is always `1`, we don't store it. We only store the fractional bits `xxxxx` and add `1` back when reading.

For example, if `M = 1.01(2)`, we only store `01(2)` and add `1` back when decoding.

This saves 1 bit of precision for free.
### How Is `M` Decoded?

`M` is stored in the `frac` field. To read it, imagine a binary point right in front of `frac`.

Read the fractional value from `frac`, then add `1` to get `M = 1 + frac`.

For example, when `M = 1.75`<sub>(10)</sub>, `frac` is `110000...00`<sub>(2)</sub>.

`.110000...00`<sub>(2)</sub> equals `0.75`<sub>(10)</sub>. Add `1` to get `1.75`<sub>(10)</sub>.

|Bit Field|Sign `s`|Exponent `exp`|Frac bit|Frac bit|Frac bit|Frac bit|
|:------|:------|:-------|:-----|:-----|:-----|:-----|
|Decimal Weight|......|......|0.5|0.25|0.125|0.0625|

## Exponent `E`
The exponent `E` can be positive, zero, or negative.

In IEEE 754, `exp` is stored as an unsigned binary integer.

With an 8-bit `exp`, the unsigned range is `0` to `255`. To allow negative exponents, IEEE 754 subtracts a midpoint value called the **bias**.

For an 8-bit `exp`, the bias is `127`.
### How Is `E` Decoded?
Read `exp` as an unsigned integer, then subtract the bias:

Bias = 2<sup>k-1</sup> – 1, where `k` is the number of bits in `exp`. For `k = 8`, `Bias = 127`.

`E = exp – Bias`

For example, if `E = 10` with an 8-bit `exp` (`Bias = 127`), we store `137` in `exp`, which is `10001001` in binary.

### Three Cases for `exp`
Depending on the bit pattern in `exp`, floating-point values are decoded in three ways:
1. **Normalized** (`exp` is neither all 0s nor all 1s): `E = exp - Bias`, `M = 1 + frac`.
2. **Denormalized** (`exp` is all 0s): `E = 1 - Bias`, `M = frac`. This lets us represent `0` and tiny numbers very close to `0`.
3. **Special values** (`exp` is all 1s): if `frac` is all 0s, it represents infinity; if `frac` is non-zero, it represents `NaN` (Not a Number).

#### Infinity
When `exp` is all 1s and `frac` is all 0s, the value is infinity (`+∞` when `s = 0`, `-∞` when `s = 1`).

This handles results that cannot be represented as normal real numbers, like `1 / 0`.
#### Not a Number (`NaN`)
When `exp` is all 1s and `frac` is not all 0s, the value is `NaN`, used for undefined results like `sqrt(-1)` or `∞ - ∞`.

### Why Do Denormalized Numbers Exist?
Normalized numbers cannot represent `0`.

In (-1)<sup>s</sup> * M * 2<sup>E</sup>, normalized `M` is always `1 ≤ M < 2`, so `M` can never be `0`. That is why IEEE 754 defines denormalized numbers with `M = frac` (`0 ≤ M < 1`), allowing `M = 0`.

Also, just as two's complement represents `0` with all-zero bits (`0000...000`), we want all-zero bits to represent `0` in floating point too.

That gives us both normalized and denormalized rules.

Look at the boundary between them: the smallest positive normalized number has `exp = 00000001`, so `E = -126` and `M = 1.0`, giving 1.0 * 2<sup>-126</sup>.

For denormalized numbers, the largest `M` is `0.111...111(2)`. If we used `E = exp - Bias = -127`, that would give 0.111...111 * 2<sup>-127</sup>.

Comparing 0.111...111 * 2<sup>-127</sup> and 1.0 * 2<sup>-126</sup>, setting `E = 1 - Bias = -126` for denormalized numbers makes the transition from the largest denormalized number to the smallest normalized number completely smooth.

## A Great Visual Overview of Floating-Point Numbers
Floating-point numbers fall into five regions:
1. Zero
2. Denormalized numbers
3. Normalized numbers
4. Infinity
5. Not a Number (`NaN`)

![](/images/float_number_table.png)
Image from *Computer Systems: A Programmer's Perspective* (3rd Edition), page 80.

## Step-by-Step Floating-Point Examples
### Example 1: A Normalized Number

Condition: `exp` is neither all 0s nor all 1s.
Formulas:
- `M = 1 + frac`
- `E = exp - Bias`
- Bias = 2<sup>k-1</sup> - 1 (where `k` is the width of `exp`)

Consider `0.875` in an 8-bit floating-point format (1 sign bit `s`, 4 exponent bits `exp`, 3 fraction bits `frac`). Its bit pattern is:

`00110110`

Let's plug it into:

(-1)<sup>s</sup> * M * 2<sup>E</sup>
#### Step 1: Sign Bit `s`
Read directly from the first bit:

`s = 0`
#### Step 2: Significand `M`
Formula:

`M = 1 + frac`

Here `frac = 110`, which represents binary `.110`:
|1|1|0|
|:-|:-|:-|
|0.5|0.25|0.125|

Binary `.110` = `0.5 + 0.25 = 0.75`.
`M = 1 + frac = 1 + 0.75 = 1.75`.

#### Step 3: Exponent `E`
Formula:

`E = exp - Bias`

`k = 4` (4 exponent bits)

Bias = 2<sup>k-1</sup> - 1 = 2<sup>4-1</sup> - 1 = 8 - 1 = 7

`exp = 0110 = 6`

`E = exp - Bias = 6 - 7 = -1`

#### Final Calculation
We now have:
- `s = 0`
- `M = 1.75`
- `E = -1`

So `V = (-1)^0 * 1.75 * 2^(-1) = 1.75 * 0.5 = 0.875`.

## Example 2: A Denormalized Number
Condition: `exp` is all 0s.
Formulas:
- `M = frac`
- `E = 1 - Bias`
- Bias = 2<sup>k-1</sup> - 1

Consider `0.005859375` in the same 8-bit format (1 sign bit, 4 exponent bits, 3 fraction bits). Its bit pattern is:

`00000011`

Let's plug it into:

(-1)<sup>s</sup> * M * 2<sup>E</sup>
### Step 1: Sign Bit `s`
`s = 0`
### Step 2: Significand `M`
For denormalized numbers, `M = frac`.
Here `frac = 011`, which is binary `.011`:

|0|1|1|
|:-|:-|:-|
|0.5|0.25|0.125|

Binary `.011` = `0.25 + 0.125 = 0.375`.

`M = frac = 0.375`.

### Step 3: Exponent `E`
For denormalized numbers, `exp` is `0` and:

`E = 1 - Bias`

`k = 4`

Bias = 2<sup>k-1</sup> - 1 = 2<sup>4-1</sup> - 1 = 7

`E = 1 - 7 = -6`

Final calculation:

We have:
- `s = 0`
- `M = 0.375`
- `E = -6`

So `V = (-1)^0 * 0.375 * 2^(-6) = 0.375 * 0.015625 = 0.005859375`.

## Floating-Point Rounding
Because floating-point numbers have limited precision, operations must round results to the closest representable value.
IEEE 754 defaults to **round-to-even** (round half to even), not the usual "round half up" from school.
Regular cases:
`1.4 -> 1`
`1.6 -> 2`

Exact midpoint cases (round to the nearest even digit):
`1.5 -> 2`
`-1.5 -> -2`
Between `1` and `2`, `2` is even, so `1.5` rounds to `2`. Between `-1` and `-2`, `-2` is even, so `-1.5` rounds to `-2`.
Here is how binary round-to-even works in the book:

![](/images/round_to_even.png)
Image from *Computer Systems: A Programmer's Perspective* (3rd Edition), page 84.

Why do this? Always rounding up (or always rounding down) creates statistical bias over many calculations. Rounding ties to even rounds up 50% of the time and down 50% of the time, avoiding that bias.

## Overflow
Two's complement integers, unsigned integers, and floating-point numbers can all overflow. In C, integer overflow gives no warning at all, so you have to avoid it through careful coding habits.

Extra bits from overflow are simply dropped, which causes bugs when addition or multiplication exceeds `TMax` or `UMax`.

## Division
Division is expensive and slow—even on modern CPUs, it still takes many clock cycles.
Because integers are stored in binary, dividing by a power of 2 can be done using bit shifts instead.

When dividing negative two's complement numbers by a power of 2, you need to add a bias first so the result rounds toward zero properly.
