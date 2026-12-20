---
title: "A Practical Guide to Maintaining a Linux Home Server"
date: 2025-12-06T22:40:14+08:00
lastmod: 2026-12-13T00:03:25+08:00
draft: false
categories: ["Tech", "DIY"]
---

> In 2025, most regular people really do not need to build a home server. Aside from the joy of getting everything installed, it mostly just collects dust and wastes electricity.
> Still, it is a great chance to get hands-on experience with Linux. If you are curious, it is fun to play around with.

# What Do I Mean by "Home Server"?
In this post, a home server means a mini PC (such as an Intel NUC) that you buy and install an OS on yourself. It does not include pre-built NAS devices like Synology.

You buy a mini PC, install Linux, set up your own services, and manage the ports, memory, disks, and operations yourself.

Most regular users only use a home server for two things:
- Storing photos
- Downloading uncut 4K movies

Programmers might do a few more things:
- Hosting private Git repositories
- Running custom scripts on a schedule
- Hosting online ebooks (some technical books only exist as scanned PDFs, and downloading them every time you want to check something is a pain)

Tech-savvy gamers might also:
- Host private game servers (like Palworld)

Pet owners might also:
- Upload home security camera recordings to their own server to keep forever

# My Advice
## Tip 1: Always Deploy With Docker
If you maintain your own server, most of the apps you install will be open-source software, and every developer has different habits.

Some prefer configuring their app with global environment variables. Others insist on starting the app in one very specific way.

Installation steps are not always consistent either. Some apps let you install as `root`, which you might do if you are new to Linux. Others strongly tell you to create a dedicated user and group. You might follow one guide and install an app under `/usr/local`, then install the next one under `/home/username`. Months later, you will have no idea where anything is, since you rarely log into this server.

Docker gives you a much cleaner setup. Every app runs in its own container with its own environment variables and directories. In `docker-compose.yml`, you clearly map container ports to host ports and container directories to host paths. When an app needs a database, both containers can share an internal network.

Here is an example you can put in a single `compose.yaml`. Gitea and MySQL talk to each other over Compose's internal network, so the database port is only reachable inside that network. Gitea's web port is bound only to the host's loopback address.

```yaml
services:
  gitea:
    image: docker.gitea.com/gitea:1.24.0
    restart: unless-stopped
    depends_on:
      - db
    ports:
      - "127.0.0.1:18080:3000"
    volumes:
      - gitea_data:/data
    environment:
      GITEA__database__DB_TYPE: mysql
      GITEA__database__HOST: db:3306
      GITEA__database__NAME: example_app
      GITEA__database__USER: example_app
      GITEA__database__PASSWD: ${GITEA_DB_PASSWORD:?set GITEA_DB_PASSWORD}

  db:
    image: mysql:8.0
    restart: unless-stopped
    volumes:
      - db_data:/var/lib/mysql
    environment:
      MYSQL_DATABASE: example_app
      MYSQL_USER: example_app
      MYSQL_PASSWORD: ${GITEA_DB_PASSWORD:?set GITEA_DB_PASSWORD}
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD:?set MYSQL_ROOT_PASSWORD}

volumes:
  gitea_data:
  db_data:
```

Before starting it, set values for both password variables locally. You can store them in a local `.env` file with restricted file permissions, and only keep the variable names if you share the config publicly. Once started, Gitea connects to the database at `db:3306`. On the first run, you may need to wait a bit for the database to finish initializing.

Containers also make it easy to set auto-start on boot and auto-restart on crashes.

When you want to stop a service, run `docker compose down` first. Only delete the data volumes after you confirm your backups work and you really do not need the data anymore.

Compared to wiring services directly into `systemctl`—where weird errors happen and logs can be hard to track down—Docker lets you see every service running on your server at a glance.

Use a single non-root user and organize each app's `docker-compose.yml` under `~`. Right now, I keep a `docker-compose` folder under `~`, with one subfolder per app name. Each subfolder holds just one file: `docker-compose.yml`.

Whenever I want to start an app, I just `cd` into its folder and run `docker compose up -d`.

## Tip 2: Set Your Own Rules for Service IDs and Port Ranges
Divide port ranges by service type and write down what each port is for in your maintenance notes. For example, the web service above uses `18080`, while the database is only reachable inside the container network. When you run into a port conflict later, it is easy to find which service owns it.

## Tip 3: Keep an Operations Log
A short note beats a good memory.

You won't log into a home server very often. Once everything works, you rarely SSH in to check on it—until something breaks and you have to debug it.

After a few months, you will forget how you configured the machine. Sure, with Docker you can read each container's `docker-compose.yml`, but I still recommend logging every change you make to the server in your own notes.

Use a simple format like this:
```
## Date Time
- Did action A
- Did action B
....
```

For example:

```text
## Example 14:00
- Created a named volume for the file archive service.
- Started the container and verified local access.
- Recorded test results, backup location, and rollback steps.
```

