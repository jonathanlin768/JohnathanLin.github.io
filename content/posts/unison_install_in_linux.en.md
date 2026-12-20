---
title: "Installing and Using Unison on Linux"
date: 2020-02-22T14:19:06+08:00
draft: false
categories: ["Tech"]
---

> I originally wrote this guide at work (nothing confidential here). Almost all of it is based on: [https://www.cnblogs.com/welcomer/p/5068287.html](https://www.cnblogs.com/welcomer/p/5068287.html)
<!--more-->
## Introduction
### Purpose

This guide helps you quickly set up Unison to sync files between two Linux servers.

## Background

Unison is a two-way file synchronization tool that runs on both Windows and Unix systems. It keeps two directories (local or over a network) in sync. Alongside standard sync features, Unison has a few helpful traits:

1. Cross-platform support.
2. No special kernel or root privileges required.
3. True two-way sync: it automatically syncs non-conflicting updates in both directions and shows conflicts so you can choose how to resolve them.

As long as two hosts can reach each other, they can run Unison over a raw socket or SSH. It uses an rsync-like compressed transfer protocol, so bandwidth usage stays low.

One limitation of two-way sync: if the same file is modified on both sides before syncing, Unison will not overwrite either copy because it cannot tell which version should win.

### Naming Conventions

For clarity, we will call the first machine `server1` (operated by user `system1`) and the second machine `server2` (operated by user `system2`).

### Reference

*Syncing Server Directories With Unison*: [https://www.cnblogs.com/welcomer/p/5068287.html](https://www.cnblogs.com/welcomer/p/5068287.html)

## Installation and Setup

Since syncing requires SSH between servers, avoid using `root`. Create regular user accounts instead.

When syncing two or more servers, you only need to install Unison on the first server, then copy the `unison` binary over to the second server with `scp`.

### Install Unison

Building Unison from source requires OCaml dependencies and defaults to installing into `/<user>/bin/`, which often fails during `make install`. Use `apt-get` or `yum` instead:

- **Ubuntu**: After configuring your apt sources (e.g., Alibaba Cloud mirror), run `sudo apt-get install unison`.
- **CentOS**: Run `yum install unison`.

### Copy Unison to `server2`

Installing via `apt-get` or `yum` places the binary at `/usr/bin/unison`.

1. Copy the binary to the remote host via `scp`:
```shell
scp /usr/bin/unison root@<server2-ip>:/root/
```
Note: On Ubuntu, if `openssh-server` is not installed, other hosts cannot connect to it. To fix this:

1. Run `sudo apt-get install openssh-server`.
2. In `/etc/ssh/sshd_config`, change `PermitRootLogin prohibit-password` to `PermitRootLogin yes`.
3. Restart the SSH service.

2. Log in to `server2` and copy `unison` from `/root/` to `/usr/bin/`:

```shell
cp /root/unison /usr/bin/
```
3. Run `unison -version` on both servers to verify the installation. If it prints the version number, you are good to go:
```shell
[root@server1 ~]$ unison -version 

unison version 2.40.128
```

## Configuring Unison
### Set Up Passwordless SSH Keys

From this point on, use regular user accounts instead of `root`.

#### Create Regular Users

1. Run `useradd -m <username>` to create a user, then `passwd <username>` to set a password.
2. Run `su <username>` to switch from `root` to the regular user.

We use `system1` on `server1` and `system2` on `server2`.

#### Trust `server1` on `server2`
##### Generate an SSH Key on `server1`

Logged in as `system1` on `server1`:

1. Run `ssh-keygen -t rsa` and accept the default file locations.
2. Press Enter when asked for a passphrase so the key has no passphrase.
3. This creates `id_rsa` (private key) and `id_rsa.pub` (public key) in `/home/system1/.ssh/`.

##### Add the Public Key to `server2`

1. Upload `~/.ssh/id_rsa.pub` to `server2`:
```shell
[system1@server1 ~]$ scp ~/.ssh/id_rsa.pub system2@<server2-ip>:/home/system2/
```
2. Log in to `server2` as `system2`:

(1) Create `~/.ssh` and set permissions:
```shell
mkdir .ssh 
chmod 700 .ssh
```
(2) Move `id_rsa.pub` into `~/.ssh/authorized_keys` and lock down its permissions:

```shell
mv ~/id_rsa.pub ~/.ssh/authorized_keys

chmod 600 ~/.ssh/authorized_keys
```

Now `server1` can SSH into `server2` without a password.

#### Trust `server2` on `server1`

Repeat the exact same steps in reverse: on `server2` as `system2`, run `ssh-keygen -t rsa`, copy `id_rsa.pub` to `system1`'s home directory on `server1`, and move it to `~/.ssh/authorized_keys` with `chmod 600`.

#### Restart SSH

Restart the SSH service on both servers:

```shell
/etc/init.d/ssh stop 

/etc/init.d/ssh start
```

### Unison Config File
#### Create Test Directories

Create a `test` directory in each user's home directory:
```
[system1@server1 ~]$ mkdir test 

[system2@server2 ~]$ mkdir test
```

#### Run Your First Unison Sync

Run `unison` once on each server, pressing Enter to accept the default prompts:

```shell
[system1@server1 ~]$ unison /home/system1/test/ ssh://system2@<server2-ip>//home/system2/test/
[system2@server2 ~]$ unison /home/system2/test/ ssh://system1@<server1-ip>//home/system1/test/
```

After the first run, Unison creates `~/.unison/default.prf`. Editing this file lets you run `unison` directly without typing paths every time.

#### Edit `default.prf`

On `server1`, edit `~/.unison/default.prf`:
```
#Unison preferences file 
root = /home/system1/test 
root = ssh://system2@<server2-ip>//home/system2/test/ 
#force = 
#ignore = 
batch = true 
#repeat = 1 
#retry = 3 
#owner = true 
#group = true 
perms = -1 
fastcheck = false
rsync = false 
sshargs = -C 
xferbycopying = true 
log = true 
logfile = /home/system1/.unison/unison.log
```

On `server2`, edit `~/.unison/default.prf`:
```
#Unison preferences file 
root = /home/system2/test 
root = ssh://system1@<server1-ip>//home/system1/test/ 
#force = 
#ignore = 
batch = true 
#repeat = 1 
#retry = 3 
#owner = true 
#group = true 
perms = -1 
fastcheck = false 
rsync = false 
sshargs = -C 
xferbycopying = true 
log = true 
logfile = /home/system2/.unison/unison.log
```

Key options explained:

- `force`: Forces one-way sync from the specified root to the remote root (making Unison behave like `rsync`).
- Without `force`, Unison does two-way sync: changes in folder A copy to B, and changes in B copy to A, leaving both identical. If the same file changed on both sides, Unison skips it because it cannot decide which version is newer.
- `ignore = Path`: Skips syncing the specified path.
- `batch = true`: Non-interactive mode—automatically accepts default actions.
- `fastcheck`: When `true`, compares files only by timestamps; when `false`, compares actual file contents.
- `log = true`: Prints sync output.
- `logfile`: Path to save sync logs.

## Running Unison
### Manual Sync

Simply run `unison` in your terminal.

When nothing has changed:

![](/images/unison1.png)

When files in `test` have changed:
![](/images/unison2.png)

### Automatic Sync With `crontab`

Use `crontab` to run Unison on a schedule:

1. Run `crontab -e` to edit your cron jobs:
![](/images/unison3.png)

2. Add a cron line at the bottom. For example, to sync every minute:
```
* * * * * unison
```

Press `Ctrl+O` then Enter to save, and `Ctrl+X` to exit.

3. Run `crontab -l` to verify your active cron jobs:
![](/images/unison4.png)
