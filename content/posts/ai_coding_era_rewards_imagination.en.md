---
title: "In the Era of AI Coding, Imagination Is the Most Rewarded Skill"
date: 2026-08-16T13:27:14+08:00
draft: false
categories: ["Tech", "Synthesis"]
---
At the same time, it punishes people who hate losing control.

## Talking About Self-Driving Cars in 2017?

Summer of 2017.

A senior classmate of mine was about to graduate. His nickname was "Dashuai." He was a very confident guy and always wore his signature smile. Before he left, I gave him my copy of *The Tencent Story* after I finished reading it.

In an empty dorm room, he started talking to me about electric cars and self-driving cars.

He asked me, "What do you think? Cars in the future will drive themselves."

I thought carefully for about 30 seconds, then answered: "That car must get crazy hot. Think about how much computing power it would burn."

I still remember that moment today because of the brief, unusual look that crossed his face, right through his usual smile. It is hard to put into words. It was a mix of confusion, a bit of surprise, a little helplessness, and a sigh.

I have forgotten what we talked about after that. But what happened over the past few months confirmed one thing for me:

I do not have enough imagination. Or more accurately, I am afraid to imagine things outside of what I already know.

Nine years later, it is now 2026, and we are in the middle of an industrial revolution driven by large AI models. In the first half of this year, thanks to industry perks, I had almost unlimited tokens to use. I could push the world's top models to think and build without holding back. When ideas that once felt impossible—things I thought "would never have enough compute"—became as normal as breathing, I finally understood the look on my senior's face back then.

## AI Is No Longer Just an Autocomplete Tool

In 2026, everything is different. The days when AI made up fake functions in a project are mostly gone. Now it can read an entire codebase, propose solutions, finish the design, write the implementation, and take part in my decision-making. Even an individual user can pay a small amount of money and get a top AI model—trained on almost all the world's programming knowledge—to guide their own coding projects.

The shift is too big to ignore. I can no longer treat AI as a tool that just fills in a few lines of code now and then.

So what are we still missing?

Imagination.

And the ability to tolerate feeling out of control.

## Losing Control: Why I Was Slow to Accept AI

Four months ago, even after I saw that AI models were far more capable than I had expected, I still could not bring myself to hand work over to them.

In the second half of last year, I hooked up Claude Sonnet 3.5 to fix a frontend bug. We went back and forth and still couldn't fix it. That afternoon cost me over 30 RMB. My first impression back then was: AI is nothing special.

Underneath that conclusion, though, was my fear of the future. Because of that fear, I spent a long time judging AI from a distance, checking whether its points were right or wrong. Also, as the owner of a feature, I wanted full control over it. So I only used AI as a tool to type out code, and I did not want it anywhere near design or decisions.

I did try asking AI to analyze requirements. Whenever it reached a wrong conclusion, I would get helplessly angry: "I waited forever for you (really just about five minutes), and this is what you give me?"

Back then, I wanted AI to let me sit back as a hands-off manager so I wouldn't have to think so hard—ideally doing both design and coding. At the same time, I worried AI would get things wrong, and I would still be the one stuck debugging it later. It was a real contradiction. Just like I tend to see many things in black and white, I did the same here: either AI does everything, or I do all the thinking and AI only executes.

Clearly, AI at the time could not finish an entire feature on its own. So I did the thinking myself and let AI execute.

I failed to get the most out of Opus 4.6, the strongest model at the time. I hated the feeling of typing out so much context to explain what I wanted, only for it to think wrong and build wrong.

Funny enough, four months ago, I got angry whenever AI made a mistake. I told myself that if I had thought it through myself, I probably wouldn't have made that mistake. That was just self-defense. I was afraid of being replaced, so every mistake AI made felt like proof that "I won't be replaced," which gave me a sense of safety.

Ask AI the same question twice, and it gives slightly different answers and writes slightly different code. That goes against everything we used to believe about programming. Before, functions and scripts took strict inputs and returned fixed outputs. In the LLM era, that contract is broken. Anyone can direct AI using plain natural language. I could not control what AI did, and that made me feel out of control. Worse, as AI got stronger, my insecurity grew. Deep down, I used to lack confidence and had gaps in my knowledge. Being careful and thorough had always been my edge, and now AI covered that too. I felt like I was losing my value.

