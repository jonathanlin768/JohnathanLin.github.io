---
title: "[Spring] Spring Framework Study Notes"
date: 2018-04-14T15:17:52+08:00
draft: false
categories: ["Tech"]
---

# [Spring] Spring Study Notes (Part 1)
## Core Concepts
1. Spring is an open-source, lightweight Java framework.
2. Two core ideas:
   - **AOP (Aspect-Oriented Programming)**: Extend behavior without modifying existing source code.
   - **IoC (Inversion of Control)**: Hand object creation over to Spring configuration instead of instantiating objects manually.
3. One-stop framework across three layers:
   - Web layer: Spring MVC
   - Service layer: IoC
   - DAO layer: `JdbcTemplate`
4. Spring versions:
Latest release: [https://projects.spring.io/spring-framework/#quick-start](https://projects.spring.io/spring-framework/#quick-start)
The official site recommends installing via Maven or Gradle.
<!--more-->
## Spring IoC
1. Let Spring manage object creation.
2. Two ways to configure IoC:
   - XML configuration
   - Annotations

## How IoC Works Under the Hood
1. Technologies behind IoC:
   1. XML configuration files
   2. Dom4j for parsing XML
   3. Factory design pattern
   4. Java Reflection

![](/images/spring_knowledge1.png)

## Simple IoC Example

1. Add Spring dependencies (via Maven or Gradle).
2. Write a target class (e.g., a simple `User` class).
3. Create the Spring XML config file:
   1. Create an XML file under `src` (officially named `applicationContext.xml`).
   2. Add the XML schema header from [Spring XSD Configuration](https://docs.spring.io/spring/docs/4.2.x/spring-framework-reference/html/xsd-configuration.html):
      ![](/images/spring_knowledge2.png)
   3. Register a bean:
      ```xml
      <bean id="beanName" class="com.example.MyClass"></bean>
      ```
   4. Write a JUnit test:
      ```java
      import org.junit.Test;
      import org.springframework.context.ApplicationContext;
      import org.springframework.context.support.ClassPathXmlApplicationContext;

      public class testIOC {
          @Test
          public void testMain() {
              ApplicationContext context = new ClassPathXmlApplicationContext("a.xml");
              Main m = (Main) context.getBean("m");
              System.out.println(m);
              m.add();
          }
      }
      ```
Note: Maven's default JUnit 3.8.2 does not support `@Test` annotations, so upgrade it to JUnit 4.0+ manually.
![](/images/spring_knowledge3.png)
Test output above.

## Three Ways to Instantiate Beans in XML

1. **No-arg constructor (most common)**:
   Throws an exception if the class does not have a no-arg constructor.
2. **Static factory method**:
   Call a static method on a class that returns an instance:
   ```xml
   <bean id="bean2" class="com.example.Bean2Factory" factory-method="getBean2"></bean>
   ```
3. **Instance factory method**:
   First create the factory bean, then call a non-static method on it:
   ```xml
   <bean id="bean3factory" class="com.example.Bean3Factory"></bean>
   <bean id="bean3" factory-bean="bean3factory" factory-method="getBean3"></bean>
   ```

## Common `<bean>` Attributes
1. `id`: Unique bean name (no special characters). Used to fetch the bean from the container.
2. `class`: Fully qualified class name.
3. `name`: Same purpose as `id`, except it allows special characters (legacy feature).
4. `scope`:
   - `singleton` (default): Only one shared instance.
   - `prototype`: Creates a new instance every time.
   - Less common web scopes: `request`, `session`, `globalSession`.

## Property Injection
Setting field values on a bean when Spring creates it.
![](/images/spring_knowledge5.png)

1. **Constructor injection** (`<constructor-arg>` for `User(String username)`):
   ```xml
   <bean id="demo1" class="com.example.User">
       <constructor-arg name="username" value="Alice"></constructor-arg>
   </bean>
   ```
2. **Setter injection** (`<property>` with a no-arg constructor and setter method):
   ```xml
   <bean id="demo2" class="com.example.Book">
       <property name="bookname" value="Spring in Action"></property>
   </bean>
   ```
   Injecting another bean (e.g., injecting `UserDao` into `UserService`):
   1. Declare a `UserDao` field in `UserService`.
   2. Add a `setUserDao()` setter.
   3. Wire them using `ref` instead of `value`:
      ```xml
      <bean id="userDao" class="com.example.UserDao"></bean>
      <bean id="userService" class="com.example.UserService">
          <!-- Use ref (matching the target bean's id) instead of value -->
          <property name="userDao" ref="userDao"></property>
      </bean>
      ```

P-namespace shorthand injection:
![](/images/spring_knowledge6.png)

### Injecting Complex Types
Arrays, Lists, Maps, and Properties:
```xml
<bean id="person" class="com.example.Person">
    <!-- Array / List -->
    <property name="arrs">
        <list>
            <value>aaa</value>
            <value>ada</value>
            <value>aba</value>
        </list>
    </property>
    <!-- Map -->
    <property name="map">
        <map>
            <entry key="aa" value="lucy"></entry>
            <entry key="bb" value="ldcy"></entry>
            <entry key="cc" value="luacy"></entry>
        </map>
    </property>
    <!-- Properties -->
    <property name="properties">
        <props>
            <prop key="driverclass">com.mysql.jdbc.Driver</prop>
            <prop key="username">user</prop>
        </props>
    </property>
</bean>
```

### IoC vs. DI
- **IoC (Inversion of Control)**: Letting Spring create and manage objects.
- **DI (Dependency Injection)**: Setting property values and dependencies on those objects.
- DI depends on IoC—it cannot exist on its own without IoC managing the objects first.

### How Spring Integrates With Web Apps
1. Loading the Spring XML config and creating beans on every single request is way too slow.
2. Solution: load the config and create beans **once when the server starts**.
3. How it works (built into Spring):
   - When the web server starts, it creates a `ServletContext` for the app.
   - A listener detects `ServletContext` startup, loads the Spring config, creates the container, and stores it in `ServletContext` via `setAttribute()`.
   - Later, requests fetch beans from `ServletContext` via `getAttribute()`.

# [Spring] Spring Study Notes (Part 2)
## Bean Management With Annotations
### What Are Annotations?
- Special markers in Java code (`@AnnotationName(key=value)`).
- Can be placed on classes, methods, or fields.

### Setup
1. Add core Spring JARs plus Spring AOP JARs.
2. Create your classes and methods.
3. Add the `context` XML namespace to your Spring config:
   ![](/images/spring_knowledge7.png)

### Enabling Component Scanning
Scan packages for class, method, and field annotations:
```xml
<context:component-scan base-package="com.example"></context:component-scan>
```
Or only scan field/method annotations on already-declared beans:
```xml
<context:annotation-config></context:annotation-config>
```

### Creating Beans With Annotations
1. Put an annotation on the class:
```java
@Component(value="user") // equivalent to <bean id="user" class="..." />
public class User {
    // ...
}
```
2. Four equivalent stereotype annotations (differing mainly by layer convention):
- `@Component`
- `@Controller`
- `@Service`
- `@Repository`
![](/images/spring_knowledge8.png)

3. Set bean scope:
```java
@Scope(value="prototype") // or "singleton"
```

### Injecting Fields With Annotations
```java
@Service(value="userService")
public class UserService {
    // Inject UserDao directly—no setter needed
    @Autowired
    private UserDao userDao;

    public void add() {
        userDao.add();
    }
}
```
Two common injection annotations:
- `@Autowired`: Auto-wires by type.
- `@Resource(name="...")`: Injects a specific bean by name.

You can also mix XML and annotations: declare beans in XML and inject fields with annotations.

### AOP Concepts
Reference: [AOP (Baidu Baike)](https://baike.baidu.com/item/AOP/1332219?fr=aladdin)

1. AOP (Aspect-Oriented Programming) adds cross-cutting behavior without changing the original source code.
2. Instead of duplicating boilerplate across classes via inheritance, AOP extracts shared concerns—like logging, transactions, security checks, and caching—horizontally.

### How AOP Works
Diagram:
![](/images/spring_knowledge9.png)
Horizontal extraction:
![](/images/spring_knowledge10.png)
Without interfaces (CGLIB subclassing):
![](/images/spring_knowledge11.png)
Implemented using dynamic proxies.

### AOP Terminology
- **Joinpoint**: A point in program execution that can be intercepted. In Spring AOP, joinpoints are always method executions.
- **Pointcut**: A rule defining *which* joinpoints get intercepted (e.g., only `add` and `update` methods).
- **Advice**: The extra logic run at a joinpoint (e.g., logging). Types:
  - Before: runs before the method
  - After-returning: runs after the method returns normally
  - After-throwing: runs if the method throws an exception
  - After (finally): runs after the method finishes regardless of outcome
  - Around: wraps the method, running both before and after
- **Introduction**: Dynamically adds new methods or fields to a class at runtime (rarely used).
- **Target**: The original object being proxied/enhanced.
- **Weaving**: Applying advice to a target to create a proxy (Spring uses runtime dynamic proxies; AspectJ also supports compile-time and load-time weaving).
- **Proxy**: The resulting wrapper object after weaving.
- **Aspect**: A combination of pointcuts and advice.

### Using AspectJ in Spring AOP
Spring uses AspectJ support (added in Spring 2.0+) in two ways:
1. XML-based AspectJ configuration
2. Annotation-based AspectJ configuration

### AOP Setup
1. Import Spring AOP and AspectJ JARs.
2. Add the `aop` schema to your Spring XML config:
![](/images/spring_knowledge12.png)
Source: [Spring XSD Configuration](https://docs.spring.io/spring/docs/4.2.x/spring-framework-reference/html/xsd-configuration.html)

### Pointcut Expressions
Syntax: `execution(<modifiers>? <return-type> <method-name>(<params>) <throws>?)`
1. `execution(* cn.itcast.aop.Book.add(..))` — specific method
2. `execution(* cn.itcast.aop.Book.*(..))` — all methods in `Book`
3. `execution(* *.*(..))` — all methods in all classes
4. `execution(* save*(..))` — all methods starting with `save`

### XML AspectJ Configuration
```xml
<!-- Define beans -->
<bean id="book" class="com.example.Book"></bean>
<bean id="myBook" class="com.example.MyBook"></bean>

<!-- Configure AOP -->
<aop:config>
    <!-- Define pointcut -->
    <aop:pointcut expression="execution(* cn.itcast.aop.Book.*(..))" id="pointcut1" />
    <!-- Define aspect -->
    <aop:aspect ref="myBook">
        <!-- Before advice -->
        <aop:before method="before1" pointcut-ref="pointcut1" />
        <!-- After-returning advice -->
        <aop:after-returning method="after1" pointcut-ref="pointcut1" />
        <!-- Around advice -->
        <aop:around method="around1" pointcut-ref="pointcut1" />
    </aop:aspect>
</aop:config>
```
Around advice in Java:
```java
// In MyBook
public void around1(ProceedingJoinPoint proceedingJoinPoint) throws Throwable {
    // Before target method
    System.out.println("Before method");
    // Execute target method
    proceedingJoinPoint.proceed();
    // After target method
    System.out.println("After method");
}
```

### Quick Intro to Log4j
1. Log4j prints detailed runtime logs for debugging.
2. Setup:
   1. Add the Log4j JAR.
   2. Place `log4j.properties` under `src/`.
3. Log levels:
   - `info`: basic runtime info
   - `debug`: detailed diagnostic info

### Web App Integration Demo
1. Problem: reloading the Spring XML file on every Action request (Action -> Service -> DAO) is wasteful.
2. Solution: load the Spring config once at server startup using a `ServletContext` listener.
3. Spring already provides this listener in `spring-web`—just register it in `web.xml`:
   ```xml
   <!-- web.xml -->
   <listener>
       <listener-class>
           org.springframework.web.context.ContextLoaderListener
       </listener-class>
   </listener>
   ```
   And specify the Spring config path:
   ![](/images/spring_knowledge13.png)
