---
title: "Game Server Dev Notes (4): Habits, Tips, and Mindset to Avoid Writing Bugs"
date: 2025-08-10T11:28:29+08:00
draft: false
categories: ["Tech", "Game Server Dev"]
---
This post is not meant to teach you how to write bug-free code. **Bug-free code is impossible.** That said, we can definitely avoid a lot of simple, low-level bugs during development. I have spent a long time maintaining live game servers after launch, and I noticed something: most "serious" production issues come from just a few lines of code—usually fewer than 10 lines. In other words, the code that breaks is rarely the most complex part of the system. That means we can prevent many of these issues ahead of time.

In my experience, avoiding bugs comes down to good development habits and a calm, patient mindset. Add a few practical tips from experience on top of that, and you can prevent a huge number of bugs, big and small. Out of all of these, habits matter most. Good habits do not cost much extra time, yet they help you catch problems early.

# Habits and Tips
## Test Your Own Code
Self-testing means running your code locally or in a dev environment after you finish writing it, and testing it using white-box or black-box methods.

When developing locally, always have a dev environment where you can test your unmerged code. With that setup, you can run your new feature right away. If you can attach a debugger and step through every line, even better.

Self-testing makes you the very first tester of your own code. It lets you verify that your idea was actually built the way you intended. Running your code yourself quickly catches common mistakes like:
- Checking whether your `if` conditions actually evaluate as expected
- Checking whether player state updates properly
- Logging out and logging back in to verify player data saves to the database properly

If your environment doesn't let you set breakpoints, or the scenario is complex (like multithreading or delayed callbacks), add extra `debug`-level logs locally to trace how data moves through the code.

### Q&A
1. Can't I just wait for the client developer to finish and test it together during integration?

You can, but by integration time your focus will already be on other tasks. You will forget some of the details and assumptions you had when writing the code—and those are often where bugs hide. Also, client developers usually only test the parts they care about or worry might break, which may not match what you need to verify.

2. If I wrote everything right, isn't self-testing a waste of time?

No. Humans always make mistakes. Even when the main logic is right, you might forget things that don't affect gameplay directly—like item source/sink logs needed by ops and designers. You might forget `warning` or `error` logs, notice awkward variable names, or realize on a second look that the code is bloated. All of those are worth fixing. If you skip self-testing now, you probably won't have time for it later.

3. There is no ready client build while I'm writing server logic, so self-testing is annoying.

Yes, it is annoying, but not impossible. Here are a few ways around it.

### Self-Testing Tips
- For simple client-server APIs, find a way to send raw protocol IDs and payloads manually from a test client, then set breakpoints on the server to inspect them.
- For new features that change player data frequently, print debug logs whenever data updates are pushed, and check the logs to confirm the values are right.
- For complex scenarios, write a few quick, disposable GM commands for yourself to set up the scenario first, then test your feature.

In short, if you truly want to test your feature and the environment allows it, there is always a way.

## Variable and Function Naming Tips
- Use `Count`, not `Times`, for how many times something happens. `Times` is too easy to confuse with `Time`—you cannot tell at a glance whether it means a count or a timestamp.
- Use `Duration`, not `Time`, for a length of time. "Time" is ambiguous: it can mean a specific moment or a span of time. Use `Time`, `Timestamp`, `TimeMillis`, or `TimeSeconds` for a specific point in time, and `Duration` for a time span.
- If your project uses Lombok and you need extra business logic when setting a field on an object, do not name the method `setXXX()`. That overrides Lombok's `@Setter` method and tricks readers into thinking it is just a plain setter with no side effects.

Instead of `setXXX()`, give the method a name that matches the business action. For example, if setting a player's score also updates the leaderboard, `setScore()` looks like a simple field assignment. Calling it `updateScore()` or `updateScoreAndRank()` makes it obvious that it updates the score and may touch the leaderboard too.

