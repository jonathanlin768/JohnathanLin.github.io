---
title: "Game Server Dev Notes (5): Handling Complex Requirements"
date: 2026-06-03T20:11:29+08:00
draft: false
categories: ["Tech", "Game Server Dev"]
---
# What Is a Complex Requirement?
In this post, a "complex requirement" means:
- It touches many different modules.
- Each module has multiple layers of abstraction and overrides.
- The state transitions are complicated, there are tons of edge cases, and the game designer cannot give one unified rule to handle all of them.
- You have to build on top of existing code instead of reinventing the wheel. You must satisfy the new requirement without breaking existing features.

Or, to put it more simply: when you look at the code and realize your brain cannot hold all the possible cases in working memory at once, you are looking at a complex requirement.

# Why Do We Often Fail to Spot Complex Requirements Early?
- Because the requirement itself is complex. Game designers are human, and even AI has context limits. Nobody can analyze the whole thing in one go.
- As a result, what the designer says or writes at first may only be a few short lines. Without playing the feature in-game or reading the code, they genuinely cannot think through every detail. They also keep brainstorming every day, so new ideas pop up over time.
- What programmers receive at the start is often just the tip of the iceberg.

Only as the details fill in—and extra features get added around the core gameplay—do you finally see how big the requirement really is.

In other words, the moment a requirement grows too big for your brain to track all expected cases, an alarm should go off in your head: a complex requirement has arrived.

# Why Are Complex Requirements Hard to Build?
1. They cross multiple modules. One person cannot know the business logic of every module at the same time. Old logic in a module may not fit the new feature, so you have to judge carefully whether to reuse it or build something new.
2. The designer may only have a rough direction in mind, while the edge cases along that path are messy. Programmers have to list those edge cases and make trade-offs.
3. The designer might ask for a very specific approach, while a large codebase may already have a different way of doing things. Blindly following the designer's idea can cause side effects. You need to read the existing code patiently and understand how it was structured.
4. Just making the feature work is not the finish line. The right standard is delivering the feature with a reusable mechanism. If you rush to hack something together just to get it working, the code becomes rigid and disconnected from the framework, making edge cases painful to handle.

# How to Handle Complex Requirements
1. When the requirement is not fully defined yet, it is fine to write temporary demo code so the designer can play it in-game and find the right direction. Just be clear in your own head that it is temporary, and push for time later to clean it up.
2. Once the requirement becomes clearer, step back and look at the big picture. Map out the modules involved, the main flow of the feature, and how they match the design patterns in the codebase. Do not patch symptoms one by one or split it into tiny pieces that each get coded in isolation until nobody can manage them together.
3. When you can break down the requirement and modules from a higher level, you can focus on just the parts of each module you actually use. You do not need to understand every line of other modules, but you must know the parts your feature touches.
4. If you cannot break down the requirement on your own, find the owners of the modules involved and ask how similar features are built. Remember to explain the full flow of your requirement instead of just asking about one API. Give them enough context so their judgment can actually help you build it right.
5. If a piece of code feels awkward no matter how you write it, and you keep piling on edge-case checks, that is a sign that part of the logic needs to be reorganized.
6. If the requirement is truly complex, you have taken wrong turns, and you are completely worn out, speak up to your lead and ask for more time. Mental burnout causes real harm. Protect your health.
7. Add good logs everywhere. We cannot understand every existing module in full, but logs let us see the exact order of execution at runtime.
8. Always test your own work. No exceptions. Even if you have to use GM commands to set up a test scenario yourself, do it. On complex features, logs and hands-on testing in the game are the only way to be sure your logic is right.
9. When the designer is also unsure, do not rush to ask about every minor edge case if it won't cause serious harm. Write those cases down first. Once the feature is mostly playable in-game, walk the designer through it so they can play and decide how those edge cases should work.

# How to Use AI for Help
1. Let AI analyze your requirement. Make sure you give it the objective requirement, not your own pre-baked solution. For a long time, AI could not grasp full requirements and wrote code that wouldn't even compile. Now, models like Opus 4.6 can analyze requirements calmly and objectively. AI can read through the whole codebase, search for relevant code, dig up useful helpers hidden in corners of the repo, and analyze existing design patterns. Most of the time, it does this better than humans.
2. Brainstorm with AI. What AI does not know is what you actually want to achieve. Even if you hand it the design doc, misunderstandings still happen. It also sometimes picks a solution that just "looks right" on the surface. Go through multiple rounds of brainstorming with it and spell out your exact needs and expectations.
3. Let AI summarize unfamiliar modules for you. Heavy design patterns can spread logic across many files and layers of inheritance, making the code hard to follow as a whole. Asking AI to map out the code you care about and explain how existing features work will speed up your understanding a lot.

