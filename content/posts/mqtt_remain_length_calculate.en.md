---
title: "How MQTT Calculates Variable Remaining Length (With Step-by-Step Examples)"
date: 2023-12-26T16:06:34+08:00
draft: false
categories: ["Tech", "MQTT"]
---
> This post explains how to calculate the variable-length Remaining Length field in MQTT's fixed header. I walk through concrete examples to clarify the math that other MQTT articles often gloss over.
<!--more-->
# Reference Articles
[Introduction to MQTT 5.0 Control Packets (EMQX)](https://www.emqx.com/zh/blog/introduction-to-mqtt-control-packets)

This article gives a brief overview of MQTT, but it does not show the step-by-step math.

[MQTT Intro Part 3: How to Calculate and Encode Remaining Length (CSDN)](https://blog.csdn.net/caofengtao1314/article/details/116482822)

This article includes the calculation steps, but it explains everything in one long block of text, which is hard to follow.

As for New Bing (GPT-4.0) and ChatGPT 3.5, they did not do well at binary math under these special rules.

> If this post gets you interested in binary representation, you can read my other post: [CSAPP Chapter 2: Representing and Manipulating Information](../csapp_chapter2_representing_manipulating_info)

# How Is Variable Length Calculated?
Most articles describe it like this:
> MQTT's Remaining Length field uses a variable-length encoding scheme. The highest bit of each byte is a continuation flag: `1` means more bytes follow, and `0` means this is the last byte. The lower 7 bits of each byte hold the actual data representing part of the length. To decode the full value, you read one byte at a time in a loop and add each 7-bit value using a multiplier.

They also include a table showing how many bytes are needed for each range:
|Bytes|Min Value|Max Value|
|:-----|:----|:----|
|1|0(0x00)|127(0x7F)|
|2|128(0x80,0x01)|16383(0xFF,0x7F)|
|3|16384(0x80,0x80,0x01)|2097151(0xFF,0xFF,0x7F)|
|4|2097152(0x80,0x80,0x80,0x01)|268435455(0xFF,0xFF,0xFF,0x7F)|

## Breaking Down the Read Process
First, keep in mind that MQTT reads data one byte at a time. It finishes processing one byte before moving on to the next.

To allow a dynamic number of bytes for the length field, MQTT uses the first bit (the most significant bit) of each byte to signal whether another byte follows.

Once we know that, we strip off the first bit and read the remaining 7 bits as a number.

Suppose our variable length `res` is huge—somewhere between 2,097,152 and 268,435,455—so it takes 4 bytes to send. We strip the first bit from each byte and extract the remaining 7 bits:

Let `a` be the 7-bit value from the first byte, `b` from the second byte, `c` from the third, and `d` from the fourth.

Then we get: `res` = `a` * 1 + `b` * 128 + `c` * 128 * 128 + `d` * 128 * 128 * 128

Or written another way: `res` = `a` * 128<sup>0</sup> + `b` * 128<sup>1</sup> + `c` * 128<sup>2</sup> + `d` * 128<sup>3</sup>

You can think of this as a simple formula: Remaining Length = sum of (each byte's lower 7 bits * 128<sup>byte_index - 1</sup>). (I won't bother with formal summation notation here—just focus on the idea.)

## Verifying the Formula
Let's check this formula using the fourth example from the CSDN article:
> Target value: 100000000
>
> 100000000 / 128 = 781250 (not 0, so we need another byte)
>
> 781250 / 128 = 6103 (not 0, need another byte)
>
> 6103 / 128 = 47 (not 0, need another byte)
>
> 47 / 128 = 0 (done, no more bytes needed)
>
> So we carry 3 times and need 4 bytes in total.
>
> Byte 1 bit7 = 1, Byte 2 bit7 = 1, Byte 3 bit7 = 1, Byte 4 bit7 = 0.
>
> 100000000 % 128 = 0 (0x00), so Byte 1 bit0~bit6 is 0x00.
>
> 781250 % 128 = 66 (0x42), so Byte 2 bit0~bit6 is 0x42.
>
> 6103 % 128 = 87 (0x57), so Byte 3 bit0~bit6 is 0x57.
>
> 47 % 128 = 47 (0x2F), so Byte 4 bit0~bit6 is 0x2F.
>
> Combining with bit7 gives: 0x80, 0xC2, 0xD7, 0x2F.

Set aside the intermediate encoding steps for a moment and just take the input and output: target `100000000`, encoded bytes `0x80, 0xC2, 0xD7, 0x2F`.

In binary, that is: `1000 0000 1100 0010 1101 0111 0010 1111`.

Now plug each byte into our formula to get `a`, `b`, `c`, and `d`:

- `a`: 1000 0000 --strip leading 1--> 000 0000 --value--> 0
- `b`: 1100 0010 --strip leading 1--> 100 0010 --value--> 66
- `c`: 1101 0111 --strip leading 1--> 101 0111 --value--> 87
- `d`: 0010 1111 --strip leading 0--> 010 1111 --value--> 47

Now calculate: `a` * 1 + `b` * 128 + `c` * 128 * 128 + `d` * 128 * 128 * 128 = 0 + 8448 + 1425408 + 98566144 = 100000000.

It matches!

## Other Byte Counts
Once you understand the 4-byte case, you can see that earlier bytes get multiplied by smaller powers of 128, and later bytes get multiplied by larger ones. That makes it obvious why values from 0 to 127 only take 1 byte: when there is only one byte, the multiplier is 1, and 7 unsigned bits can hold at most 127.

If the value goes over 127, you need a second byte, because the second byte's lower 7 bits are multiplied by 128.

Two bytes cover 128 to 16,383. Anything above 16,383 needs a third byte, whose lower 7 bits are multiplied by 128 * 128.

Once you see this, you can also work backward and understand why encoding `100000000` repeatedly divides by 128.

## Code Implementation
Here is how the `mqant` framework implements reading this field in Go:

```go
	// Read the high
	multiplier := 1
	for {
		count_len++
		pack.length += (int(temp_byte&127) * multiplier)
		if temp_byte>>7 != 0 && count_len < 4 {
			temp_byte, err = r.ReadByte()
			if err != nil {
				return
			}
			multiplier *= 128
		} else {
			break
		}
	}
```

As you can see, `multiplier` starts at `1`, and after reading each byte it multiplies itself by `128`, matching the exact formula above.

# Summary
Even though TCP provides reliable delivery, the application layer still needs to frame and parse individual packets. Reading the packet length up front makes it easy to check whether a complete packet arrived. MQTT's flexible 1-to-4-byte variable-length encoding is a clean design worth learning from.
