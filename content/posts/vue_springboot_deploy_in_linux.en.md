---
title: "Deploying a Vue + Spring Boot Project to a Linux Server"
date: 2020-01-27T16:53:23+08:00
draft: false
categories: ["Tech"]
---

## Overview

In a decoupled frontend/backend project, you deploy the frontend and backend separately. Build the Vue frontend with `npm`, upload the generated `dist` folder to your server, and point an Nginx `alias` to it. Package the Spring Boot backend with Maven, run it in Tomcat, and proxy API traffic to it through Nginx.
<!--more-->
## Packaging
### Building the Frontend

The frontend uses `vue-admin-template`, the starter version of `vue-element-admin`.

After downloading it from GitHub and following the setup guide, I got it running in WebStorm.

By default, the template uses `mockjs` to fake backend responses. Since we are connecting to a real backend, we will turn off mocking and point it to our API.

### Pointing to the Backend URL

In `.env.development` at the project root, set `VUE_APP_BASE_API` to your local backend URL:
![](/images/vue_springboot1.png)
```
.env.development
VUE_APP_BASE_API = 'http://localhost:8080'
```
In `.env.production` at the project root, set `VUE_APP_BASE_API` to your cloud server's backend URL:
```
.env.production
# just a flag
ENV = 'production'
 
# base api
VUE_APP_BASE_API = 'http://<your-server>/springbootdemo'
```

Watch out for path mismatches here—this URL needs to match your Nginx routing path.

Run `npm run build:prod` (as defined in `package.json`) to generate the `dist` folder:
![](/images/vue_springboot2.png)
This produces the `dist` directory:
![](/images/vue_springboot3.png)

