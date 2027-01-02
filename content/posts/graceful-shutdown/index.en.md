---
title: "What should a server told to shut down clean up first?"
date: 2026-12-31T18:48:51+09:00
summary: "First it keeps accepting for a few more seconds, until the side sending requests has taken this server off its list. Then it blocks new connections, finishes the requests it has, stops background work, and closes files and connections. Leave out those first few seconds and you lose requests even if you do everything else right."
photo:
  file: photo.jpg
  alt: "On a dark street a shop has its shutter down, and yellow light spills out from an open door beside it"
  caption: "Next to a shop with its shutter down, the light is still on inside an open door, May 2022. A server, too, blocks new connections, finishes the work left inside and then shuts down"
  by: "Mathias Reding"
  source: "https://www.pexels.com/photo/a-closed-storefront-of-a-cafe-12040643/"
  license: "Pexels License"
  license_url: "https://www.pexels.com/license/"
  focus: "40% 55%"
sections:
  - Two signals
  - Blocking connections
  - The side that learns late
  - Accept 5 more seconds
  - The 30-second limit
  - The order of closing
  - Long connections
  - New server first
answers:
  - The time for cleanup is however long the sender of the signal waits before SIGKILL.
  - The listening socket and the connection sockets are separate, so new connections alone can be blocked.
  - Shutting the server down and removing it as a destination do not wait for each other.
  - To decide how long to wait, let it wait generously and measure.
  - It is 30 seconds with everything added up, including the time spent waiting, and past that comes SIGKILL.
  - When the file was closed first, the thread's text was written into a different file.
  - When two processes point to the same socket, the socket remains even if one closes it.
  - Even so, servers sometimes go down without a signal, so save data ahead of time.
marks:
  - To close something, whoever uses it has to have stopped first.
  - The cleanup code has to start when SIGTERM arrives and finish before SIGKILL comes.
  - You can hardly expect the number of requests in progress to reach 0 while you keep accepting new connections.
  - The server finishes cleaning up in about 0.5 seconds, but the sending side's rules sometimes change only after 1 second has passed.
  - Only a server that keeps its listening socket open can count the connections that arrive late.
  - What saved the requests on new connections was the time during which the old server went on accepting.
  - Telling something to stop and confirming that it has stopped are two different things.
  - The new process points to the same socket, so the socket is not closed, and the connections waiting in line remain as well.
  - Data is protected by saving it, and graceful shutdown removes needless failures from the deployments you do every day.
terms:
  signal: a notice, consisting of a single number, that the kernel delivers to a process
  listening socket: a socket where the kernel takes in new connections to one port and lines them up
  pod: a group of containers that Kubernetes starts together and shuts down together. In this post, one server
  service: a single address that stands for several pods. In reality it is a set of rules written in the kernel of every node
  grace period: the time allowed from when a pod starts being deleted until it is ended by force
  file descriptor: the number of the slot that holds an open file or socket, in a table the kernel keeps for each process
---

A server told to shut down has to keep accepting requests as usual for a few more seconds. Then it blocks new connections, finishes the requests it has, stops background work, and last of all closes files and database connections.

![1. Accept for a few more seconds, until the sending side has removed this server. 2. Block new connections by closing the listening socket. 3. Finish the requests already received. 4. Stop background work and confirm that it has stopped. 5. Close files and database connections.](order.svg "The order in which a server told to shut down cleans up")

This order comes from a single reason. To close something, whoever uses it has to have stopped first. Files and database connections are used by the threads that handle requests and by the threads running in the background. The socket that takes in new connections is used by the side sending requests. So this socket, too, should be closed only after the sending side has stopped sending to this server.

The easy one to leave out is number 1. I counted failed requests while replacing four servers with a new version in a small Kubernetes setup. Servers that started from number 2 as soon as the signal came lost 60 to 90 requests each time the four were replaced. Servers that accepted for 5 more seconds before starting number 2 lost none at all.[^env]

## SIGTERM leaves room for cleanup code, SIGKILL does not

In Linux, a running program is called a process. To shut a process down, you send it a signal. A **signal** is a notice, consisting of a single number, that the kernel delivers to a process. Mainly two of them are used for shutting down.[^signal]