## Break Code Into Clear Sections
Always split your code into clear visual sections. Some books and company style guides say a function should never exceed a fixed number of lines. That rule is meant to protect readability. To me, readability is what actually matters. Sometimes you don't have time to refactor a long function right away, but you can at least organize it with blank lines and comments.

A clean sectioned function looks like this:
```
// Comment A: describe what this next small block does
aaaaa;
bbbbb;
if (c) {
    ddd;
    .....
}

// Comment B: describe what this next small block does
aaaaa;
bbbbb;
if (c) {
    ddd;
    .....
}

//...
```
Notice the blank line between the two blocks. That blank line matters. It shows that the first block belongs to Comment A, and the next block belongs to Comment B. Anyone reading the code can quickly tell what each section does.

### A Tip for Sectioning Code
Once you understand the business logic, start with an empty function and write only the comments first—no code yet:
```
public void reward() {
  // Check if feature is unlocked
  // Check if event is active
  // Validate client parameters
  // Check player claim status
  // Deduct cost from player
  // Update state
  // Grant rewards
  // Push reward popup
  // Return success to client
}
```
Once you lay out the steps clearly in comments, the code sections fall into place naturally.

## Code Comments
Good comments are not about writing as much as possible—they are about matching how your team thinks. Every team has its own vocabulary (even if it isn't written down formally). Use your team's common terms in your comments.

Comments are not mandatory. Their job is to help teammates and your future self understand the code faster. If your team can read the code directly and understand it without effort, you don't need comments.

### Where to Put Comments
When comments are helpful, place them here:
- At the top of a function, using `/** */` doc comments with `@param` and `@return` when needed.
- At the top of a code block, on its own line, to explain what the block does (like in the section above).
- Right after declaring a special or complex variable, as a short single-line comment.

### When You Don't Need Comments
- The logic is simple and obvious.
- The pattern is already common across the codebase (like checking player level or server open days).
- Variable and function names are already clear enough to explain the logic.

### When You Do Need Comments
- Names are long or use unfamiliar terms that need extra context.
- The business logic is unusual and hard to follow. A good test: if you read this code three months from now with zero comments, could you still figure out why it works this way? If not, add a comment.
- Special one-off workarounds, such as data-repair logic added during a patch rather than normal gameplay logic. Always note the date, what went wrong, and the ticket ID if there is one.

### More Comments Are Not Always Better
Too many comments create their own problems. When requirements change under a tight deadline, developers update the code first and forget to update the comments. Later, those outdated comments will confuse the next person maintaining the code.

### Things to Keep in Mind
- Whenever you change code logic, update the comments at the same time. If you are in a rush, at least catch it during code review.
- If your team uses version control (Git, SVN, etc.), do not comment out code just because "we might need it later." Delete it and mention what you removed in the commit message. If you ever need it back, you can search commit history. In practice, commented-out code is almost never uncommented, and nobody dares delete it later.

## Be Careful When Editing Existing Classes
- If you add a new field to a class that overrides `clone()`, check whether `clone()` needs to copy the new field too.
- If the class overrides `equals()` and `hashCode()`, check whether the new field belongs in both methods.
- If you change a method's logic, check whether this class is a base class, whether subclasses override that method, and whether your change breaks them.

## Always Ask for Self-Test Time When Touching Core Code
In object-oriented codebases, similar classes often share a base class for common logic, while subclasses add their own fields and methods or override parts of the parent. If you change a base class, check every subclass that could be affected. Whenever possible, test the affected subclasses yourself and let your lead know the full impact of your change.

## Use Enums or Constants—Never Magic Numbers
Other than `0`, business logic often uses numbers for types and states, like item types or reward claim states. Always define constants or enums for them and document what each value means.

Even with constants or enums, do not use meaningless names like `TYPE_1` or `TYPE_2`. Use short, clear names like `TYPE_PLAYER` and `TYPE_ROBOT` so readers immediately know that `1` means player and `2` means bot.

## Talk Actively With Everyone Involved and Listen to Their Needs
I don't just mean reading the design doc. On every team I have worked on, the final feature never matched the original design doc 100%. Requirements keep changing, while documents sit still. In complex systems like games—especially on less formal teams—following only the doc guarantees you will miss hidden requirements or misunderstand what the designer really wants.

After reading the design doc, prepare questions and talk them through with the author. Help them iron out gaps in the logic. The goal is to surface key issues early so development goes smoothly.

Beyond designers, talk to client developers too. Design your network protocols while looking at the UX flows or UI mockups. Once the protocol is ready, walk the client developer through it instead of leaving them to guess. Sometimes a client-side feature still needs the server to push certain data under specific conditions—talking early lets you plan for that.

Never skip communication just because a requirement looks simple. Every new feature exists to solve a real problem. Think about whether your work actually solves their problem, rather than acting like a passive ticket-taker.

## Read Your Coworkers' Commits When You Have Time
Code review isn't only for tech leads. Anyone can review code. No matter your coworker's skill level, you can always learn something from reading their commits. If they wrote it well, you learn from it; if something looks off, you can offer feedback. You also stay up to date on what else is shipping in the release. If you are new to a team, reading other people's commits is one of the fastest ways to learn the team's conventions.

## Check Server Logs When You Have Time
Before a feature goes live, it usually gets deployed and tested on an internal server. Watch the server logs during this stage for new errors or rare, unusual entries. QA testers sometimes hit so many issues that the client UI doesn't show the real error, or defensive code masks a bug—while the server logs point straight to what actually failed. Do not fix bugs based only on a tester's description; combine their report with the logs to find the root cause.

After a live update, definitely set aside time to check production logs. Internal testing cannot cover every real player's behavior or data state. If production logs show an error you never saw internally, dig into it and fix it early. Waiting for customer support reports often wastes the best window to fix a bug: a player hits the bug, reports it, support logs it, passes it to the team, and the team investigates—by then, a lot of time is lost. Catching clues early in the logs keeps the blast radius much smaller.

## Be Extra Careful When Copying Existing Features
Sometimes you get a task like "just make it work like existing feature XXX." When copying existing code as a template, watch every detail closely—make sure parameters are right and variable meanings still match.

If possible, ask the developer who wrote feature XXX to review your code. Your understanding of how their code works is almost certainly a little different from theirs.

# Mindset
## Bugs Will Always Happen—Just Do Your Best to Prevent Them
Programmers often have a bit of a "creator" mindset, since we build every piece of logic line by line. Still, nobody writes perfect code that compiles on the first try with zero bugs. Base frameworks have quirks, we have blind spots or misunderstand requirements, designers change direction mid-way, or production throws unexpected edge cases at us.

Keep a healthy mindset: no matter how careful you are, mistakes will still happen. Face them honestly, learn from them, and keep getting better.

Also, not every bug is a disaster. Many times, players don't even notice minor bugs, don't care, or simply work around them. Some bugs aren't even important to management and stay low priority. Once you see how things actually play out, you can adjust your own expectations.

## Having Bugs Isn't Scary—Hiding From Them Is
> Every problem can be solved.

In my first few years, when I lacked experience, I used to be terrified every time we pushed an update to production. Looking back, that was leftover "student mindset"—treating a production bug like getting a homework question wrong. That mindset makes sense in school, but you have to let it go in real-world engineering.

A game server is a huge, constantly changing project, and schedules are much tighter than in many traditional industries (though the cost of a bug is usually lower too). Because of that, you sometimes cannot test every single change completely—yes, even if you follow every habit and tip in this post. Production issues are unavoidable.

What matters is not running away from bugs. When a bug hits, it is normal to feel lost, confused, or discouraged—you worked hard on that code and it still broke, and if it is a serious reward issue, it might even eat into your personal time.

Still, every production issue is a chance to gain real experience. If you did your part—built good habits, used solid techniques, checked requirements early, and guarded against edge cases—and something still broke, that just means you found a new blind spot to learn from. Stay positive and face it head-on.
