---
title: "Six Months of AI Coding: When a Project Needs Long-Term Maintenance"
date: 2026-12-13T10:52:14+08:00
draft: false
categories: ["Tech", "Synthesis"]
---
> This post was written at the end of 2026. Some information here may already be out of date.

When I wrote that line, I felt a bit helpless. I looked down, smiled, and sighed. Normally, a website adds a note like "this information may be out of date" automatically when an article is very old, just so it doesn't mislead readers.

Now, I have to write it myself right from the start. It feels like putting up a disclaimer before starting a debate online. It is also my way of admitting that I have no idea what will change next.

# What Do You Want Us to Build?
That is what ChatGPT-Codex asks me.

Yeah. What do I want to build?

In my last post, *In the Era of AI Coding, Imagination Is the Most Rewarded Skill*, I talked about imagination and my vision for working with AI. During that time, I tried Kimi and GPT models in my spare time and built these projects with AI:
- https://github.com/jonathanlin768/team-yang yang.windypath.com Team Yang (杨门虎将): A website for a few friends who love playing CS. We formed a CS2 team called "Team Yang" and connected it to game platforms to pull player stats in real time.
- https://github.com/jonathanlin768/APlayer An Android music player with built-in video-to-audio conversion: You can paste a share link from Bilibili or Douyin, download the audio from the video as local music, and play it directly.
- https://github.com/jonathanlin768/CS2Match-Nakama A CS2 pro match simulator: Pick five pro players, run an automatic match simulation, and see the results.
- https://github.com/jonathanlin768/project-shelf Project Shelf: A tool to manage the repos I have cloned. Even if I forget a repo's name, I can find it by purpose or tech stack. It also shows what software it needs and which command to run in which folder.
- https://github.com/jonathanlin768/Seer Seer's Website: Back in 2018, I built a rough web UI with Bootstrap and connected it to a Spring Boot backend. Recently, I used Codex to rebuild it with the latest Spring framework.
- https://github.com/jonathanlin768/san11-support A one-click patrol tool for *Romance of the Three Kingdoms XI*: Around 2011, when I played this game and owned many cities, I had to click patrol in every single city by hand. With AI, I finally automated it.
- https://github.com/jonathanlin768/zuisg *Zui San Guo*: A browser game from around 2010 that copied *Romance of the Three Kingdoms XI*. I had saved screenshots and videos of it, and I thought I could finally remake the whole thing. This project was pure vibe coding, and the result did not actually recreate *Zui San Guo*.

Cost: A $20 GPT Plus subscription + 100 RMB topped up on the official DeepSeek API.
Models: GPT Sol, and occasionally Ultra.
Time spent: Weekends.

From July to November, I had new ideas every weekend and found ways to build them. The moment something actually worked felt great.

But for the past two weeks, I have just been staring blankly at the Codex input box.

"What do you want us to build?" GPT stares back at me. The cursor blinks. On the right, "GPT 6.2 Sol (High)" is ready to go.

I feel like a man holding a hammer, pacing around his house with mild anxiety. Whenever I see something sticking out, I hit it just to hear the sound. When I finally put the hammer down and look at all the holes I made, big and small, I cannot tell if it was because I am strong or because the hammer is well-designed.

More importantly, I feel like I am losing the ability to judge whether a project is worth building or even maintainable.

# After an Idea Becomes Real
When Codex uses the strongest model available, works hard, and gives me a working first version of an app or game, the excitement is amazing. It feels like skipping all the hard work and tasting victory right away. Today's AI models can already build many apps and solve specific problems. Classic indie developer projects—like to-do apps, expense trackers, and note apps—are easy for AI now. Their logic is simple, their use cases are narrow, and their edge cases are not hard to handle.

The real question is: what do you do next?

Here are a few examples:

If a to-do app only runs on your phone, you will naturally want it to sync with your computer so you don't have to keep picking up your phone.

The pain point of an expense tracker is logging every purchase by hand every day. Soon, people want to connect it to Alipay or WeChat so expenses are recorded automatically when they pay.

When you think your app is pretty good and want to publish it on an app store, you need to add login, registration, password reset, and user review flows.

When you finally get it on the store after all that effort, you realize you have no way to make money. So you have to add an ad module to at least cover the server bills.

