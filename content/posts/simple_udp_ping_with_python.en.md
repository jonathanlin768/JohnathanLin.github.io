---
title: "Implementing a Simple UDP Ping Program in Python"
date: 2021-11-13T15:31:00+08:00
draft: false
tags: ["Python", "Network Programming", "UDP"]
categories: ["Tech"]
---

## Socket Programming Assignment 2: UDP Pinger
In this lab, you will learn the basics of UDP socket programming in Python. You will learn how to send and receive datagrams over UDP sockets and how to set socket timeouts. You will also get familiar with how Ping works and how it calculates network stats like packet loss rate.

First, study the simple Python ping server below, then build the matching client. These programs work much like the standard `ping` tool in modern operating systems, except we use simpler UDP packets instead of ICMP. A ping client sends a packet to a remote machine, and the remote machine echoes it back so the client can measure the round-trip time (RTT).

Here is the full code for the ping server. Your task is to write the ping client.
<!--more-->
### Server Code
The code below is a complete ping server. Start it before running your client. *You do not need to modify this code.*
To simulate packet loss, this server intentionally drops about 30% of incoming client packets. Read it carefully—it will help you write the client.

```python
# UDPPingerServer.py 
# We will need the following module to generate randomized lost packets import random 
from socket import * 
import random

# Create a UDP socket  
# Notice the use of SOCK_DGRAM for UDP packets 
serverSocket = socket(AF_INET, SOCK_DGRAM) 
# Assign IP address and port number to socket 
serverSocket.bind(('', 12000)) 

while True:     
	# Generate random number in the range of 0 to 10 
	rand = random.randint(0, 10)     
	# Receive the client packet along with the address it is coming from  
	message, address = serverSocket.recvfrom(1024) 
	# Capitalize the message from the client     
	message = message.upper() 
	# If rand is less is than 4, we consider the packet lost and do not respond     
	if rand < 4:         
		continue     
	# Otherwise, the server responds         
	serverSocket.sendto(message, address)
```
The server runs an infinite loop listening for incoming UDP packets. Whenever a packet arrives, it picks a random integer from 0 to 10. If the number is 4 or higher, it converts the message to uppercase and sends it back to the client.

### Packet Loss

UDP provides unreliable delivery. Packets can be dropped in real networks due to router queue overflow, hardware errors, or other issues. Since local networks rarely drop packets, the server code simulates packet loss artificially using a random number.

### Client Code
Here is what your client needs to do:

Send 10 pings to the server. Because UDP is unreliable, packets may get lost on the way, so the client cannot wait forever for a reply. Wait at most 1 second for a response. If no reply arrives within 1 second, assume the packet was lost. Check the Python docs to see how to set a timeout on a datagram socket.

Specifically, your client should:

1. Send the ping message using UDP (unlike TCP, you do not need to establish a connection first because UDP is connectionless).
2. Print the response message from the server.
3. If a reply arrives, calculate and print the round-trip time (RTT) in seconds.
4. Otherwise, print `"Request timed out"`.

During development, run `UDPPingerServer.py` on your own machine and test the client against `localhost` (`127.0.0.1`). Once working, the server and client should be able to talk across two different machines on a network.

### Message Format
The ping message format is simple—one line of ASCII text:

> Ping sequence_number time

`sequence_number` goes from 1 to 10, and `time` is the timestamp when the client sent the message.

### What to Turn In
Submit the complete client code along with a screenshot showing that your ping program works as required.

### Optional Exercises
1. Right now, the client prints the RTT for each packet individually. Update it to work like standard `ping`: show the minimum, maximum, and average RTT, plus the packet loss rate (as a percentage).
2. Another common use of UDP Ping is **UDP Heartbeat**, which checks whether an application is still running and reports one-way packet loss. The client sends a sequence number and timestamp in each UDP packet to a server listening for heartbeats. The server calculates the time difference and reports lost packets. If no heartbeat arrives for a set period, the server assumes the client app has stopped. Implement both the client and server for UDP Heartbeat by modifying `UDPPingerServer.py` and your UDP ping client.

Client source code:
```python
import time
from socket import *

host = '127.0.0.1'
port = 12000
clientSocket = socket(AF_INET, SOCK_DGRAM)
clientSocket.connect((host, port))
clientSocket.settimeout(1)

num = 10
sended = 0
received = 0
lost = 0
maxRTT = 0.0
minRTT = 0.0
sum = 0.0
for i in range(num):
    sendTime = time.time()
    sendMsg = ('Ping %d %s' % (i + 1, sendTime)).encode()
    try:
        clientSocket.sendto(sendMsg, (host, port))
        sended = sended + 1
        recvMsg, addr = clientSocket.recvfrom(1024)
        received = received + 1
        rtt = time.time() - sendTime
        print('Sequence %d: Reply from %s    RTT = %.3fs' % (i + 1, host, rtt))
        sum += rtt
        if i == 0:
            maxRTT = rtt
            minRTT = rtt
        else:
            if rtt < minRTT:
                minRTT = rtt
            if rtt > maxRTT:
                maxRTT = rtt
    except Exception as e:
        lost = lost + 1
        print('Sequence %d: Request timed out' % (i + 1))
clientSocket.close()
print('host: %s ping statistic:' % host)
print('\t package: sended = %d, received = %d, lost = %d (%d%% lost rate)' %(sended, received, lost, int(1.0 * lost / sended * 100)))
if received > 0:
    print('rtt statistic: ')
    print('\t min = %.3fs, max = %.3fs, avg = %.3fs' % (minRTT, maxRTT, 1.0 * sum / received))
```

In this code, I modeled the output after the Windows `ping` command, and it works nicely.

![](/images/UdpResult.png)

## Thoughts on Optional Exercise 2

For UDP Heartbeat, the server needs to extract the client's send timestamp from each message and subtract it from the server's current time to check latency and detect timeouts.

The client should send a short heartbeat packet every `X` seconds, and the server should keep a list of client states and update each client's last-seen timestamp.

The server also needs a periodic tick every `Y` seconds to scan that list. If the gap between the current time and a client's last-seen timestamp exceeds a threshold, mark that client as offline.

# What I Learned

1. Both TCP and UDP use `AF_INET`, but TCP uses `SOCK_STREAM` while UDP uses `SOCK_DGRAM`.
2. When using `sendto()`, you do not need to call `connect()` first; `send()` requires `connect()`.
3. `recvfrom()` returns both the message and the sender's address, while `recv()` only returns the message.
4. `settimeout(1)` sets a 1-second timeout, and hitting the timeout raises an exception—so you need a `try/except` block to catch it and keep the loop running.