- **SIGTERM (number 15):** if the program has registered a function for this number, the kernel runs that function. If no function is registered, the kernel ends the process. Process 1 in a container is an exception, covered later.
- **SIGKILL (number 9):** no function can be registered for it, and it cannot be blocked or ignored. The kernel ends the program without running any more of its code.

![SIGTERM runs the function registered by the program, and the program cleans up and ends by itself. With SIGKILL the kernel ends it at once, so there is no chance to clean up.](signals.svg "A program that has not registered a function for SIGTERM ends at once on SIGTERM as well")

SIGTERM does not buy any time by itself. The time for cleanup is however long whoever sent SIGTERM waits before sending SIGKILL. Kubernetes waits 30 seconds by default. The cleanup code has to start when SIGTERM arrives and finish before SIGKILL comes.

You must not do all the cleanup inside the registered function. This function can break in and run even at a moment when the program is holding a lock. If the function waits for the same lock, the program freezes, because the code holding the lock can go on only after the function has finished. So the function only leaves a mark that the signal has come, and the cleanup is done by ordinary code that was waiting for that mark.[^safe]

Even if a process ends without cleaning up, the kernel closes its files and sockets. But the kernel does not know that an order received over that socket was in the middle of being processed. Whoever placed the order sees only that the connection was cut and cannot tell whether the order went through.

Which way it ended is left in the exit code. Shells and Kubernetes record a process ended by a signal as 128 plus the signal number. So 143 is SIGTERM and 137 is SIGKILL. If you see 137 at every deployment, first check whether cleanup failed to finish in time.[^oom]

## Requests finish only when new connections are blocked

Why not finish the requests you have first and block new connections afterward? Say one server is always handling ten requests, and each takes 0.3 seconds. During the 0.3 seconds it takes for those ten to finish, about ten new requests come in. You can hardly expect the number of requests in progress to reach 0 while you keep accepting new connections.

You can leave the requests you have alone and block only new connections because there are two kinds of socket.

- **Listening socket:** the kernel takes in new connections to the server's port here and lines them up. A server has one.
- **Connection socket:** when the server calls `accept`, the kernel takes one connection out of the line and makes it into a new socket. There is one for each connection received.

Closing the listening socket leaves the connection sockets in place. What happens splits three ways depending on how far a request had come at that moment.

![When the listening socket is closed, requests being processed are answered to the end. Connections waiting in line are cut off. The next requests on connections already made keep coming in.](sockets.svg "Where requests were at the moment the listening socket closes")

1. **Requests being processed:** requests the server has already read. The connection socket is still there, so they can be processed to the end and answered.
2. **Connections waiting in line:** the kernel has made the connection, but the server has not taken it out yet. To the client, the side sending the request, the connection looks established, so it may have sent its request already. When the listening socket is closed, this connection is cut off. When I had five clients send requests and the server close its listening socket without taking any out, all five got the error `connection reset`.[^queue]
3. **The next requests on connections already made:** in HTTP/1.1, a connection is kept after the answer and used again for the next request. This is a connection socket too, so requests keep coming in even when the listening socket is closed. So the server puts one line, `Connection: close`, in its last answer to say that this connection should not be used any more.[^close]

The HTTP server in the Go language has a `Shutdown` function that does this. It closes the listening socket, closes idle connections, puts `Connection: close` in the answers to requests in progress, and waits for everything to finish.[^go]

But even `Shutdown` cannot prevent number 2. Even if you empty the line before closing, another connection can come between emptying the line and closing. To get rid of this gap, there must be no connections on the way when the listening socket closes. That means the sending side has to stop first.

## New connections come even to a server that is shutting down

Let us see by actually deploying whether the sending side stops by itself. Kubernetes is a program that starts and shuts down containers on many computers. Three words are needed here.

- **Node:** one computer on which containers run.
- **Pod:** a group of containers that are started together and shut down together. In this post, one pod is one server.
- **Service:** a single address that stands for several pods. No separate computer holds this address. Instead, rules are written in the kernel of every node. When someone sends a new connection to this address, the kernel of the sender's node looks at the rules and changes the destination to the address of one pod. Which pod it went to is noted in a table for each connection, and the rest of that connection's data is sent according to the table, without looking at the rules again.[^nat]

