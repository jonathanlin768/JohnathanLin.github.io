---
title: "Lessons From Building Solo Side Projects: Task Breakdown, Challenge, Usefulness, and Quitting Halfway"
date: 2022-04-05T18:37:07+08:00
draft: false
tags: ["Side Projects", "Development"]
categories: ["Tech"]
---

Let me ramble a little before getting to the point. I have taken plenty of detours in software development. Sometimes I feel like an "API warrior" who can build anything; other times I get stuck on LeetCode problems and feel helpless. I have a blog, yet it is mostly filled with my personal ramblings, with very little real technical depth.

I do not even have a "signature project" of my own. I am impatient and want instant results. Computers can give instant results, but building software does not work that way. I also go back and forth between reinventing the wheel and using existing tools. Building things from scratch feels rewarding, but it is hard and means stepping into traps others already solved. Using existing libraries feels less satisfying, like I didn't really build it myself. At work, I use other people's frameworks every day and rarely build anything low-level, which makes me even less eager to use off-the-shelf tools in my free time.
<!--more-->
## A Quick Look Back at My Journey
In 2004, my family bought our first computer, and I got into PC games. Maybe I was too impatient or just had no gaming talent, because I kept losing and could never catch up to the neighborhood kids.

In 2008, the idea of "building something myself" first popped into my head.

In the summer of 2009, right after elementary school, I started messing around with the *Warcraft III* World Editor. I didn't write a single line of script, and the maps I made were rough. Around the same time, I started searching "how to create a personal website."

In 2010, after getting close with my middle school classmates, we decided to make a class website. I looked around, found free forum hosting on 5566 and PHPWind, registered a forum, and planned to post daily homework updates. In the end, my classmate only posted homework once.

In 2011, I used the gaming time my parents gave me to save web pages and grind through their HTML tags. I built a pure HTML "official site" for a *Warcraft III* chat group I was in, signed up for a free web host that only supported ASP and basic static pages, and uploaded it with 8uFTP.

In 2014, I sneaked into the school library looking for a Dreamweaver book—and actually found one. Since I didn't have a computer of my own, I just stared at the pages and imagined building sites in my head.

In the summer of 2015, after high school, I filled almost my entire college application with "Software Engineering" and "Computer Science." I saw that Software Engineering had higher tuition, talked it over with my parents, put Software Engineering as my first choice, and promised I would get in. I got into an ordinary university and started studying Software Engineering.

That same summer, I registered my own domain (now expired), bought an Alibaba Cloud shared host, set up WordPress, and started blogging. Getting the ICP filing alone took a week. I will never forget the joy of opening my own website on my own domain for the first time.

In the spring of 2016, as a freshman, I walked into a lab at the software college and joined senior students on a project. They needed someone to write HTML pages, and I already knew basic HTML and CSS (zero JS), so I started cloning major websites. I also tried building a Chinese Chess game, spent an entire afternoon looking up references, and then dropped it.

In the summer of 2017, I studied ant colony optimization for a class and implemented a paper. Looking back, copying a paper step by step didn't take much real skill, yet packaging it, running it, and presenting it on stage made me really happy—even if I didn't learn anything deeply.

In the fall of 2017, for a Java course, I led a team (really just me coding) and built a "Daily Deals" Android app using Bmob as the backend. I copied tons of code from a Weibo clone on GitHub. Later I thought the code was too ugly and deleted the whole thing—what a shame.

In 2018, I had tons of ideas and finished none of them:
- Build my own blog from scratch with my newly learned Spring MVC to replace WordPress.
- Build a website called "Prophecy" where users post predictions about the future with a target date, and the site reminds them when that date arrives to check if it came true.
- Build an Android app like *Romance of the Three Kingdoms XI* containing every character, historical event, city, battle, duel, and debate, and visualize famous battles like Guandu, Red Cliffs, and Yiling right on a map.
- Web apps started feeling boring, so I decided to get into machine learning and deep learning.
- Prepare for the graduate school entrance exam because I wasn't happy with my university's ranking.
- LPL esports betting was huge back then, so a friend and I planned a player-rating tracker. I built the frontend with jQuery by endlessly appending HTML strings until I couldn't even read my own code.