Looking back now, I see it clearly: I did not lose to AI. I lost to my own fear of losing control.

## A Programming "Industrial Revolution" in Progress

Before AI, our old-school coding workflow looked like this: get a new requirement -> check how it fits with the existing code -> pick a plan -> write code -> hit problems -> change the plan -> write more code. No matter the requirement, we could always find a plan that looked "good enough." Even without the time or skill to check if it was the best plan, we could just start coding and ship something that worked.

With AI, sticking to that old workflow holds AI back. We need a new process. Here is the workflow I use now: get a new requirement -> share the requirement and relevant code with AI so it understands the problem (while I read the code myself) -> let AI suggest a few workable plans for me to choose from (while I talk with the designer about edge cases and goals) -> once I pick a plan, brainstorm what could go wrong with it -> after a few rounds of brainstorming, when the plan has no major flaws -> implement it.

In college, classes like Software Engineering and System Analysis & Design talked about design docs and development models. At their core, they all pushed one rule: think before you code. AI did not invent this rule. It changed the economics of it.

It is not that we didn't know we should design first. In most projects, doing thorough design was just too expensive. Reading the whole codebase, finding similar implementations, listing edge cases, and comparing options all took huge amounts of human time. So schedules always squeezed that step out. AI suddenly made analysis, searching, listing edge cases, and drafting options much cheaper. Those design steps that used to get skipped are worth doing again.

The difference is that finding problems now happens much earlier. In a large codebase, AI can see the whole project, spot existing best practices, and help us analyze requirements.

Of course, it can still be wrong. Past compromises or mistakes in the codebase can point AI in the wrong direction, leading it to a wrong conclusion. When that happens, you just show it the evidence against its conclusion and let it think again.

Why does finding problems early matter so much now? Because AI writes code way too fast. AI makes rewriting code cheap, but it raises the risk of running very far in the wrong direction. In one hour, it can generate a dozen files, tests, and docs down the wrong path—whereas a human used to write only a few hundred lines a day. Checking your direction early is more important now than ever.

### Competing Plans: AI, Me, and My Coworkers

In a large project, nobody knows every single detail. It is like blind men feeling an elephant. Everyone uses their own experience, tricks, and coding patterns to keep their part of the system solid.

Because of that, everyone—including AI—sees things differently:

- AI sees the codebase and docs, and uses broad world knowledge to give what it thinks is the most logical answer.
- I know the unwritten rules of the project, the unstated boundaries of the designer's requirements, and my own way of thinking.
- My coworker may know the module I am touching much better than I do, and can offer quick advice or rough ideas off the top of their head.

In extreme cases, all three of us end up with different plans.

I used to dread this situation. In the old days of coding by hand, it didn't happen like this. If I thought it through myself, I followed my own plan. If a coworker gave advice, we talked it over and went with it. With AI in the mix, even after my coworker and I agree, we still have blind spots in the codebase—so I have to bring our conclusion back to AI to check. And if AI says something that "actually makes sense," I have to go back and start another discussion with my coworker.

I did not have the skill to handle this kind of back-and-forth before. I used to think that once I had an idea, I should just start coding and fix issues as they came up. That worked fine when everyone was feeling the elephant in the dark. Now, AI acts like a tireless, fast-reading second reviewer. It scans huge amounts of code, finds similar patterns, lists risks, brings up counterexamples, and pokes holes in your plan. Still, it can misread the big picture. As a result, the moment we actually start coding gets pushed back—and that felt very uncomfortable at first.

### Is Starting to Code Really Delayed?

When I realized I wasn't writing good prompts, I started reading prompt engineering guides. The official docs kept repeating one tip: treat AI like a talented new hire who just joined the team. The more clearly you explain things, the better the results.

Once I started talking to AI patiently and sharing my requirements and all the details it couldn't know, something amazing happened.

