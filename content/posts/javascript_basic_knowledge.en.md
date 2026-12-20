---
title: "[JavaScript] JavaScript Fundamentals"
date: 2018-06-06T21:32:09+08:00
draft: false
categories: ["Tech"]
---

# [JavaScript] JavaScript Fundamentals (Part 1)
## Variable Types and Operations
### Variable Types

Value types vs. reference types.

Value type:
```javascript
var a = 100
var b = a
a = 200
console.log(b) // 100
```
Reference type:
```javascript
var a = {age:20}
var b = a
b.age = 21
console.log(a.age) // 21
```
Reference types: objects, arrays, and functions.

Why share references? Reference types can grow arbitrarily large with dynamic properties, so sharing memory avoids expensive copying.
<!--more-->
### The `typeof` Operator
```javascript
typeof undefined	// undefined
typeof 'abc'		// string
typeof 123		// number
typeof true		// boolean
typeof {}		// object
typeof []		// object
typeof null		// object
typeof console.log	// function
```
Note: `typeof null` returns `"object"`.

Lines 1–4 are value types, and lines 5–8 are reference types. Notice that `typeof` can distinguish functions from other reference types, but it cannot tell arrays and plain objects apart.

## Variable Operations
### Type Coercion
#### String Concatenation
```javascript
var a = 100 + 10
var b = 100 + '10'
console.log(a)	// 110
console.log(b)	// 10010
```
Adding a number and a string converts the number into a string.

#### The `==` Operator
```javascript
console.log(100 == '100')		// true
console.log(0 == '')			// true
console.log(null == undefined)		// true
```
`==` tries to convert both sides so they match.

#### `if` Statements
```javascript
var a = true
if(a){
    console.log('a');
}
var b = 100
if(b){
    console.log('b')
}
var c = ''
if(c){
    console.log('c')
}
// Output: a
//         b
// (c is not printed)
```
`100` is coerced to `true`, while `''` is coerced to `false`.

#### Logical Operators
```javascript
console.log(10 && 0)		// 0
console.log('' || 'abc')	// abc
console.log(!window.abc)	// true
	
// Check whether a value is truthy or falsy
var a = 100
console.log(!!a)		// true
```

## Review Questions

1. When should you use `===` vs. `==`?
```javascript
if(obj.a == null){
	// Shorthand for: obj.a === null || obj.a === undefined
	// Recommended pattern in jQuery's source code
}
```
Use `===` everywhere except this `== null` check.

2. What are JavaScript's built-in constructor functions?
- `Object`
- `Array`
- `Boolean`
- `Number`
- `String`
- `Function`
- `Date`
- `RegExp`
- `Error`

3. How should you think about JSON?

JSON is both a data format and a built-in global object in JavaScript:
```javascript
JSON.stringify({a:10,b:20})
JSON.parse('{"a":10,"b":20}')
```

## Prototypes and the Prototype Chain
### Constructor Functions

```javascript
function Foo(name,age){
    this.name = name
    this.age = age
    this.class = 'class-1'
    // return this  // implicit by default
}
var f = new Foo('zhangsan',20)
// var f1 = new Foo('lisi',21) // create multiple instances
```
Always capitalize constructor function names.

Extra notes:
- `var a = {}` is syntactic sugar for `var a = new Object()`.
- `var a = []` is syntactic sugar for `var a = new Array()`.
- `function Foo(){...}` is syntactic sugar for `var Foo = new Function(...)`.

Use `instanceof` to check whether an object was created by a given constructor. For example, check if a variable is an array with `variable instanceof Array`.

### Five Prototype Rules
1. All reference types (arrays, objects, functions) behave like objects and can have properties added freely (except `null`):
```javascript
var obj = {};obj.a = 100;
var arr = [];arr.a = 100;
function fn(){}
fn.a = 100
```
2. All reference types have a `__proto__` property (the implicit prototype), which is a plain object:
```javascript
console.log(obj.__proto__);
console.log(arr.__proto__);
console.log(fn.__proto__);
```
Output:
![](/images/js_basic1.png)