In the spring of 2019, I failed the grad school exam, though studying for it forced me to review calculus and linear algebra. Using that math foundation, I picked "Handwritten Chinese Character Recognition" for my thesis. I took Andrew Ng's machine learning course and learned TensorFlow and CNNs. My GTX 1050 Ti wasn't strong enough, so I rented GPU training servers at around 6 RMB per hour and spent quite a bit of my family's money chasing better accuracy.

In late spring 2019, my thesis went to a professor who didn't know much about machine learning. At first glance, he assumed I had plagiarized someone else's paper. He gave me two choices: keep defending it and risk delayed graduation, or turn it into a traditional software system with requirements analysis, UML diagrams, database design, implementation, and testing. I felt crushed—my confidence shattered. Relying on my past experience building systems solo, I threw away the ML research, wrapped Baidu's handwriting OCR API into a note-taking app that converted photos of handwritten notes into text, and graduated.

In the fall of 2019, I joined a software company and finally learned Vue. Before that, I used jQuery for everything and honestly thought it was the best tool out there. Maybe before 2015 it was; after 2015, definitely not.

In 2020, even though I was hired as a Java developer, I spent a huge amount of time doing frontend work—tweaking CSS and copying JS snippets for mobile H5 pages. I hated it and felt trapped. Management wanted to chase blockchain and sell APIs to other companies, which looking back had zero real edge. On the side, I learned Elasticsearch for fast customer-service FAQ search, and picked up Python for web scraping.

In the fall of 2020, I was sent to Beijing for what was supposed to be a one-month business trip, only to be told to stay long-term. The codebase was a mess, I was miserable, and I quit as soon as I got the chance.

In 2021, I moved to Shanghai and got into game server development. For the first time, I saw how massive a real server system can be:
- I learned a new architecture: the Actor model.
- Online posts had convinced me Hibernate was outdated, yet in game servers Hibernate actually fits better than MyBatis.
- I never really understood what ZooKeeper was for beyond getting and setting keys; now I see how it manages distributed system configs.
- I had self-studied Netty before without knowing why anyone needed it; now I see how fast it handles packet framing and NIO.
- I used to think MySQL was weak, until I saw how adding a cache layer in front speeds it up dramatically, and how proper indexes, primary keys, and slow-query analysis actually work.
- I also met things I had never heard of—Protobuf, Akka, clusters, tickers—when I used to think JSON was the only way to send data.

In 2022, looking back, I realize 2021 was when I finally broke out of the awkward "know a little of everything, master nothing" phase. Before that, I looked like I knew everything:
- Frontend: HTML, CSS, basic JS, jQuery, basic Webpack, basic Vue
- Java backend: Spring MVC to Spring Boot, MyBatis
- Mobile: basic Android
- Databases: Oracle, MySQL, MongoDB, Elasticsearch
- Python: web scraping
- Servers: basic `java -jar` deploys, checking ports with `netstat -nlp`, and dual-booting Linux on all my laptops

Yet I didn't truly know any of them:
- Frontend: didn't know React
- Java backend: didn't know Hibernate; only memorized `HashMap` internals and JVM garbage collection for interviews
- Mobile: didn't know Kotlin or modern Android
- Databases: never studied or practiced MySQL storage tuning
- Servers: thought servers just meant `java -jar`, never touched Docker, ZooKeeper, or Jenkins; barely ever used my dual-boot Linux after installing it and just ran VMs instead
- Never studied message queues

In short, I only scratched the surface. The moment I got "Hello World" running and set up the environment, I felt like a genius, closed the IDE, and went to play games.

One funny memory: in 2021, I opened 8uFTP in front of a lead engineer with 10 years of experience. He stared at it and laughed: "Whoa, why are you still using that? It's ancient—switch to FileZilla." I just smiled. Later, after a team change, I chatted with our new lead about the old Macromedia "Web Trio" (Dreamweaver, Flash, Fireworks), showed him the blog I started in 2015, and joked that we were from the same era—I was a "Young OG."

Still, that wasn't enough. Maybe I am a "Young OG," but I was missing something crucial. I used to think I just lacked willpower and always quit halfway. After working in Shanghai for over a year, I realized my skills weren't the problem. My real problem was not knowing how to break work down, pace my energy, and define a clear goal.

Whether you are grinding LeetCode, building a project, or learning a new framework, you have to plan your time and resources. Building a project is a lot like writing a novel: every chapter has to be finished and connected for the whole book to work. Nobody writes a novel in one night, and nobody builds and tests a software system in one night either.

That is why we have to break tasks down.