...

Requirements keep changing, while the code is already written. If you still want to be a hands-off manager—just typing big ideas into Codex without setting constraints in your prompts or discussing performance and maintainability—you will end up with a mess. Nobody will be able to maintain it, and nobody will know what will break or where.

Interestingly, stronger AI models do not seem to have solved this problem.

I am writing this right after the release of GPT 6.3 Astra. Once again, the internet is full of praise for the new Astra model. I noticed that people are still judging models by the same tests: vibe coding some app from scratch, or analyzing and fixing one hard bug. In real software development, however, we mostly change existing code. Even if a full rewrite would be cleaner, the old code solved real problems in its time, so throwing all of it away is rarely the right call.

As requirements pile up and the codebase grows, AI's attention gets spread thin. In the end, its main goal is just to finish the specific task the user asked for. From what I have seen, even after Astra came out, AI still cannot **proactively** step back and ask the user higher-level questions like:
- "What is the background of this requirement?"
- "What parts of the current design can we improve?"
- "This part of the code feels awkward. It's not a bug, but should we consider refactoring it?"

Only when a human notices that their prompt drifted from the real need, sees something off in the AI's plan, or feels that a piece of code is awkward no matter how it's written, do we send a new prompt to tell AI to change it. Even today, AI still cannot truly think like a feature owner or system designer.

My guess is that AI treats every user input as a fixed fact, and puts all its effort into reaching that goal. Under this setup, even as models get stronger, AI still cannot produce clean, maintainable, and scalable designs completely on its own without human guidance. Maybe that is because humans are the ones coming up with the requirements, so only humans see the full picture.

One common complaint about GPT models is that after writing code, they generate dozens or even hundreds of test cases, run them, and confidently report: "Tests completed, XX/XX passed." But correctness does not equal maintainability or scalability. If you do not spell out the metrics and design standards you care about in your prompts, GPT will just find a local optimum and wrap it in a pile of test cases.

Going even further, I still do not have a clear rule for deciding which decisions should be left to AI and which should be made by humans.

# To Review or Not to Review?
Around June 2026, the programming community kept debating one question: should we review code written by AI?

There still seems to be no single answer. The conflict is simple: AI writes code too fast for humans to read, yet humans are the ones who have to own and maintain it.

My answer is: if you want to maintain a project long-term, you must review it. However, you can review it in different ways.

1. Feature risk
If a change touches the core part of a system, you must review it. Do not just read the diff line by line. Take the changes, confirm the design with AI, learn how it thinks, and critically check if the solution is reasonable and easy to extend.
2. Code size
If a change is so big that you forget what you were changing by the time you finish reading it, use a cheaper AI to scan it first. Pull out the key points and core design, review those, and then dig into the specific critical areas, risks, and edge cases. If everything looks solid, let it pass.
3. Unfamiliar areas: review line by line and learn
If the change is in an area you know nothing about, stop and review it carefully. Ask AI why it did things that way. In this era, there is no software topic you cannot learn. Only by keeping up with AI's reasoning can you judge its work and keep your hands on the steering wheel.

# Projects You Don't Need to Review
If you know the scope and risks of your software, and you do not have to be accountable to anyone else for it, you can skip code review completely.

- Right now, I do not review any of my client-side or web projects. They are not at the performance tuning stage yet, I am not a frontend specialist, and I am not interested in spending a lot of time learning those areas right now.
- The *Romance of the Three Kingdoms XI* patrol tool and the Android video-to-audio player will probably only ever be used by me. If they break, the worst that happens is I lose a shortcut.

# Back to the Fundamentals
When I had AI rebuild Seer's Website with the latest Spring features and saw my old UI come back to life, I was thrilled. That happiness did not last long. To keep maintaining it, I had to understand what Spring can do now and how it has changed over the past few years. Otherwise, I could not even understand the terms AI was using in chat, what it was trying to do, or which features it relied on.

The CS2 pro match simulator was the same story. I brought my own ideas for match simulation, worked with GPT to write a long design doc, and built it. But I do not know Go well, I am not familiar with that combat simulation framework, and I lack experience with game simulation systems. I realized I could play my own game as a user and feed my feedback to a stronger GPT model, but I would lose the ability to judge whether its changes were heading in the right direction.

