---
title: "Handy Python Snippets and Gotchas (Updated Occasionally)"
date: 2019-12-01T10:45:46+08:00
draft: false
categories: ["Tech"]
---

## `strip()`, `lstrip()`, and `rstrip()`

Python's `strip()` removes specified characters (whitespace and newlines by default) from the start and end of a string.

Note: it only removes characters from the beginning or end, never from the middle.

`lstrip()` strips from the left, and `rstrip()` strips from the right.

That sounds simple, yet there is a subtle trap.
<!--more-->
Look at this example:
```python
if __name__ == '__main__':
    string = 'abcdefghijkl'
    print(string.lstrip('bac'))
    # Output: defghijkl
```
Even though the string starts with `'abc'` and we passed `'bac'` in a different order, `lstrip()` still stripped all three characters because it treats the argument as a *set* of characters, not a prefix.

So if you try to strip an HTML `<a>` tag like this:
```python
if __name__ == '__main__':
    string = '<a href="http://www.windypath.com">abcde</a>'
    print(string.lstrip('<a href="http://www.windypath.com">').rstrip('</a>'))
    # Output: bcde
```

It accidentally strips the `'a'` from `'abcde'` as well!

How do you remove an exact prefix or suffix in order?

Use a regular expression with `re.sub()`.

Python's `re` module provides `re.sub` to replace matched patterns in a string.

Syntax:
```python
re.sub(pattern, repl, string, count=0, flags=0)
```
Parameters:

- `pattern`: The regex pattern to match.
- `repl`: The replacement string (or a function).
- `string`: The original string to search.
- `count`: Maximum number of replacements (`0` replaces all matches).

Example:
```python
import re
if __name__ == '__main__':
    string = '<a href="http://www.windypath.com">abcde</a>'
    clear_pre = re.sub(r'<a href="http://www.windypath.com">', '', string)
    clear_post = re.sub(r'</a>', '', clear_pre)
    print(clear_post)
    # Output: abcde
```

## JavaScript's `indexOf()` vs. Python's `index()` and `find()`

For arrays/lists:

JavaScript's `indexOf()` returns the index of an element in an array:

```javascript
var fruit = ['apple', 'banana', 'orange', 'pear']
console.log(fruit.indexOf('banana'))
// Output: 1
```

Python lists have a similar `index()` method:

```python
if __name__ == '__main__':
    fruit = ['apple', 'banana', 'orange', 'pear']
    print(fruit.index('banana'))
    # Output: 1
```
For strings, however, there is a key difference.

In JavaScript, `indexOf()` works on strings too.

When found:
```javascript
var string = 'I love apple and banana'
console.log(string.indexOf('apple'))
// Output: 7
```
When not found, it returns `-1`:
```javascript
var string = 'I love apple and banana'
console.log(string.indexOf('orange'))
// Output: -1
```

In Python, calling `index()` on a string raises an exception when the substring is not found:
```python
if __name__ == '__main__':
    string = 'I love apple and banana'
    print(string.index('orange'))
    # Traceback (most recent call last):
    # File "/****.py", line 12, in <module>
    # print(string.index('orange'))
    # ValueError: substring not found
```
`index()` does not return `-1`.

If you want `-1` when not found, use `find()` instead:
```python
if __name__ == '__main__':
    string = 'I love apple and banana'
    print(string.find('orange'))
    # Output: -1
    print(string.find('apple'))
    # Output: 7
```

## Connecting Python to Oracle and MongoDB

To be written—see the next post.

Updated Feb 9, 2020: [Read it here](../python_connect_mongodb_and_oracle/)

### Clearing a File With `f.truncate()`

There are plenty of guides on file modes (`w`, `a`, `r`, and `+`), so I am just saving one quick note here:

`f.truncate()` clears the contents of a file.

It works in `w` mode, does nothing useful here in `a` mode, and raises an error in `r` mode:
```python
if __name__ == '__main__':
    file_name = 'test.txt'
    with open(file_name, 'w') as f:
        f.truncate()
```

### Getting All Keys From a `dict` With `.keys()`

A very handy built-in method:
```python
if __name__ == '__main__':
    obj = {
        'website': 'www.windypath.com',
        'name': 'WindyPath',
        'favorite_team': 'Los Angeles Lakers'
    }
    print(obj.keys())
    # dict_keys(['website', 'name', 'favorite_team'])
```

### Looping With `range()` and `enumerate()`

`range(n)` generates numbers from `0` to `n - 1`:
```python
if __name__ == '__main__':
    sum = 5
    for i in range(sum):
        print(i)
    # Output:
    # 0
    # 1
    # 2
    # 3
    # 4
```
`enumerate(list)` gives you both the index and the item in each iteration:
```python
if __name__ == '__main__':
    fruit_list = ['apple', 'banana', 'orange', 'pear']
    for index, fruit in enumerate(fruit_list):
        print(index, fruit)
    # Output:
    # 0 apple
    # 1 banana
    # 2 orange
    # 3 pear
```
