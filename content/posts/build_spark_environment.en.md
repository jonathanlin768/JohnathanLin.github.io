---
title: "Setting Up a 3-Node Linux Spark Cluster in VMware (Part 1: Base Template VM)"
date: 2020-05-23T17:42:09+08:00
draft: false
categories: ["Tech"]
---

## Hardware and Software Setup
### Hardware
- RAM: 16 GB 2400 MHz
- CPU: Intel Core i5-9400F

### Software
- Windows 10 1903
- VMware Workstation 15.1.0
- CentOS `centos-release-7-7.1908.0.el7.centos.x86_64`
- Java `jdk-8u241-linux-x64.tar.gz`
- Scala `scala-2.11.8.tgz`
<!--more-->
Note: Windows 10 1903 has compatibility issues with VMware versions older than 15.1.0, causing VMs to freeze ("VM busy"). Version 15.1.0 fixes this.

Downloads (from Baidu Netdisk):
- **VMware 15.10**: https://pan.baidu.com/s/1bpF3M1V3qPydQgGl-hUC1g (Code: `sb8t`)
- **CentOS 7.7**: https://pan.baidu.com/s/1xFOlCvNrmXXwciVNOL2Pew (Code: `wxdx`)
- **Java jdk-8u241-linux-x64.tar.gz**: https://pan.baidu.com/s/1E1TyObvyO6iQUW44lTCqDQ (Code: `6xw9`)
- **Scala scala-2.11.8.tgz**: https://pan.baidu.com/s/1TQB-wnffHh0i2aqzzfSi6A (Code: `iowh`)

## Preparation
### Check Your Windows Network Setup
On Windows 10 1903 (run `winver` in Command Prompt to check your version), go to **Control Panel -> Network and Internet -> Network Connections** to view your adapters. For this cluster, we want the VMs and the Windows host on the same LAN, so we will use **Bridged** networking.
![](/images/spark_environment1.png)
My PC connects using `WLAN 2`, which uses a `Realtek 8821AE...` adapter. Remember this adapter name.

### Configure VMware Virtual Network Editor
Open VMware **as Administrator**, then go to **Edit -> Virtual Network Editor**. Set the Bridged mode's "Bridged to" target to `Realtek 8821AE` and click OK to save.
![](/images/spark_environment2.png)
Also note the IP configuration of `WLAN 2` by running `ipconfig` in Windows Command Prompt:
![](/images/spark_environment3.png)

## Cluster and Network Plan
Based on my `WLAN 2` subnet, my VMs must use IPs in `192.168.3.*`. Adjust yours to match your own local network.
| # | IP Address | Hostname | Processes | CPU / RAM | Username |
|---- | ----- |-- |-- |-- |-- |
| 1 | 192.168.3.30 | master | NN/SNN/DN/RM<br>Master/Worker | 1 core / 3G | spark |
| 2 | 192.168.3.31 | slave1 | DN/NM/Worker | 1 core / 2G | spark |
| 3 | 192.168.3.32 | slave2 | DN/NM/Worker | 1 core / 2G | spark |

Directories we will use:
`/app`, `/app/soft`, `/app/compile`, `/app/spark`, `/home/spark`

## Installation Steps
### Build the Base Template VM
#### Install CentOS in VMware
##### Create a New VM
Go to **File -> New Virtual Machine**:
![](/images/spark_environment4.png)
Select the CentOS ISO image you downloaded:
![](/images/spark_environment5.png)
Click Next until you reach the summary screen. Click **Customize Hardware**, set RAM to 3 GB, switch the Network Adapter to **Bridged**, then finish and power on the VM.
![](/images/spark_environment6.png)
Press the Up arrow key to select **Install CentOS 7** and press Enter.
![](/images/spark_environment7.png)

##### Install CentOS 7
After selecting the installation language, you will reach the Installation Summary screen. Click **Software Selection**:
![](/images/spark_environment8.png)
Select **GNOME Desktop**, and check any add-ons you want (I only checked **Compatibility Libraries** and **System Administration Tools**—we can install anything else later). Click **Done** at the top left.
![](/images/spark_environment9.png)
Next, click **Network & Host Name** to set up networking.
![](/images/spark_environment10.png)

##### Configure Networking
Turn on Ethernet, click **Configure**, switch to the **IPv4 Settings** tab, and enter the static IP for the first VM:
- IP Address: `192.168.3.30`
- Netmask: `255.255.255.0`
- Gateway: `192.168.3.1` (same as the Windows host)
- DNS Server: `8.8.8.8`
![](/images/spark_environment11.png)
Click **Installation Destination**, choose automatic partitioning, then return and click **Begin Installation**.
![](/images/spark_environment12.png)