One morning, I was eating breakfast and worrying about how to build a feature. I spent about a dozen turns chatting patiently with AI, filling in missing context and requirement details along the way. AI came up with a great plan and gave a full chain of reasoning for why it worked. Then I aligned on that plan with the designer. The whole process took less than two hours. When I looked up, it was just lunchtime.

The interesting part is that AI's final plan was completely different from my original idea. At breakfast, I was thinking, "I guess this is the only way to do it, even though it's pretty ugly." By lunch, I felt like I had learned new ideas and knowledge from AI that I would never have thought of alone. All it took was the patience to keep the conversation going.

So did starting to code get delayed? Yes. But the overall speed got much faster.

As we broke down and discussed the requirement, its boundaries became clear. Both AI and I knew exactly what we were building, so locking down the plan got faster and faster. And since AI writes code very fast, faster thinking plus faster coding boosted my productivity a lot.

### A More Valuable Skill: Reading Other People's Docs Critically

In the AI coding era, everyone feels more mentally tired.

To deal with context limits and hallucinations, smart developers built AI-centered workflows and tools. On the heavy side, there are tools like OpenSpec: before writing any code, AI analyzes the feature, writes a proposal, creates a design doc, and breaks down a task list. Only after a human reviews and approves all three does coding begin.

What is the cost?

The cost is that we spend a lot of time and energy judging whether AI's ideas and docs match what we actually want. Are there vague statements? Are parts poorly designed? Are there missing edge cases or flaws? These docs easily run into hundreds of lines, and every line packs in dense details about what AI plans to do.

A developer's mental load has shifted. It used to be about writing code. Now it is about checking whether what AI plans to do is what you want, and then reviewing the code afterward to confirm it actually did it.

AI did not remove mental work; it just moved it. Before, the tiring part was "how do I write this?" Now, it is "how does it plan to write this, and is it right?"

Judging a design from a document takes imagination. In the old days, our own limits meant we couldn't even think of other options. Now, we have to take AI's untested proposals and picture what the system will look like once built, where it might break, and whether an even better design exists. After all, software design is really about imagining something that does not exist yet.

## The Other Kind of Imagination: Choosing How to Use AI

After "Lobster" went viral, people realized that large AI models are no longer just chatbots—they can operate an entire computer for us.

When facing an agent that still makes mistakes, people tend to pick one of two strategies. I used to pick the safest one: only hand over tasks where failure costs almost nothing, and do everything important, complex, or risky myself. To be fair, Lobster really did give off-topic answers and even deleted random files on people's computers, so being cautious made sense. Still, that mindset puts a ceiling on what AI can do. Staying inside a chat box guarantees no answer can break anything. But what about complex engineering work? You cannot feed it every single detail by hand forever.

Vibe coding is no longer a joke. People with rich imaginations are already building the software they want. They are no longer stuck on beginner projects like to-do lists or expense trackers. Instead, they notice small annoyances in their own daily tools and build plugins and skills to fix them. Hiking simulators, mini-games, CS2 match apps, wardrobe managers... People are letting their imaginations run free and building tools and games they could never have made in the old days. Maybe these builders never lacked imagination—they just lacked the technical skills. Large AI models filled that gap, and now vibe coding is booming everywhere.

The barrier to learning everyday knowledge is also dropping fast. Beyond coding and English, you can even ask AI to generate full tutorials or slide decks to help you learn.

Even I—stuck in a rut with AI for months—used AI to review the features I hadn't done well on, spot flaws in my workflow and mindset, and slowly catch up with the times.

Zhihui Jun once said, "Technology that is too advanced feels like magic to ordinary people, and I think that's cool." To me, using large AI models really does feel like classic magic. We humans still don't fully understand how it works under the hood, yet we are already using it everywhere.

## Imagination for the Future

Now that self-driving cars are real, I often think back to the look on Dashuai's face after my answer. Even today, I don't think my answer was strictly wrong—it just had zero imagination.

My logic back then was mostly sound: self-driving needs computing, computing needs CPUs, and running heavy real-time calculations on complex roads can overload chips and produce heat. The problem was that I couldn't see future improvements in chips and cooling, or better algorithms and sensors. I was stuck in my shallow understanding of computers at that time.