## How and Why to Break Down Tasks
Over the past two or three months at work, I started using diagram tools to sketch flowcharts and architecture diagrams. They are not formal UML—just boxes and arrows I can understand.

Here is what my recent side project does.
I watch LPL (*League of Legends*) matches, especially playoffs and international tournaments. Those series are Best-of-5 (Bo5). Each game takes about 30 minutes plus a 10-minute break, so a full five-game series runs over four hours—even longer if there are pauses.

The most exciting games are rarely the first two or three; they are Game 4 and Game 5. If a series ends in three games, it is a boring 3-0 sweep. If it reaches Game 4, the score is 2-1: one team is at match point and the other is on the edge of elimination. That is when it gets good.

Getting through three games takes over two hours, though. If I am busy working on something else, I have to keep opening an app to check if the score hit 2-1—or 2-2 if I think they will go to Game 5. Checking every few minutes breaks my focus.

So I decided to build a small system: every few minutes, it polls the LPL match API, compares the score against matches I subscribed to in my database, and sends me an email when my target score is reached (or becomes impossible). I just leave QQ open and wait for the email popup in the corner.

### Tech Stack
Going back to reinventing the wheel vs. using familiar tools: I write Java at work, so with Spring Boot I could build the routes, database layer, and email sender very fast once the schema was ready.

Here, using Spring Boot would be taking the easy road, while "building my own wheel" meant picking a language and framework I hadn't used in a real project and learning as I went.
So I chose Go and Gin, mapping directly to what I know in Java:

|Language|Web Framework|ORM|
|:--|:--|:--|
|Java|Spring Boot|MyBatis|
|Go|Gin|GORM|

### Breaking Down the System
This time, instead of jumping straight into code like a headless chicken, I drew a few boxes first to see what I was actually building.
![](/images/赛事提醒系统.png)

It doesn't look like much, yet this step is huge. With a new idea, we often think: "Just fetch this, compare it with that, do X if true and Y if false—easy, right?" Once you start coding, you realize "this" isn't easy to fetch, "that" isn't easy to store, you aren't sure where to compare them, and neither X nor Y is as simple as it sounded.

So stop saying "easy, right?" In any unfamiliar area, every piece brings surprises. And if you only stick to what you already know, you miss the chance to grow.

First, I wrote down my requirement in one plain sentence so I was crystal clear on it.
Next, I imagined the frontend. What does it need to do? I listed five actions:
1. Fetch subscriptions
2. Create a subscription
3. Delete a subscription
4. Activate a subscription
5. Cancel a subscription

For this small app, those five actions mapped directly to five API endpoints. (While coding, I realized "activate" and "create" overlapped, which was fine—the list still gave me a clear starting structure.)
From the frontend actions, I worked backward to what the backend needed: routing for APIs, database schema and queries, a polling ticker to check match scores on a schedule, an email sender (email is universal and QQ Mail alerts are impossible to miss), and the core matching logic.

From there, I laid out the task list:

1. Set up the frontend skeleton
2. Build and style the frontend pages (iteratively)
3. Set up basic Gin routing
4. Build the basic request/response structure
5. Implement the LPL match API fetcher
6. Design the database schema
7. Implement GORM database operations
8. Implement email sending
9. Learn and implement Go tickers
10. Wire up all endpoints
11. Integrate and test frontend + backend

Those 11 tasks are not equal in size—and in real teams, broken-down tasks are rarely equal either.
Looking back after finishing, Go's standard library made email and tickers easy, and GORM's struct tags felt just like Gin's JSON binding, so it didn't take as long as I feared.
I didn't estimate time for each task this time because I wasn't sure, though adding rough time estimates is even better.

Think of a project like a cake hidden inside a mystery box: you cannot see its exact shape, and all you have is a plastic knife. You poke around, find the edges you recognize, and make a few rough cuts. Your first cuts won't be exact, yet after a few cuts you start seeing the rough shape of the system, which guides the next cuts. As the pieces get smaller, you can estimate time and difficulty much more accurately.

One big vague task turns into several small tasks, each with a clear scope and a clear way to know when it is done.

One trap I fall into when estimating time: assuming "easy" means "fast." In reality, duration depends on both difficulty *and* volume of work. I often underestimate how long simple, repetitive tasks take. When in doubt, pad your estimate.