3. All functions have a `prototype` property (the explicit prototype), which is also a plain object:
```javascript
console.log(fn.prototype)
```
Output:
![](/images/js_basic2.png)

4. Every reference type's `__proto__` points to its constructor's `prototype`:
```javascript
console.log(obj.__proto__ === Object.prototype)  // true
```

5. When accessing a property on an object, if the object does not have it directly, JavaScript looks it up on its `__proto__` (its constructor's `prototype`):
```javascript
function Foo(name, age){
    this.name = name
}
Foo.prototype.alertName = function(){
    alert(this.name)
}
// Create instance
var f = new Foo('zhangsan')
f.printName = function(){
    console.log(this.name);
}
// Test
f.printName()
f.alertName()
```
In both methods, `this` points to `f` itself, so it can read `this.name`.

**Looping over an object's own properties:**
```javascript
var item
for (item in f){
    // Modern browsers hide built-in prototype properties in for..in,
    // but checking hasOwnProperty is still good practice
    if(f.hasOwnProperty(item)){
        console.log(item)
    }
}
```

### The Prototype Chain
```javascript
function Foo(name, age){
    this.name = name
}
Foo.prototype.alertName = function(){
    alert(this.name)
}
// Create instance
var f = new Foo('zhangsan')
f.printName = function(){
    console.log(this.name);
}
// Test
f.printName()
f.alertName()
f.toString() // Found by walking up to f.__proto__.__proto__
```
![](/images/js_basic3.png)

`toString()` lives on `Object.prototype`. `f` does not have it, and neither does `Foo.prototype`, so JavaScript keeps walking up `__proto__` until it finds `toString()` on `Object.prototype`.

### How `instanceof` Works

`instanceof` checks which constructor a reference type belongs to.

For `f instanceof Foo`: JavaScript walks up `f.__proto__` step by step and checks whether any link equals `Foo.prototype`.

Try tracing `f instanceof Object` the same way!

Review questions:

1. How do you reliably check if a variable is an array?
```javascript
var arr = []
arr instanceof Array	// true
typeof arr 	// object
```

2. Write a prototype inheritance example (wrapping DOM queries):
```javascript
function Elem(id){
    this.elem = document.getElementById(id)
}
Elem.prototype.html = function(val){
    var elem = this.elem
    if(val){
        elem.innerHTML = val
        return this   // enable method chaining
    }else{
        return elem.innerHTML
    }
}
Elem.prototype.on = function(type, fn){
    var elem = this.elem
    elem.addEventListener(type,fn)
    return this
}
var div1 = new Elem('div1')
// console.log(div1.html())

div1.html('<p>hello world</p>')
div1.on('click',function(){
    alert('clicked')
})
// Method chaining
div1.html('<p>hello world</p>').on('click',function(){
    alert('clicked')
})
```

3. Describe what `new` does when creating an object:
```javascript
function Foo(name,age){
    this.name = name
    this.age = age
    this.class = 'class-1'
    // return this  // implicit by default
}
var f = new Foo('zhangsan',20)
```
1. Creates a new empty object.
2. Points `this` to the new object.
3. Executes the constructor body (assigning properties to `this`).
4. Returns `this`.


# [JavaScript] JavaScript Fundamentals (Part 2)
## Scope and Closures
### Execution Context

Range: a `<script>` block or a function.
- Global context: variable declarations and function declarations.
- Function context: variable declarations, function declarations, `this`, and `arguments`.
```javascript
console.log(a) // undefined
var a = 100
   
fn('zhangsan')  // zhangsan 20
function fn(name){
    // inside function
    age = 20
    console.log(name, age)
    var age
      
    bar(100)
    function bar(num){
        console.log(num)
    }
}
```
Before line 1 runs, `a` is hoisted as `undefined`, and `fn` is hoisted completely as a function declaration, so calling `fn('zhangsan')` works.

Inside `fn`, the same hoisting happens for `var age` and `function bar()`.

Even so, always declare variables at the top so your code stays readable.

As for `this`, its value is determined when the function is called, not when it is defined.

#### Function Declaration vs. Function Expression
```javascript
// Function declaration
function fn(){
    // hoisted completely
}
// Function expression
var fn = function(){
    // only var fn is hoisted as undefined
}
```
If you call `fn()` before its definition, a function declaration works, while a function expression throws an error.

#### `this`
Called as a constructor:
```javascript
function Foo(name){
    this.name = name
}

var f = new Foo("zhangsan")
```
Called as an object method:
```javascript
var obj = {
    name: 'A',
    printName: function(){
        console.log(this.name)
    }
}
obj.printName()
```
Called as a regular function:
```javascript
function fn(){
    console.log(this)   // this === window
}
fn()
```
With `call`, `apply`, and `bind`:
```javascript
function fn1(name,age){
    alert(name)
    console.log(this)
}
fn1.call({x:100},'zhangsan',20)
fn1.apply({x:100},['zhangsan',20])

var fn2 = function(name,age){
    alert(name)
    console.log(this)
}.bind({y:200})
fn2('zhangsan',20)
```
`call`, `apply`, and `bind` let you explicitly set `this`. Note that `.bind()` works on function expressions.

#### Scope
In ES5 JavaScript, `var` has no block scope:
```javascript
if(true){
    var name = 'zhangsan'
}
console.log(name)   // zhangsan
```
Code outside the `if` block can still access `name`.

JavaScript does have function scope and global scope:
```javascript
var a = 100
function fn(){
    var a = 200
    console.log('fn',a) // fn 200
}
console.log('global',a) // global 100
fn()
```
Variables declared inside a function cannot be accessed or modified from outside.

#### Scope Chain
Free variables:
```javascript
var a = 100
function fn(){
    var b = 200 // a is not defined in fn's scope, so a is a "free variable"
    console.log(a)
    console.log(b)
}
fn()
```
`a` is not declared inside `fn`, so JavaScript looks for it in `fn`'s parent scope.

Remember: a function's parent scope is determined where the function is **defined**, not where it is **called**.

Scope chain example:
```javascript
var a = 100
function f1(){
    var b = 200
    function f2(){
        var c = 300
        console.log(a)  // free variable
        console.log(b)  // free variable
        console.log(c)
    }
    f2()
}
f1()
```
`f1`'s parent scope is global, and `f2`'s parent scope is `f1`. When `f2` logs `a`, it checks `f1`, doesn't find it, and walks up to the global scope. That step-by-step lookup is the scope chain.

### Closures
#### Returning a Function
```javascript
function F1(){
    var a = 100
    
    // Return a function
    return function(){
        console.log(a)
    }
}

// f1 holds the returned function
var f1 = F1()
var a = 200
f1()  // 100
```
Inside the returned function, `a` is a free variable, so it looks up `a` in its defining parent scope (`F1`), where `a` is `100`.

#### Passing a Function as an Argument
```javascript
function F1(){
    var a = 100
    
    return function(){
        console.log(a)
    }
}
var f1 = F1()

function F2(fn){
    var a = 200
    fn()
}
F2(f1); // still 100
```

#### Review Questions
1. Explain hoisting:
- Variable declarations (`var`)
- Function declarations (unlike function expressions)

2. What are the common cases for `this`?
- As a constructor
- As an object method
- As a regular function
- With `call`, `apply`, and `bind`

3. Create 10 `<a>` tags; clicking each one should alert its own index.

Broken version:
```javascript
var i,a
for(i = 0; i < 10; i++){
    a = document.createElement('a')
    a.innerHTML = i + '<br/>'
    a.addEventListener('click',function(e){
        e.preventDefault()
        alert(i)
    })
    document.body.appendChild(a)
}
```
Result: clicking *any* link alerts `10`, because `i` is in the global scope and equals `10` once the loop finishes.

Fix: wrap each iteration in an IIFE (Immediately Invoked Function Expression) to create a separate function scope:
```javascript
var i
for(i = 0; i < 10; i++){
    (function(i){
        // Has its own function scope
        var a = document.createElement('a')
        a.innerHTML = i + '<br/>'
        a.addEventListener('click',function(e){
            e.preventDefault()
            alert(i)
        })
        document.body.appendChild(a)
    })(i)   
}
```
Result:
![](/images/js_basic4.png)

# [JavaScript] JavaScript Fundamentals (Part 3)
## Async and Single-Threaded Execution
### Asynchronous
```javascript
console.log(100)
setTimeout(function(){
    console.log(200)
},1000)
console.log(300)
// Output:
// 100
// 300
// 200 (after 1 second)
```
### Synchronous
```javascript
console.log(100)
alert(200)
console.log(300)
// While the alert popup is open, 300 is not printed until you dismiss it
```
Synchronous code blocks subsequent lines until it finishes. Asynchronous code does not block.

### When Do We Need Async?
Whenever code has to wait for something (timers, network, user events), we cannot block the entire page like `alert()` does.

### Common Frontend Async Scenarios
Timers (`setTimeout`, `setInterval`):
```javascript
console.log(100)
setTimeout(function(){
    console.log(200)
},1000)
console.log(300)
// Output:
// 100
// 300
// 200 (after 1 second)
```
Network requests (AJAX):
```javascript
console.log('start')
$.get('./data1.json',function(data1){
	console.log(data1)
})
console.log('end')
```
Dynamic `<img>` loading:
```javascript
console.log('start')
var img = document.createElement('img')
img.onload = function(){
    console.log('loaded')
}
img.src = 'img/HBuilder.png'
console.log('end')
```
Event listeners:
```javascript
console.log('start')
document.getElementById('div1').addEventListener('click',function(){
    alert('clicked')
})
console.log('end')
```

### How Async Works on a Single Thread
```javascript
console.log(100)
setTimeout(function(){
    console.log(200)
},1000)
console.log(300)
// Output:
// 100
// 300
// 200 (after 1 second)
```
1. Line 1 runs and prints `100`.
2. `setTimeout` queues its callback aside instead of running it right away (because JS is single-threaded).
3. The last line runs and prints `300`.
4. Once the main thread is idle, it checks queued callbacks and runs the `setTimeout` callback when its timer expires.

### Review Questions
1. What is the difference between sync and async? Give an example of each.
Sync blocks later code; async does not. `alert` is sync; `setTimeout` is async.

2. Classic `setTimeout` quiz:
```javascript
console.log(1)
setTimeout(function(){
    console.log(2)
},0)
console.log(3)
setTimeout(function(){
    console.log(4)
},1000)
console.log(5)
```
Output: `1 3 5 2 4`.

3. Where is async used in frontend development?
Anywhere we need to wait without freezing the single main thread (timers, network requests, image loading, DOM events).

### Other Built-in APIs
#### `Date`
```javascript
Date.now()			// current timestamp in ms
var dt = new Date()
dt.getTime() 		// timestamp in ms
dt.getFullYear() 	// year
dt.getMonth() 		// month (0~11)
dt.getDate()		// day of month (1~31)
dt.getHours()		// hour (0~23)
dt.getMinutes()		// minute (0~59)
dt.getSeconds()		// second (0~59)
```
#### `Math`
Random number between 0 and 1: `Math.random()`

#### Array APIs
`forEach` — loop over all items:
```javascript
var arr = [1,2,3]
// Callback arguments: item first, index second
arr.forEach(function(item, index){
    console.log(index,item)
})
```
`every` — check if all items match a condition:
```javascript
var arr = [1,2,3]
var result = arr.every(function(item, index){
    if(item < 2){
        return true
    }
})
console.log(result)	// false
```
`some` — check if at least one item matches a condition:
```javascript
var arr = [1,2,3]
var result = arr.some(function(item, index){
    if(item < 2){
        return true
    }
})
console.log(result)	// true
```
`sort` — sort elements:
```javascript
var arr = [1,4,2,3,5]
var arr2 = arr.sort(function(a,b){
	// ascending order
	return a - b
})
console.log(arr2)
```
`map` — transform each item into a new array:
```javascript
var arr = [1,2,3,4]
var arr2 = arr.map(function(item,index){
    return '<b>' + item + '</b>'
})
console.log(arr2)
```
`filter` — keep items matching a condition:
```javascript
var arr = [1,2,3]
var arr2 = arr.filter(function(item,index){
    if(item >= 2){
        return true
    }
})
console.log(arr2)
```

#### Object APIs
`for...in`:
```javascript
var obj = {
    x:100,
    y:200,
    z:300
}
var key
for(key in obj){
    if(obj.hasOwnProperty(key)){
        console.log(key,obj[key])
    }
}
```

#### Practice Problems
1. Format a date as `YYYY-MM-DD` (e.g., `2017-06-10`):
```javascript
function formatDate(dt){
	if(!dt){
		dt = new Date()
	}
	var year = dt.getFullYear()
	var month = dt.getMonth() + 1
	var date = dt.getDate()
	if(month < 10){
		// type coercion to string
		month = '0' + month
	}
	if(date < 10){
		// type coercion to string
		date = '0' + date
	}
	return year + '-' + month + '-' + date
}
var dt = new Date()
var formatted = formatDate(dt)
console.log(formatted)
```
2. Generate a fixed-length random string:
```javascript
var random = Math.random()
random = random + '0000000000' // append 10 zeros
random = random.slice(0,10)
console.log(random)
```
3. Write a generic `forEach` function that handles both arrays and objects:
```javascript
// For arrays:
var arr = ['a','b','c']
forEach(arr,function(item,index){
    console.log(index,item)
})
// For objects:
var obj = {
    'one':'a',
    'two':'b'
}
for(key in obj){
    console.log(key,obj[key])
}
// Combined version:
function forEach(obj,fn){
    var key
    if(obj instanceof Array){
        // Check if it is an array
        obj.forEach(function(item,index){
            fn(index,item)
        })
    }else{
        // Otherwise treat as object
        for(key in obj){
            fn(key,obj[key])
        }
    }
}
```

# [JavaScript] JS Web APIs (Part 1)
### JS Web APIs
ECMA-262 + W3C standards.

### DOM Operations
1. What basic data structure is the DOM? A tree.

2. Common DOM operations:
- Querying DOM nodes, reading/writing properties and attributes
- Getting parent and child nodes
- Adding and removing nodes

3. What is the difference between `property` and `attribute`?
- `property` modifies a property on the JS DOM object.
- `attribute` modifies the attribute directly on the HTML tag.

### What Is the DOM?
The browser parses HTML into a structured tree model that the browser understands and JavaScript can manipulate.

### DOM Node Operations
#### Querying Nodes
![](/images/js_basic5.png)
`property` (operates on the JS object):
![](/images/js_basic6.png)
`attribute` (operates on the HTML element):
![](/images/js_basic7.png)

#### DOM Structure Operations
Adding nodes:
![](/images/js_basic8.png)
Getting parent/child elements and removing nodes:
![](/images/js_basic9.png)

### BOM Operations
`navigator` and `screen`:
![](/images/js_basic10.png)
`location` and `history`:
![](/images/js_basic11.png)

1. How do you detect the browser type?
Using `navigator`.

2. How do you inspect parts of the URL?
Using `location`.