Worse, I boxed in my own imagination. I stopped at "is this possible?" and never asked, "If self-driving really arrives, could we actually sleep in the car and wake up at our destination?" Just because I thought the tech wasn't possible, I gave up on imagining how great it would be if it were.

Last year, when I spent the price of a McDonald's burger on Claude Sonnet 3.5 and got nowhere, I shut down my imagination about the future again. I was too quick to label what I knew and refused to accept that things could change. It is a bit like when McDonald's stopped being open 24 hours and people online said they couldn't accept it.

Right now, AI still has plenty of limits, and AI coding brings many new problems. We are right in the middle of an "industrial revolution." Old-school coding is slowly leaving the stage, while new coding methods are still taking shape. Just like that summer nine years ago, when we knew electric vehicles might be the future and self-driving might happen, yet it all felt like sci-fi. Today, shouldn't we close our eyes and let our imaginations work?

What if tokens become as cheap as water and electricity, and the strongest models are practically unlimited—what will software development look like then?

What if deep AI reasoning takes milliseconds or microseconds, so you see a deeply reasoned answer the instant you hit send?

What if AI stops hallucinating, and context can be both stored and truly understood?

What if training large models becomes so easy that we can train our own knowledge base directly into a model, instead of relying on prompt tricks like RAG?

I can ask these questions, yet I still cannot picture how people in that future will actually use those abilities.

## Final Thoughts

Back in April, when I was using Opus 4.6, I felt the same way. Using a driving analogy: I could already see Opus 4.6 sitting in the driver's seat, smoothly working the gas, brake, and steering wheel. Still, I kept worrying it would slam the brakes and throw me through the windshield. I sat in the back seat judging every turn of the wheel—is it steering as well as I would? Is it braking as smoothly as I do?—while never once sitting down to talk about where we were going, which roads would be rough, where we needed to watch our battery, or how to drive most efficiently.

At one point, I felt so down about work that I went to therapy. After a few sessions, the conversation kept coming back to AI. My therapist asked me, "What is AI to you?" I answered, "AI is a tool—a very powerful tool—but I don't want to be outdone by it."

My therapist told me: "AI is our teacher."

I froze for a long moment. On the surface, I looked like I was using AI to get work done. Underneath, I carried a quiet fear of being replaced. I had never truly discussed requirements with AI—my prompts were always short and half-hearted. If I instead see AI as my teacher—a good teacher who is always available and explains every detail—why wouldn't I talk through my problems and blind spots with it? Why try to act tough?

Slowly, I started questioning my own knee-jerk reactions to new requirements and the plans I came up with. I saw that those plans carried too many of my own biases. AI could spot the flaws and patiently explain what worked and what didn't—just like my coworkers do. It was my own insecurity and fear of losing control that made me fall behind in this revolution. The answer was simple: stay humble and listen to feedback, whether from coworkers or from AI; let go of the need to prove I am great; accept that AI, my coworkers, and I will all make mistakes—just fix them when we find them, without judging so harshly.

I used to dream of being number one, even though I rarely was. After AI arrived, none of us can be number one anymore. My old sense of self-worth was shattered by this revolution, because I will never beat AI. I had to let go of chasing first place and adopt a gentler mindset: use everything available to find my blind spots and keep growing, recognize what I do well, and build better things together with AI.

It has been over a month since that first therapy session. Now AI feels like more than just a teacher. It feels a bit like a system function that takes natural language as input. I craft my input in natural language, and AI produces its output in its own way. Both AI and I do our own part.

I finally figured it out. My lack of imagination came from hating the feeling of losing control. Whenever an idea went beyond what I could control, I shut down the space to even imagine it. The way to handle losing control is not to lock AI back in a cage where it only executes and never thinks. It is to face it with the mindset of asking a teacher. New knowledge will have rough edges, and plans will need changes—there is nothing scary about that. Ask enough questions, and you will understand. I hope I can become someone who dares to imagine, too.