Just like a software changelog, jotting down a few lines after each config change helps you retrace your steps when troubleshooting later. There is a full public example at the end of this post.

## Tip 4: Don't Expose Your Server to the Public Internet—You Don't Need To
Once all your services are up and running, one day when you are away from home, you will suddenly want to check old clips of your cat, show off your 4K movie setup at a friend's house, tweak code on your private home Git server, or read a book from your home Calibre-Web library.

Let me be blunt: these are fake needs. None of them are real requirements, and there are already mature ways to solve each one:

- Most TP-Link cameras keep recent playback clips by default. You almost never need to watch footage from more than three days ago, and you can just watch it when you get home.
- For movies, people who really want to watch something will use streaming sites or pay for a membership. Nobody wants to watch your stuttering 4K stream over a tunnel.
- If you really need to edit code on the go, push it to a private GitHub repo—it has been free for years. If your repo uses Git LFS, pulling it remotely will take forever anyway, so you might as well wait until you are home.
- For books, keep a copy of scanned PDFs on a cloud drive (like Baidu Netdisk). For EPUB files, just upload them to WeRead.

If you genuinely need remote access to a home service, check whether you can use a controlled access method first. Admin panels and databases should only ever be reachable locally or on your LAN. At the end of this post, there is an FRP example showing relay setup and port binding.

All in all, let your home server sit quietly at home and do its job. When you are outside, enjoy being outside and have fun.

## Tip 5: No Matter What You Tinker With, Don't Break Your Wife's iQIYI
This tip is not just about home servers. Programmers often have special networking needs—I won't go into details here—and those custom network setups can sometimes be unstable. For the sake of peace at home, always have a backup plan so that if the network goes down, your wife can still watch iQIYI. Most ISP optical modems come with built-in Wi-Fi. Leave it turned on, so if your family says the internet is acting up, they can switch to the modem's Wi-Fi while you fix things.

Also, I do not recommend flashing OpenWrt onto your main router. Running too many services on OpenWrt wears the router down faster. After I started running qBittorrent on my home server to download and seed movies, my router got slower and slower and started dropping the connection randomly—though being three years old didn't help either.

The safest setup is to buy a stronger box like a NanoPi R4S as your main router, run OpenWrt on it to handle any special services with its stronger CPU, and let your regular Wi-Fi router just be a router.

## Tip 6: Enjoy Your Weekends—Don't Deploy Just for the Sake of Deploying
If you are the type who buys a mini PC, installs Linux, and sets up services by hand, never forget: your weekend is supposed to be a weekend.

You are probably not a full-time ops engineer. You are likely a developer who knows some Linux commands, can read logs, can spin up Docker, and likes the idea of having a private server.

Operations work can be tedious. Your server's hardware might not even handle what you really want to run—or it might be way overkill and feel like a waste. Both happen all the time.

Once you follow the first five tips, you will have a home server you actually enjoy. You can grab torrents for big Hollywood movies a week ahead and watch uncut versions on your living room TV. You can clip cute videos of your cat staring at the security camera and post them to Douyin. You can browse old family photos stored locally and feel the peace of mind of owning your own data.

Still, go enjoy your weekend. Life goes on without this server. Take a walk, play sports, watch a movie, and spend time with the people who love you. They do not want to watch you scratching your head in front of a black terminal window all weekend like you are still at work.

# Appendix: Home Server Change Log Example

Below is a sample using fictional dates, services, and domains as a reference for your own maintenance notes.

| Change | Verification | Rollback |
| --- | --- | --- |
| Created container and named volume for the file archive service | Opened the page from an allowed address, uploaded a test file, and read it back | Stop the new container and keep the volume |
| Backed up the volume before upgrading the file archive service, then updated the image | Verified old files can still be read and tested one restore | Roll back to the old image; if the data format changed, restore from the pre-upgrade backup |

## Optional Example: Reaching a Test Service Through an FRP Relay

Here are two minimal sample configs, assuming a local test service is listening on `127.0.0.1:18080`. `relay.example.com` is a placeholder domain, and the ports are just for demonstration. In real use, replace them with your own address and set the same unique random token on both sides.

`frps.toml` on the relay server:

```toml
bindPort = 17000
proxyBindAddr = "127.0.0.1"
auth.method = "token"
auth.token = "REPLACE_WITH_A_LONG_RANDOM_TOKEN"
```

`frpc.toml` on the home server:

```toml
serverAddr = "relay.example.com"
serverPort = 17000
auth.method = "token"
auth.token = "REPLACE_WITH_A_LONG_RANDOM_TOKEN"

[[proxies]]
name = "example-web"
type = "tcp"
localIP = "127.0.0.1"
localPort = 18080
remotePort = 28080
```

Test connectivity by visiting `http://127.0.0.1:28080/` on the relay server itself. The proxy port in this example only listens on the relay server's loopback address. When shutting it down, stop the client proxy first, then remove any firewall rules on the relay that you no longer need.