## Challenge
If your day job pays the bills, side projects in your free time should be fun.
If a side project isn't fun, don't waste your time on it.
Even though this project had a fair amount of work, I didn't feel drained—I felt excited.
Back in October 2021, I had studied Go syntax on my own, but didn't know how to use it in practice. Writing toy syntax exercises felt like doing textbook homework.

A good side project shouldn't be too hard—building a full user auth system with registration, password reset, and third-party OAuth solo is exhausting and mostly reinventing the wheel.
It shouldn't be too easy either—a Go "Hello World" or a tiny page that sends one email feels pointless.
The sweet spot is something moderately challenging and genuinely useful in your own life. That keeps you from thinking, "This makes no money, teaches me nothing, why am I even writing it?"

Combine that with task breakdown: when an idea hits, grab a notebook or diagram tool and spend one evening sketching the design and tasks. You will quickly see whether the idea is worth building, what it takes, and why you want it.

## Usefulness
If a project has no practical value, don't spend your time on it. If the only goal is "showing off that I can code," and it doesn't help your daily life, bring you joy, or make money, stop early. (Of course, if showing off your skills helps you get a raise or land a better job, that counts as making money.)

## Quitting Halfway
Scrolling through my GitHub and Gitee repos, I have a graveyard of unfinished ideas:
- **Lingtian Esports Team**: Back in 2016 when I loved *League of Legends*, I wanted to form a team with our dorm and the dorm next door, pull everyone's stats via API, and build a flashy team website.
- **Chinese Chess (Xiangqi)**: Wanted to write a chess game where players could spend items for AI move hints or undos.
- **Custom Blog Engine**: Build a blog completely from scratch.
- **Sleep Pet**: An Android app where sleeping longer levels up a virtual pet that goes traveling during the day (like *Travel Frog*).
- **Seer's Website**: Write predictions with a timer, and get an email later asking if they came true.
- **LoL Match Stats Platform**: Track Bo5 win rates based on who wins each game.
- **Three Kingdoms Database**: Catalog every Three Kingdoms character, event, city, and battle.
- **Unity RPG**: Learn Unity and build an RPG.

In reality, every time I spent a day working on one of these, I got frustrated because there was zero positive feedback. For the blog, I spent a whole night fighting CSS and had no energy left for the backend. For Chinese Chess, translating the board and move rules from a book into Kotlin ate a full week of free time—just for a command-line printout—and I didn't get to play a single game all week! For Seer's Website, I built a basic Bootstrap home and profile page, then ran out of steam before the backend. With Unity and Unreal Engine, I didn't even know where to start; watching tutorials burned an entire day.

I want to learn, I want to build, and I *really* want to play games. Countless times I felt terrible about myself for having all these ideas and finishing none of them.

Looking at them through the lens of challenge and usefulness, though, almost every one of those ideas had sky-high difficulty and near-zero usefulness—and I didn't even care that much about the finished product:
- Building full websites from scratch (team site, blog, Seer's site) takes a ton of time, and maintaining a custom user system isn't worth it compared to a simple static site plus an email address.
- Chinese Chess already has tons of polished apps with the exact features I wanted. Learning search-tree pruning algorithms is cool, but building a whole game without plans to monetize it was a waste of time.
- Sleep Pet was way too hard to test over long cycles and needed real art assets to be fun.
- The LoL stats platform only needed a scraper, a database, and a CLI report—building a whole web system was just over-engineering. Putting the script and results in a GitHub README would have been cooler.
- The Three Kingdoms database was huge effort for something less useful than Baidu Baike.
- Learning Unity or Unreal starts with fundamentals, not jumping straight into an RPG when you don't even know how to design or split the system.

Having ideas is great, just remember: most ideas you think of, someone else already thought of—and if it isn't out there, there is probably a reason it was hard to pull off.

This LPL match alert tool is the first time I analyzed, designed, scheduled, built, and tested a project the right way—just one step away from deployment. I didn't feel burned out at all. Instead, I kept thinking of ways to make it cleaner, friendlier, and less dependent on scraping. Best of all, it actually solves a real problem for me: I can stay focused on my own work without missing the best games of a series.

I have been around code for 14 years, yet this is the first time I built a complete, working system (frontend, backend, and testing) for myself that I actually use. Before this, I was just a hired gun grinding for school credits or a paycheck, while my own ideas were always too big to finish.

With this lesson in mind, I am confident I can take future ideas, slice them up with the "task breakdown knife," and build them step by step into projects I am truly proud of.