I started four servers, and 40 clients inside the same Kubernetes sent requests to the service's address. Each request makes a new connection, and the server spends 0.3 seconds on each. A client sends its next request as soon as the answer comes, or 0.05 seconds later if it fails. Requests that could not even connect were counted as failed too. Meanwhile all four servers were replaced, shutting down one old server each time a new one was ready. This was repeated three times with each of three kinds of server.

- **No handling:** no code for SIGTERM. The server ends as soon as the signal comes, which is the default behavior of a server written in Go.
- **Clean up at once:** it calls `Shutdown` as soon as it receives SIGTERM.
- **Clean up after 5 seconds:** it goes on accepting as usual for 5 seconds and then calls `Shutdown`.

![The three runs added together. No handling lost 212: 66 cut off, 41 refused, 105 with no answer. Cleaning up at once lost 222: 1 cut off, 137 refused, 84 with no answer. Cleaning up after 5 seconds lost 0.](rollout.svg "Failed requests, added up over replacing the four servers three times with each kind")

Calling `Shutdown` cut the number of requests cut off after connecting from 66 to 1. That is what we wanted. But the total failures are similar, 212 and 222, because the requests that could not connect are still there.[^count]

- **Connection refused:** when a connection comes to a port whose listening socket has been closed, that computer's kernel answers that it refuses.
- **No answer:** some time after the server ends, even the pod's network is taken down. From then on, not even a refusal comes back, so the sender waits up to the limit it has set for itself. In this experiment the limit was 10 seconds.

Why were new connections sent to a server that was shutting down? Because when a record appears saying to delete a pod, two things start separately.

1. **Shutting the server down:** every node has a management program called the kubelet. The kubelet on the node where the pod is sees the record and sends SIGTERM to the server.
2. **Removing it as a destination:** every service has a list of its pods, and a separate program manages that list. That program sees the record and changes this pod to "not ready" in the list. When the changed list has reached every node, a program called kube-proxy on each node changes the rules in its own kernel.

![Two branches come out of the record that says to delete this pod. On one side, the kubelet sends SIGTERM and the server closes its listening socket. On the other, the list is changed, every node receives the changed list, and kube-proxy changes the rules. New connections that come in between fail.](two-paths.svg "The left branch and the right branch do not wait for each other")

The Kubernetes documentation also says that the two happen at the same time.[^flow] Number 1 is done on a single node, while number 2 is done only after going through every node. On top of that, kube-proxy collects changes and handles them together. In this experiment's settings, once it has changed the rules, at least 1 second has to pass before it changes them again.[^sync]

When I measured this while deleting eight pods, new connections kept coming for 0.03 to 1.02 seconds after the shutdown began.[^lag] The servers that cleaned up at once ended 0.27 to 0.55 seconds after receiving the signal. The server finishes cleaning up in about 0.5 seconds, but the sending side's rules sometimes change only after 1 second has passed.

Couldn't you send SIGTERM after confirming that all the rules have changed? Tim Hockin, who has long maintained the networking side of Kubernetes, answered this question in 2022. The parties that have to change their destinations are not fixed in number, each takes a different amount of time, and most of them are outside Kubernetes. To get the order right, every node and load balancer would have to answer that it has made the change. Hockin said that it is not impossible, but that what you gain is small for the effort.[^hockin] So how long to wait has to be decided by whoever runs the server.

## Accept for 5 more seconds, until the rules change

If you cannot make the rules change sooner, the old server can keep accepting until they do. There are two ways.

First, have Kubernetes wait. In `preStop` you write what to do before sending SIGTERM. Here it says to wait 5 seconds.

```yaml
containers:
- name: server
  lifecycle:
    preStop:
      sleep:
        seconds: 5
```

Then the kubelet waits 5 seconds and sends SIGTERM. Removing the pod as a destination does not wait but starts right away. The server does not know that it is about to shut down and accepts as usual for 5 seconds. Kubernetes does number 1 of the cleanup order in its place, and the server, once it gets the signal, starts from number 2.[^sleep]