# The Right Mindset for Complex Requirements
1. If a requirement is too complex to think through all cases and edge cases in one shot, it definitely involves multiple modules working together. In that situation, your biggest enemy is perfectionism—the urge to get everything right on the first try.
2. Do not fear rework, and do not feel like deleted code was wasted time. Those wrong turns are what helped you find the right path. The only rule that really matters is that the final solution you submit is the best one you can produce.
3. Missing edge cases is completely normal. Do not beat yourself up over it. Treat it as an everyday fact of life—just like your cat scratching the sofa again or knocking over its food bowl. You cannot prevent it completely.
4. Do not panic if there are a lot of bugs. Of course, that assumes you understand the main flow, added fallback checks, avoided memory leaks as best you can, and made sure any crash stays contained to your own feature. Having many bugs does not automatically mean you are a bad engineer. Often, the feature is just genuinely complex, touches many modules, and has too many edge cases to catch up front.
5. Accept the fact that a human brain cannot hold every case at once. When you need to think through a requirement, open the codebase and think while looking at the actual code. Do not try to design the implementation purely in your head without looking at the code.

# Prepare Ahead of Time
1. Every production framework has its own built-in safety nets and fallback mechanisms. Even when a feature is urgent, take a moment to check whether you can use those mechanisms.
2. Every framework has a few heavily used core modules. Spend time reading their code. One key tip: stop judging the code ("this looks decent" or "I don't get this, I'm tired") and switch to asking: "What problem was this written to solve?" and "Can I reuse this logic?" You know you have learned a module when you see it again later and can recall its rough details.
3. Right after a requirement kickoff meeting, there is usually a short window where you know what the designer wants and roughly which modules are involved, before implementation details are locked in. That is the best time to study the existing modules. Do not miss that window.

# Your Work Is Not Your Worth
The most discouraging part of a complex requirement is watching your old code get deleted again and again as the details become clear, as if it should never have been written. At the same time, as the edge cases come into focus, you realize your earlier assumptions were wrong.

Nobody likes being wrong. But complex requirements have a way of forcing everyone to make mistakes. Even if you know the business logic of every module, it is still hard to get a feature right in one or two tries. More often, the designer plays it and comes back saying, "Wait, I think we meant different things by 'refresh' / 'each time' / 'halved' / 'random.'"

If you have mostly worked on simple CRUD, gacha draws, reward drops, or self-contained skills without messy edge cases, it is hard to imagine that heavy feeling in your chest: every time you think deeper, more edge cases appear, the deadline keeps getting closer, and your code is still full of temporary hacks. It can feel hopeless.

Still, that feeling is not solely on you as a programmer. Slowly accept that heavy feeling, and accept that some requirements are too complex to solve purely in your head. Open the code and analyze it with AI. Raise risks early before the deadline, and be honest about what is blocking you and what help you need. At the end of the day, work is just work.

Your work does not equal your worth. — *Feeling Good: The New Mood Therapy*

Lately, when I sit at my desk looking at code on my monitor, I feel like there is an invisible wall—or a clear shield—between my eyes and the screen. I have started reading the core framework modules in our project more calmly, asking myself what problems they were built to solve.

# Admitting How Small and Ignorant We Are
I used to think engineers at big tech companies knew everything. What actually impressed me most was how they think. I always want to jump to a conclusion too early and start coding. But to senior engineers and AI models alike, requirements must be checked over and over, existing code must be read carefully, edge cases can never be fully predicted but should still be thought through early, and existing code should be reused. Many of their decisions come directly from reading the code in front of them. They might not memorize every function name or hold every business edge case in their head at once, yet through solid design they manage hot data in memory cleanly, avoid memory leaks, and allocate, use, and free resources properly.

We were never going to understand every single module in the codebase—even large AI models have context limits. Still, by working well with other modules and keeping our own module clean, we can keep our features solid and handle edge cases using existing patterns (or at the very least, not crash).

Being small and not knowing everything is just the normal human state. There is no shame in not knowing. The real shame is knowing you don't know and giving up on learning, or refusing to use the right approach to move development forward.