## Building the Backend
### Write the Controller
First, create a simple `Controller` with a couple of endpoints:
```java
package com.windypath.demo.controller;

import com.windypath.demo.response.ResponseData;
import com.windypath.demo.response.ResponseDataUtil;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RequestMapping("/")
@RestController
public class MainController {

    @RequestMapping("/hello")
    public ResponseData hello() {

        return ResponseDataUtil.buildSuccess("hello!");
    }
    @RequestMapping("/")
    public ResponseData root() {

        return ResponseDataUtil.buildSuccess("root!");
    }
}
```
The `ResponseData` class comes from [this CSDN post](https://blog.csdn.net/weixin_33863087/article/details/89540234).

### Handle CORS
Add a `config` package with a CORS configuration class based on [this blog post](https://www.cnblogs.com/tonggc1668/p/11215932.html).

### Package as a WAR File
By default, Spring Boot packages projects as a JAR, so we need to configure `pom.xml` for WAR packaging.

Here is my `pom.xml` for reference:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>2.1.9.RELEASE</version>
        <relativePath/> <!-- lookup parent from repository -->
    </parent>
    <packaging>war</packaging>
    <groupId>com.windypath</groupId>
    <artifactId>demo</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <name>demo</name>
    <description>Demo project for Spring Boot</description>

    <properties>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <project.reporting.outputEncoding>UTF-8</project.reporting.outputEncoding>
        <java.version>1.8</java.version>
    </properties>

    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>

        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
        <!-- Exclude embedded Tomcat -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-tomcat</artifactId>
            <scope>provided</scope>
        </dependency>

        <!-- https://mvnrepository.com/artifact/org.projectlombok/lombok -->
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <version>1.18.10</version>
            <scope>provided</scope>
        </dependency>
        <!-- https://mvnrepository.com/artifact/org.apache.tomcat.embed/tomcat-embed-websocket -->
        <!-- WebSocket dependency -->
        <dependency>
            <groupId>org.apache.tomcat.embed</groupId>
            <artifactId>tomcat-embed-websocket</artifactId>
            <version>8.5.23</version>
        </dependency>
        <!-- Servlet API dependency -->
        <dependency>
            <groupId>javax.servlet</groupId>
            <artifactId>javax.servlet-api</artifactId>
            <version>3.1.0</version>
            <scope>provided</scope>
        </dependency>
    </dependencies>

    <build>
        <!-- Output WAR filename -->
        <finalName>springbootdemo</finalName>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>

            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-war-plugin</artifactId>
                <version>2.6</version>
                <configuration>
                    <failOnMissingWebXml>false</failOnMissingWebXml>
                </configuration>
            </plugin>

            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.1</version>
                <configuration>
                    <source>1.8</source><!-- Match the Java version installed on the server -->
                    <target>1.8</target>
                </configuration>
            </plugin>
        </plugins>
    </build>

</project>
```

Key points in `pom.xml`: set `<packaging>war</packaging>`, mark `spring-boot-starter-tomcat` as `provided`, add the `javax.servlet-api` dependency, and include `maven-war-plugin` and `maven-compiler-plugin` under `<build>`.

You also need to update the main application class:
```java
package com.windypath.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;

@SpringBootApplication
public class Application extends SpringBootServletInitializer {

    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
    @Override
    protected SpringApplicationBuilder configure(SpringApplicationBuilder application){
        return application.sources(Application.class);
    }
}
```

Extending `SpringBootServletInitializer` is required for external Tomcat deployment.

Finally, run Maven `package` and grab the `.war` file from the `target` directory.

## Linux Server Setup
Tomcat requires Java, so install JDK first.

### Configure Tomcat
Download and extract Tomcat (the binary tarball works right out of the box).

Edit `conf/server.xml`. Since this backend only handles API requests, you don't need to touch `<Engine>`—just set the listening port:
```xml
    <Connector port="10081" protocol="org.apache.coyote.http11.Http11NioProtocol"
			   connectionTimeout="60000" maxConnections="10000"
               maxThreads="2000" acceptCount="2000" maxPostSize="20971520" redirectPort="8443" executor="tomcatThreadPool" URIEncoding="UTF-8" />
```

### Deploy the Backend
Copy the `.war` file into Tomcat's `webapps` folder, then go to `bin/` and start Tomcat:

```shell
./startup.sh
```

If `./shutdown.sh` throws an error when stopping Tomcat, you can find the process with `ps -ef | grep tomcat` and stop it with `kill -9 <pid>`.

### Configure Nginx
I also recommend installing Nginx from source (if it complains about missing dependencies during configure/make, just install those packages).

Installation guide:
[https://segmentfault.com/a/1190000007116797#articleHeader8](https://segmentfault.com/a/1190000007116797#articleHeader8)

Create a folder on the server for the frontend, upload the `dist` folder there, and rename it (e.g., `springbootdemo_fe`).

Here is the Nginx config:
```conf
#user  nobody;
worker_processes  1;

#error_log  logs/error.log;
#error_log  logs/error.log  notice;
#error_log  logs/error.log  info;

#pid        logs/nginx.pid;


events {
    worker_connections  1024;
}


http {
    include       mime.types;
    default_type  application/octet-stream;

    sendfile        on;

	upstream springbootdemo {
        server <your-server-ip>:10081;
    }
	
    server {
        listen       20081;                          # public port
        server_name  springbootdemo_20081;

        client_max_body_size 20m;
        client_body_buffer_size 128k;

        # Frontend static files
        location /springbootdemo_fe {
	        alias /usr/local/webserver/apps/springbootdemo_fe;
        }

        # Backend API proxy
        location /springbootdemo {
            proxy_pass http://springbootdemo;
	    proxy_redirect off;
	    proxy_set_header Host $host;
	    proxy_set_header X-Real-IP $remote_addr;
	    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
	    proxy_set_header Cookie $http_cookie;
	    proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
	    proxy_read_timeout 3600s;
	}
}

}
```

Since Tomcat listens on `10081`, we point `upstream` to `10081`. Users visit port `20081`.

`alias` must point to the full path of your frontend folder, and `proxy_pass` forwards backend requests to Tomcat.

From Nginx's `sbin/` directory:
- Start: `./nginx`
- Stop: `./nginx -s stop`

## Startup Order
Start Tomcat first, then start Nginx.

## Result
![](/images/vue_springboot4.png)