I realized that my own skills limit what AI can do.

It is not because I don't know how to use AI or write prompts, and not because I am lazy and want to be hands-off. It is because when my skills and experience cannot keep up with the project I want to build, I can wave my magic wand and make a wish, and AI will hand me a decent-looking answer—but I cannot verify it. That is how my own limits hold it back.

In the old days of coding by hand, the code you wrote was the ceiling of your ability. You might not even know whether what you wrote was right.

It is a bit like being in a foggy forest. We are hunters walking through the trees with only a shotgun of knowledge. We plan our route on a messy, crooked map and deal with problems using clumsy moves and shaky aim. AI is like a god looking down from above. It sees the entire forest and can point out a path for us, but we are still the ones who have to walk through it.

AI does not take responsibility. You always do. When your manager or the community asks what went wrong, they ask you, not your AI.

That is why the skills and experience you built in the past have become even more important and valuable.

Luckily, we have AI. We can ask it questions again and again, and it will do its best to answer us.

# After Chinese Models Caught Up
- At work: I use GLM5.3 + DeepSeek V4.1 Flash 1017. I discuss requirements and read code with DeepSeek, sometimes for dozens of turns. Then I let GLM5.3 read that discussion and think through the design. Finally, I go back to DeepSeek to write the code and test scripts. I review every single line of change and think about why it was written that way, trying to understand the code as if I had written it myself.
- At home: I use Codex. I make wishes in the chat box, then ask follow-up questions based on its answers, the things I care about, and how the app feels when I use it. I rarely review the code. I care more about whether the feature works as planned. Only when I run into a technical detail that really interests me do I ask AI to teach me and review part of the code.

I worked this way for four months and never felt anything strange about it. Recently, though, while staring at the Codex input box, I noticed something unexpected.

I realized: **I do not need the world's top model to do my day job.**

That sounds counterintuitive. If you can use a better model at work, why wouldn't you? In practice, though, GLM5.3 is strong enough for my daily work, and it doesn't cost much. I can go back and forth with GLM5.3 to check my plan. Only when I am truly unsure do I bring in Opus5.5 for help. Even then, I realized that if I had started the design with Opus5.5, I would probably have ended up with the same plan.

All of this points to my own growth. Through those discussions with GLM5.3 and DeepSeek, I built up my own judgment.

My conclusion is this: no matter how strong an AI model gets, as long as it cannot truly look at its own code as an owner and repository maintainer, it cannot run without human supervision.

The moment that thought crossed my mind, my first reaction was to check myself: am I just afraid of being replaced by AI? Am I looking for an excuse to make myself feel better?

Looking at the evidence in front of me—my own experience, my coworkers, and my programmer friends—I think I might actually be right. We may no longer need to do the manual labor of typing out code. Instead, AI has lifted our work to a higher level. I am not quite sure what to call that level yet. It requires us to know the requirement details clearly, understand the details of AI's plans, take responsibility, steer the project, and make calls on direction and trade-offs. Honestly, it sounds a lot like a mix of a PM (project manager) and a tech lead.

# Final Thoughts
I have written all the way to the end, and I still haven't picked a title for this post. At first, I just wanted to talk about how I don't feel like building anything after work anymore and just stare at Codex. When GPT 6.3 Astra came out and everyone praised its power, I felt that some problems are still sitting right there in the repositories of frontline engineers, still unsolved.

Sorting out complex requirements, reviewing designs, estimating the scope of changes, and thinking about maintainability and scalability—these problems depend on human experience and the real state of a project. Most of the time, there is only a "good enough" answer. For AI, it either thinks of these questions and throws them back to the human, or it just skips over them.

I actually hope these problems get solved someday, even if it means I might lose my job. Solving them takes deeper wisdom. I also hope to gain that kind of wisdom from problems that have no standard answers, build my own antifragility in a complex world, and live my life more calmly.

It happens to be December 2026 right now. Maybe it is too early to draw conclusions. The AI era changes so fast that this post might look like a joke tomorrow. Even so, I still want to thank AI for its impact and guidance this year. It showed me many technical details I had never paid attention to, answered every question with patience, helped me grow in work and life, and along the way helped me build a bunch of my own projects.