##### Create Users
While installing, set up the `root` password and a regular user. Keep them simple for a local lab so you don't forget them:
![](/images/spark_environment13.png)
Here are the credentials I used (for local learning only):
| User | Password |
|--|--|
| root | root |
| spark | spark |

Because the passwords are weak, you will need to click **Done** twice.
Note: if you wait until after installation to create users, CentOS will enforce stronger password rules.

Wait for the installation to finish, reboot, accept the license, and log in as `spark`.

##### Test Network Connectivity
Open **Applications -> Firefox** and visit Baidu (or any website) to confirm internet access works.
![](/images/spark_environment14.png)

##### Set the Hostname
As `root`, edit `/etc/sysconfig/network` with `vi`:

```bash
NETWORKING=yes
HOSTNAME=master
```

CentOS installation is now complete.

#### Configure `/etc/hosts`
`/etc/hosts` maps hostnames to IP addresses. Switch to `root` (`su root`), open `/etc/hosts` with `vi`, press `i` to insert the lines below, then press `Esc` and `:wq` to save:
```bash
192.168.3.30 master
192.168.3.31 slave1
192.168.3.32 slave2
```
Run `ping master` to verify hostname resolution and connectivity.
![](/images/spark_environment15.png)
![](/images/spark_environment16.png)

#### Disable Firewall and SELinux
Hadoop and Spark use many ports for inter-node communication, and firewalls or SELinux can block them.

As `root`, check `iptables` with `service iptables status`. If it shows `iptables: Firewall is not running`, it is already off. Otherwise disable it with:
```bash
chkconfig iptables off
```
Next, open `/etc/selinux/config` as `root` and set `SELINUX=disabled` (this takes effect after a reboot).
On my VM, `iptables` wasn't even installed:
![](/images/spark_environment17.png)
Set SELinux to disabled:
![](/images/spark_environment18.png)

#### Configure the Runtime Environment
##### Update OpenSSL
Older CentOS versions shipped with OpenSSL bugs, so run:

```bash
yum update openssl
```
When I ran it, there were no updates needed—CentOS 7.7 likely already includes the fix.
![](/images/spark_environment19.png)

#### Configure OpenSSH
Cluster nodes need passwordless SSH login. As `root`, edit `/etc/ssh/sshd_config` and uncomment the three RSA/public-key settings shown below:
![](/images/spark_environment20.png)
Save and restart SSH with `systemctl restart sshd.service`.

#### Add `spark` to `sudoers`
We will need `sudo` later, so add `spark` to `/etc/sudoers`. Run `chmod u+w /etc/sudoers`, open it with `vi /etc/sudoers`, and add this line right below `root ALL=(ALL) ALL`:

```bash
spark ALL=(ALL) ALL
```
![](/images/spark_environment21.png)
Even if `vi` warns that the file is read-only, `root` can force-save with `:wq!`.

#### Create Project Directories

```bash
mkdir /app
chown -R spark:spark /app
mkdir /app/soft
mkdir /app/compile
mkdir /app/spark
mkdir -p /home/spark/work
chown -R spark:spark /home/spark/work
```

### Install Java and Scala
#### Install and Configure JDK
Install VMware Tools first (search for a quick CentOS 7 VMware Tools guide if needed), then copy the JDK archive into `/home/spark/work`.
Extract it and move it to `/app/soft`:

```bash
cd /home/spark/work
tar -zxf jdk-8u241-linux-x64.tar.gz
mv jdk1.8.0_241 /app/soft
ll /app/soft
```
As `root`, edit `/etc/profile` and add the JDK environment variables:
```bash
export JAVA_HOME=/app/soft/jdk1.8.0_241
export PATH=$JAVA_HOME/bin:$PATH
export CLASSPATH=.:$JAVA_HOME/lib/dt.jar:$JAVA_HOME/lib/tools.jar
```
Save, run `source /etc/profile` to reload environment variables, and verify with `java` and `javac`.

#### Install Scala
Place the Scala archive in `/home/spark/work`, extract it, and move it to `/app/soft`:
```bash
cd /home/spark/work
tar -zxf scala-2.11.8.tgz
mv scala-2.11.8 /app/soft
ll /app/soft
```
As `root`, edit `/etc/profile` and add the Scala environment variables:
```bash
export SCALA_HOME=/app/soft/scala-2.11.8
export PATH=${SCALA_HOME}/bin:$PATH
```
Save, run `source /etc/profile`, and verify with `scala -version`.

## References
- *Illustrated Spark: Core Technologies and Case Studies* (《图解Spark：核心技术与案例实战》): https://item.jd.com/12021791.html
- Setting up VMware shared folders on CentOS 7: https://blog.csdn.net/nesxiaogu/article/details/85274626
- Fixing empty `vmware-hgfsclient` output: https://blog.csdn.net/qq_43371004/article/details/103101426
