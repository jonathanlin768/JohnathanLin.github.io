---
title: "Java Regular Expressions: Double Backslashes (\\\\) and matches() vs. find()"
date: 2019-11-24T19:43:31+08:00
draft: false
categories: ["Tech"]
---

> References:
> [Java Regex: find() and matches()](https://www.cnblogs.com/huhongy/p/7541875.html)
> [Java Regex: Matching Double Backslash (\\) vs Single Backslash (\)](https://bbs.csdn.net/topics/390739619)
> [Java Regular Expressions - Runoob](https://www.runoob.com/java/java-regular-expressions.html)
> [Regular Expressions Syntax - Runoob](https://www.runoob.com/regexp/regexp-syntax.html)
<!--more-->
## The `Pattern` and `Matcher` Classes

In Java, regular expressions mainly use two classes: `Pattern` and `Matcher`.

Runoob summarizes the `java.util.regex` package nicely:
> The `java.util.regex` package includes three main classes:
>
> - `Pattern`: A compiled representation of a regular expression. It has no public constructor—call `Pattern.compile(regex)` to get a `Pattern` object.
> - `Matcher`: The engine that interprets a `Pattern` and runs match operations against an input string. It also has no public constructor—call `pattern.matcher(input)` to create one.
> - `PatternSyntaxException`: An unchecked exception thrown when a regex pattern has a syntax error.

Here is the first example from Runoob:
```java
import java.util.regex.*;
 
class RegexExample1{
   public static void main(String args[]){
      String content = "I am noob " +
        "from runoob.com.";
 
      String pattern = ".*runoob.*";
 
      boolean isMatch = Pattern.matches(pattern, content);
      System.out.println("Does the string contain 'runoob'? " + isMatch);
   }
}
```

When I tried changing the pattern to `"^I am"` to match the start of the string, `Pattern.matches()` kept returning `false`.

Why?

Because `matches()` checks for a **full-string match**. If the pattern does not match the entire input string, it returns `false`.

The reference blog explains the difference clearly:
### `find()` vs. `matches()`

1. `find()` does a **partial match**. It searches the input string for any substring that matches the pattern, and you can extract capturing groups with `group()`.
`matches()` does a **full match** against the entire input string. Use `matches()` when validating an entire input (like checking if a string is a valid number).

2. Example with `find()`:
```java
Pattern pattern = Pattern.compile(".*?,(.*)");
Matcher matcher = pattern.matcher(result);
if (matcher.find()) {
    return matcher.group(1);
}
```
3. Method details:
- `matches`:
`public static boolean matches(String regex, CharSequence input)`
Compiles the regex and attempts to match the entire input against it.
Calling `Pattern.matches(regex, input)` is equivalent to `Pattern.compile(regex).matcher(input).matches()`.
If you reuse the same pattern multiple times, compile it once and reuse the `Pattern` object instead of calling `Pattern.matches()` repeatedly.
Parameters:
  - `regex`: The expression to compile.
  - `input`: The character sequence to match.
Throws:
  - `PatternSyntaxException` if the regex syntax is invalid.

- `find`:
`public boolean find()`
Attempts to find the next subsequence of the input that matches the pattern.
It starts at the beginning of the input; on subsequent calls (if the previous call succeeded and the matcher wasn't reset), it continues right after the previous match.
Once a match is found, you can inspect it with:
  - `matcher.start()`: Start index of the matched substring.
  - `matcher.end()`: Index right after the last character of the matched substring.
  - `matcher.group()`: The matched substring itself.
Returns `true` if a matching subsequence is found.

4. Common Java Regex Examples

① Matching strings:
```java
Pattern p = Pattern.compile(expression); // regex
Matcher m = p.matcher(str); // target string
boolean b = m.matches(); // full match
System.out.println(b);
```
```java
Pattern p = Pattern.compile(expression); // regex
Matcher m = p.matcher(str); // target string
boolean b = m.lookingAt(); // match from start of string
System.out.println(b);
```
```java
Pattern p = Pattern.compile(expression); // regex
Matcher m = p.matcher(str); // target string
boolean b = m.find(); // partial match anywhere
System.out.println(b);
```
② Splitting strings:
```java
Pattern pattern = Pattern.compile(expression); // regex
String[] strs = pattern.split(str); // returns split string array
```
③ Replacing all matches:
```java
Pattern p = Pattern.compile(expression); // regex
Matcher m = p.matcher(text); // target string
String s = m.replaceAll(str); // replaced string
```
④ Finding and replacing step by step:
```java
Pattern p = Pattern.compile(expression); // regex
Matcher m = p.matcher(text); // target string
StringBuffer sb = new StringBuffer();
int i = 0;
while (m.find()) {
    m.appendReplacement(sb, str);
    i++; // match count
}
m.appendTail(sb); // append the remaining tail of the string
String s = sb.toString();
```
⑤ Finding and extracting matches:
```java
Pattern p = Pattern.compile(expression); // regex
Matcher m = p.matcher(text); // target string
while (m.find()) {
    m.start();
    m.end();
    m.group(1);
}
```

## The Fun of Double Backslashes (`\\`)

In Java string literals, backslash `\` is an escape character (used in `\n`, `\r`, etc.). So to put a single literal `\` inside a Java string, you must write two backslashes: `\\`.

Regular expressions *also* use `\` as an escape character, so a regex needs `\\` to match one literal `\`.

Put both together: to match a single `\` in a Java regex string literal, you have to write **four** backslashes: `\\\\`.

## Special Regex Characters (From Runoob)
|Special Char|Description|
|:---|:---|
|`$`|Matches the end of the input string (or end of line if Multiline mode is enabled). Use `\$` to match a literal `$`.|
|`( )`|Marks the start and end of a capturing group. Use `\(` and `\)` to match literal parentheses.|
|`*`|Matches the preceding subexpression zero or more times. Use `\*` to match a literal `*`.|
|`+`|Matches the preceding subexpression one or more times. Use `\+` to match a literal `+`.|
|`.`|Matches any single character except newline `\n`. Use `\.` to match a literal `.`.|
|`[`|Marks the start of a character class. Use `\[` to match a literal `[`.|
|`?`|Matches the preceding subexpression zero or one time, or makes a quantifier non-greedy. Use `\?` to match a literal `?`.|
|`\`|Escapes the next character as a special character, literal character, backreference, or octal escape. For example, `\n` matches a newline, `\\` matches `\`, and `\(` matches `(`.|
|`^`|Matches the start of the input string (or negates a character class when placed inside `[...]`). Use `\^` to match a literal `^`.|
|`{`|Marks the start of a quantifier expression. Use `\{` to match a literal `{`.|
|`\|`|Acts as an OR choice between two expressions. Use `\|` to match a literal `|`.|