![The top is the sending side's rules. They change at about 1 second. The bottom is the old server. It accepts as usual until 5 seconds, and at 5 seconds it receives SIGTERM and closes its listening socket. From 1 second to 5 seconds no new connections come.](timeline.svg "The listening socket closes after the rules have changed")

At 5 seconds, when the listening socket closes, no connections are on the way, so none are cut off while waiting in line. In three runs of the experiment, with more than 2,380 requests each, every request got an answer.

Second, the server waits by itself. After receiving SIGTERM, it accepts for 5 more seconds and then calls `Shutdown`. You have to change the program, but there is more you can do while waiting.

- Answer "not ready" to requests that ask about its state. A load balancer that chooses destinations by asking servers directly takes a server out only when it hears this answer. A server waiting with `preStop` answers "ready" for the whole 5 seconds, so it does not work with such a load balancer.
- Put `Connection: close` in every answer, so that clients using connections already made move elsewhere ahead of time.

Decide how many seconds to wait by measuring. Write a generous time in `preStop`, such as 30 seconds, and record when the server received its last new connection during that time. Only a server that keeps its listening socket open can count the connections that arrive late. The 1.02 seconds above was measured this way, and 5 seconds is that with some room to spare. With many nodes, or with a cloud company's load balancer in front, it takes longer. Amazon's guide uses 10 seconds as its example.[^aws]

## After 30 seconds it is shut down even if cleanup is not finished

Kubernetes waits 30 seconds from when it starts deleting a pod and then sends SIGKILL. This time is called the **grace period**, and in the configuration it is written `terminationGracePeriodSeconds`. The 5 seconds spent waiting in `preStop` count toward it as well.[^grace] So the time spent accepting more, the time to finish the requests you have and the time to close resources have to add up to less than the grace period.

![A server that finishes in time accepts until 5 seconds, finishes its requests by 25 seconds and closes up by 28 seconds. A server the signal did not reach goes on accepting until 30 seconds and is ended by SIGKILL.](budget.svg "The horizontal axis is the time since the pod started being deleted")

If you allow at most 20 seconds to finish the requests you have and 3 seconds to close the rest, 5 + 20 + 3 = 28 seconds, so the default is enough. If some requests take up to 40 seconds, 5 + 40 + 3 = 48 seconds, so the grace period has to be raised to about 60 seconds.

A limit like the 20 seconds has to be set by the server itself. Without one, when a single request is slow, SIGKILL comes first and the server cannot even leave a record of which requests it gave up on. There is something to watch out for when the limit has passed. The thread that was handling the request you gave up on may still be using a database connection. Go's `Shutdown`, too, only returns an error when the limit passes. It does not stop the code that was handling the request. If some threads do not stop even after you tell them to and wait a moment, don't close what they are using. Just leave a record and end the process. When the process ends, the threads end with it, and the kernel closes the files and sockets.

A common mistake is for the signal not to reach the server at all. It happens when you start the container like this.

```
sh -c "/server; echo bye"
```

Then process 1 in the container is the shell (`sh`), and the server is a child process the shell has started. SIGTERM goes to the shell. The shell has not registered a function for this signal, and Linux does not deliver to process 1 a signal for which no function is registered. So the shell does not end, and the server does not even know that a signal came. The SIGKILL that comes from outside the container at 30 seconds ends process 1 too. When process 1 ends, the kernel ends the container's remaining processes with SIGKILL as well.[^pid1]

I replaced servers like this twice in the same way. The clients that make a new connection for each request had not a single failure either time, even though not one line of cleanup code ran. What saved the requests on new connections was the time during which the old server went on accepting. The 40 clients that reuse connections, on the other hand, lost 40 requests both times. Connections already made keep going to the old server according to the table even when the rules change. Since the server did not tell them with `Connection: close`, they stayed attached and were cut off with it at 30 seconds.

To fix it, start `/server` directly. If the shell has something to do first, write the last line as `exec /server`. Then the shell does not start a child, and process 1 itself turns into the server.

## Close a resource after whoever uses it has stopped

Even when every request has finished, there are threads running in the background inside the server. What happens if you close a file such a thread is using first? Let us look at a small C++ program. The `#include` lines at the top are left out.

```cpp
std::atomic<bool> running{true};

// Background work: write one line every 0.01 seconds
void heartbeat(int fd) {
    while (running) {
        write(fd, "tick\n", 5);
        std::this_thread::sleep_for(10ms);
    }
}

int main() {
    // Create a file and get its number
    int log = creat("log.txt", 0644);
    std::thread worker(heartbeat, log);
    std::this_thread::sleep_for(50ms);

    // Close it while the thread is still using it
    close(log);
    // Open another file and write an order
    int orders = creat("orders.txt", 0644);
    write(orders, "order 1\n", 8);
    std::this_thread::sleep_for(50ms);

    // Tell it to stop, and wait until it ends
    running = false;
    worker.join();
    std::printf("log=%d orders=%d\n",
                log, orders);
}
```

When I ran it, it printed `log=3 orders=3`. The two files have the same number. This is what was in `orders.txt`.

```
order 1
tick
tick
tick
tick
tick
```

Text meant for the log got mixed into the orders file. A **file descriptor** is the number of a slot in a table the kernel keeps for each process. When a file is closed its slot becomes empty, and a newly opened file gets the first of the empty slots. So `orders.txt` got number 3, which had just been emptied, and the thread, not knowing this, kept writing to number 3.[^fd]

![Before log.txt is closed, number 3 points to log.txt. After log.txt is closed and orders.txt is opened, number 3 points to orders.txt, and the thread's ticks are written into orders.txt.](fd.svg "In both cases the thread writes to number 3 in exactly the same way")

There was no error. Sockets use numbers from the same table, so text meant for one client could go to another client's connection.

To fix it, change the order. Tell the thread to stop with `running = false`, confirm that it has ended with `worker.join()`, and then call `close(log)`. You must not leave out `join`. At the moment you change `running`, the thread may already be in the middle of calling `write`. Telling something to stop and confirming that it has stopped are two different things.

When there are several kinds of background work, each has its own time to stop. Here too there is one question: is anyone still using this?

- **Work that fetches new jobs:** a thread that takes jobs from a queue, or a timer that runs every minute. Tell it to stop when you block new connections. Let it finish the jobs it has already fetched.
- **Work that processes jobs handed over by requests:** stop it after all requests have finished. If it stops first, the jobs handed over by requests are left behind.
- **Work that writes logs:** stop it last of all. It has to write down what the others record as they finish.

## With long-lived connections, hand over the listening socket

A server for chat or games may keep a single connection going for hours, so you cannot wait for connections to end. One way is to tell clients to reconnect and then cut them off. In that case, tell them a few at a time so that connections do not pile onto the new server.

Another way is to hand only the job of accepting new connections to a new process and keep the old process around for a long time. This method is in a paper Facebook published in 2020. A new process is started alongside on the same computer, and the listening socket is handed over.[^meta]

1. When the old process sends the listening socket, the kernel makes a slot pointing to the same socket in the new process's table as well.
2. The new process starts accepting connections and tells the old process. For a moment, both processes can take connections from the same line, but both are alive, so whichever takes one can answer it.
3. Once told, the old process stops accepting new connections. The new process points to the same socket, so the socket is not closed, and the connections waiting in line remain as well.
4. The old process looks after only the remaining connections and ends 20 minutes later. Connections that have not ended by then are cut off.

![At first the old process and the new process point to the same listening socket. After the old process stops accepting, only the new process points to it, and the old process just finishes its remaining connections.](takeover.svg "The listening socket is never closed")

From the sending side, neither the address nor the listening socket has changed, so there is no need to accept for a few extra seconds. In return, both processes have to be on the same computer. In Kubernetes the new pod may start on a different node, so this method is hard to use as it is.

## Shut down the old server after the new one is ready

Even when everything about shutting down is right, requests fail if starting up is wrong. There are two things to look at.

One is when the new server goes on the list. It should go on once it can take requests. If you do not write down how to check whether it is ready, Kubernetes treats it as ready as soon as the container starts.[^ready]

The other is how many servers remain during the replacement. `maxUnavailable` is how many servers may be missing during the replacement, and `maxSurge` is how many more than the set number may be started. Both default to 25%, so with four servers it is one each. That means one old server can be shut down before a new one is ready.[^surge]

![With maxUnavailable at 1, one server is shut down before the new one is ready, and three servers each take 1.33 times the load. With maxUnavailable at 0 and maxSurge at 1, the new server is started first, and four servers keep accepting.](surge.svg "How many servers take, during the replacement, the requests usually shared by four")

If one is shut down first, the remaining three each take 4 ÷ 3 = about 1.33 times the usual load. For servers that normally use 75% of their capacity, 0.75 × 4 ÷ 3 = 1, so there is no slack. In that case, set `maxUnavailable` to 0 so that an old server is shut down only after a new one is ready. In return, the nodes need room to start one more, and if there is none, the deployment stops there. If you normally have plenty of slack, you do not have to set it to 0.

Put together, there are five things to check before deploying.

1. Does the new server go on the list only after it is ready?
2. Can the servers that remain during the replacement handle the requests?
3. Does the old server keep accepting until the sending side has stopped?
4. Does SIGTERM reach the server, and does the server close things in order, starting with those whose users have stopped?
5. Do the times needed for 3 and 4 add up to less than the grace period?

Even with all five in place, you cannot prevent servers from going down without a signal. If the power fails, or if a server uses more memory than its limit and the kernel ends it with SIGKILL, the cleanup code does not run. So data such as orders should be saved before the answer is sent, and each order should have a number, so that even if a client that got no answer sends the same order again it is processed only once.[^retry] Data is protected by saving it, and graceful shutdown removes needless failures from the deployments you do every day.

A server told to shut down begins by accepting for a few more seconds. When the sending side has stopped, it closes the listening socket, finishes the requests it has, confirms that background work has stopped, and closes files and database connections. If you get confused about the order, ask just one thing: is anyone still using what I am about to close?

[^env]: Results from December 31, 2026, when an agent ran Kubernetes 1.34.0 inside a single virtual machine (4 cores). There were two worker nodes, and the servers and clients were written in Go 1.27.5. Readiness was checked every second, with `maxUnavailable` at 0 and `maxSurge` at 1. The 60 to 90 counts only the failures of the 40 clients that make a new connection for each request. 40 clients that reuse connections ran at the same time. Their failures, over the three runs together, were 249 with no handling, 52 with cleaning up at once and 0 with cleaning up after 5 seconds.
[^signal]: The Linux manual, signal(7). The kernel marks in the process's record that a signal has come and handles it when the process finishes its work in the kernel and returns to its own code. A process that is asleep and waiting is woken up to handle it. A program that has blocked SIGTERM or set it to be ignored does not end on SIGTERM either. Which signal to treat as a graceful shutdown is up to the program. The web server nginx cuts off requests in progress on SIGTERM, and only on SIGQUIT does it finish the requests it has before ending. So the official nginx image (1.31.11) downloaded on December 31, 2026 says to send SIGQUIT when shutting it down.
[^safe]: The Linux manual, signal-safety(7). It has a list of functions that may be called from a registered function, and `malloc`, which borrows memory, and `printf`, which writes to the screen, are not on it. In Go, `signal.Notify` delivers the mark over a channel, so the receiving side is ordinary code.
[^oom]: A server that received SIGTERM, finished cleaning up and ended by itself usually has an exit code of 0, as was the case in this post's experiments. SIGKILL is also used when the kernel ends a process for using more memory than its limit, so that gives 137 too.
[^go]: The documentation and code of `Server.Shutdown` in net/http, in the standard library of Go 1.27.5. It says that connections switched to uses other than HTTP, such as WebSocket, are neither closed nor waited for, so the program has to notify them separately.
[^queue]: Run on Linux 6.18 with a small program written in Python. When the program was made to take out every connection in line before closing, all five got an answer. There is also a setting (`tcp_migrate_req`) that moves connections in line to another socket when several sockets listen on the same port, but it is off by default.
[^close]: RFC 9112, the HTTP/1.1 standard, section 9.6. It can still happen that a client sends a request on an idle connection just as the server is closing it, and section 9.5 of the same standard describes this case. In HTTP/2 a notice called GOAWAY is sent in place of `Connection: close` (RFC 9113).
[^nat]: Kubernetes in this experiment wrote its rules in iptables. The Linux manual, iptables(8), says that the table of rules that change addresses (nat) is consulted when a packet that creates a new connection arrives. The table of connections is called conntrack.
[^count]: This does not mean that cleaning up at once is worse. Replacement by replacement, the results were 68, 77 and 67 for no handling and 60, 72 and 90 for cleaning up at once, so they took turns being higher. The requests attempted, over the three runs together, were 4,054 for no handling, 4,709 for cleaning up at once and 7,160 for cleaning up after 5 seconds. The first two have fewer attempts because clients waited 10 seconds whenever there was no answer. A refused client sends again after 0.05 seconds, so one client may be refused several times. The one cut off when cleaning up at once was a `connection reset`, and may have been a connection cut off while waiting in line, as described earlier.
[^flow]: Number 3 of "Pod Termination Flow" in the Kubernetes documentation. The list is called an EndpointSlice. A pod that is shutting down is not removed from the list right away but marked "not ready", and kube-proxy leaves pods with this mark out of its rules. But if all the remaining pods are shutting down, it sends to those pods all the same.
[^sync]: I checked the default value of kube-proxy's `minSyncPeriod` in the source of Kubernetes 1.34.0. It is 1 second both for the mode that uses iptables and for the mode that uses nftables.
[^lag]: Servers that waited 5 seconds with `preStop` were made to record, at the moment they received SIGTERM, how many seconds earlier the last new connection had come. This figure is 5 seconds minus that value. All the clients were on one node, so it shows only when that node's rules changed. It does not tell when the rules on other nodes changed.
[^hockin]: An answer left on December 13, 2022 in "Pod End of Life: Still serving after sigterm?" on the Kubernetes forum. Hockin said this after writing out a possible method in the same answer, in which everyone that changes rules registers, and after the list is changed the shutdown waits for all of them to confirm (with a limit on the wait) before it begins.
[^sleep]: `sleep` can be used directly from Kubernetes 1.30 on, and it became a stable feature in 1.34. Before that, people had it run the `sleep` command inside the container. The documentation says that it pauses the container, but in the source of 1.34.0 the kubelet only keeps time while waiting and does not touch the container.
[^aws]: The "Load Balancing" part of Amazon's "EKS Best Practices Guide".
[^grace]: "Container Lifecycle Hooks" in the Kubernetes documentation and the source of 1.34.0. If less than 2 seconds are left after the wait, 2 seconds are given.
[^pid1]: The Linux manual, pid_namespaces(7). That signals do not reach a program started through a shell is also in the Docker documentation, "JSONArgsRecommended". When there is only one command, a shell may hand over its place by itself, so the experiment used two commands. The "no handling" server above ended at once on SIGTERM even though it was process 1. That is because a program written in Go registers a function for each signal when it starts, and on SIGTERM it ends itself with the code 143. A server written in C would have waited out the 30 seconds.
[^fd]: The result of building with GCC 13.3 and running on Linux 6.18. The number of lines mixed in can change from run to run, and if the thread writes between the closing and the new opening, there is an error. The Linux manual, close(2), also says that it is unwise to close a file another thread is using, because the closed number may be reused.
[^meta]: Usama Naseer et al., "Zero Downtime Release: Disruption-free Load Balancing of a Multi-Billion User Website", *SIGCOMM* (2020), sections 2.4, 4.1 and 6.1. The method was used while replacing, more than three times a week on average, the servers at the very front that receive users' connections. The 20 minutes is the setting for this server (Proxygen). The application servers behind it waited only 10 to 15 seconds. The same paper also has a method for moving connections that last longer than 20 minutes without cutting them off.
[^ready]: In the source of Kubernetes 1.34.0, a container without a readiness check is treated as ready if it is running.
[^surge]: I checked the defaults and the rounding rules in the source of Kubernetes 1.34.0. When the number does not divide evenly, `maxUnavailable` is rounded down and `maxSurge` is rounded up. The two cannot both be 0.
[^retry]: The HTTP standard (RFC 9110, section 9.2.2) says that requests that give the same result however many times they are sent, such as lookups, may be resent automatically, and that others should be resent only when you separately know that resending is fine or can tell that the earlier request was not processed. I could not open this section directly, so I confirmed it through an IETF draft that quotes the rule.
