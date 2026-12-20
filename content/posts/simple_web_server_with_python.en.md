---
title: "Building a Simple Web Server in Python"
date: 2021-11-07T21:02:00+08:00
draft: false
tags: ["Python"]
categories: ["Tech"]
---

> From *Computer Networking: A Top-Down Approach* (6th Edition), Chapter 2 (Application Layer), Socket Programming Assignment 1, page 120.
<!--more-->
## Basic Assignment

**Task**: Build a simple web server in Python that handles one HTTP request at a time. Your server should: (1) create a connection socket when a client (browser) connects; (2) receive the HTTP request from that connection; (3) parse the request to find the specific file being requested; (4) read that file from the server's file system; (5) build an HTTP response with header lines followed by the file content; and (6) send the response back to the browser over the TCP connection. If the requested file does not exist on the server, return a `"404 Not Found"` error response.

I referenced [moranzcw](https://github.com/moranzcw)'s GitHub repo [Computer-Networking-A-Top-Down-Approach-NOTES](https://github.com/moranzcw/Computer-Networking-A-Top-Down-Approach-NOTES) while working through this lab.

Here is the code:

```python
# import socket module
from socket import *

serverSocket = socket(AF_INET, SOCK_STREAM)
# Prepare a sever socket
# Fill in start
# Define host and port, then bind the socket
host = ''
port = 6789
serverSocket.bind((host, port))
serverSocket.listen(1)
# Fill in end
while True:
    # Establish the connection
    print('Ready to serve...')
    connectionSocket, addr = serverSocket.accept()
    # Fill in start  #Fill in end
    try:
        message = connectionSocket.recv(1024)  # Fill in start  #Fill in end
        filename = message.split()[1]
        f = open(filename[1:])
        outputdata = f.read()  # Fill in start  #Fill in end
        # Send one HTTP header line into socket
        # Fill in start
        header = ' HTTP/1.1 200 OK\nConnection: close\nContent-Type: text/html\nContent-Length: %d\n\n' % (
            len(outputdata))
        connectionSocket.send(header.encode())

        # Fill in end

        # Send the content of the requested file to the client
        for i in range(0, len(outputdata)):
            connectionSocket.send(outputdata[i].encode())
        connectionSocket.close()
    except IOError:
        # Send response message for file not found
        # Fill in start
        header = ' HTTP/1.1 404 Found'
        connectionSocket.send(header.encode())
        connectionSocket.close()
        # Fill in end

        # Close client socket
        # Fill in start
        # Fill in end
serverSocket.close()

```

In the same folder as the Python script, create an HTML file named `helloWorld.html`:
```html
<head>Hello world!</head>
<body>abcdefg</body>
```

Start the server in Python:

![](/images/server1.png)

Then open your browser and visit `http://localhost:6789/helloWorld.html`:
![](/images/server2.png)

The browser receives the HTTP response and displays the page properly.

If you request any file other than `helloWorld.html`, it returns a 404 error:
![](/images/server3.png)

## Optional Exercises
### Optional Exercise 1

> Thanks to the GitHub author above for the exercise prompt.

**Task**: Right now, the web server only handles one HTTP request at a time. Turn it into a multithreaded server that can handle multiple requests at once. The main thread listens on a fixed port for client requests. When a TCP connection arrives, accept it and handle that client's request in a separate thread so each request/response pair runs on its own TCP connection.

This is straightforward—just wrap the socket-handling logic in a thread.

Here is the code:
```python
# import socket module
import threading
from socket import *


def sonTcpConnect(connectionSocket):
    # Fill in start  #Fill in end
    try:
        print("thread:  " + threading.currentThread().name + " is working...")
        message = connectionSocket.recv(1024)  # Fill in start  #Fill in end
        print("msg", message)
        filename = message.split()[1]
        f = open(filename[1:])
        outputdata = f.read()  # Fill in start  #Fill in end
        # Send one HTTP header line into socket
        # Fill in start
        header = ' HTTP/1.1 200 OK\nConnection: close\nContent-Type: text/html\nContent-Length: %d\n\n' % (
            len(outputdata))
        connectionSocket.send(header.encode())

        # Fill in end

        # Send the content of the requested file to the client
        for i in range(0, len(outputdata)):
            connectionSocket.send(outputdata[i].encode())
        connectionSocket.close()
    except IOError:
        # Send response message for file not found
        # Fill in start
        header = ' HTTP/1.1 404 Found'
        connectionSocket.send(header.encode())
        connectionSocket.close()
        # Fill in end

        # Close client socket
        # Fill in start
        # Fill in end


serverSocket = socket(AF_INET, SOCK_STREAM)
# Prepare a sever socket
# Fill in start
# Define host and port, then bind the socket
host = ''
port = 6789
serverSocket.bind((host, port))
serverSocket.listen(100)
# Fill in end
while True:
    # Establish the connection
    print('Ready to serve...')
    connectionSocket, addr = serverSocket.accept()
    t = threading.Thread(target=sonTcpConnect, args=(connectionSocket,))
    t.start()
serverSocket.close()
```

One important detail on line 53: `args=(connectionSocket,)` must have that trailing comma inside the parentheses, because `args` expects a tuple, and a single-element tuple in Python requires a trailing comma. (Source: [CSDN](https://blog.csdn.net/chpllp/article/details/54381141))

After sending several requests from the browser, the console output looks like this:
![](/images/serverMultiThread1.png)

> Honestly, there might still be a few bugs here—`// TODO` remember to fix them.

### Optional Exercise 2

**Task**:
Instead of using a browser, write your own HTTP client to test your server. Your client should open a TCP connection to the server, send an HTTP `GET` request, and display the server's response.
Pass the server IP/hostname, port, and file path as command-line arguments:

> client.py server_host server_port filename

In other words, just send a raw HTTP request to the server using Python.

```python
from socket import *
import sys
clientSocket = socket(AF_INET, SOCK_STREAM)
host = str(sys.argv[1])
port = int(sys.argv[2])

clientSocket.connect((host, port))
msg = 'GET ' + str(sys.argv[3])
clientSocket.send(msg.encode())
result = b""
while True:
    recv_data = clientSocket.recv(1024)
    if recv_data:
        result += recv_data
        if result.rfind(b"0\r\n") != -1:
            break
    else:
        break

print('Received', repr(result))
```

Note that without the `while True` receive loop, you might only receive the HTTP response header and miss the body.

Output:
![](/images/client.png)
