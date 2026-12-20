---
title: "Game Server Dev Notes (3): Live Server Maintenance"
date: 2025-07-13T14:24:08+08:00
draft: false
categories: ["Tech", "Game Server Dev"]
---
Once a game launches, players always find ways to do things we never expected, and all kinds of errors start showing up on live servers. Even if we wrote solid code during development, ran black-box and white-box tests, and did code reviews, we still cannot avoid every production issue.

There is no need to be pessimistic about it, though. In Java, the JVM is very solid, and it also gives us plenty of tools to investigate and fix live problems.

# Reloading Classes to Fix Broken Logic
When business logic breaks on a live server, you can fix the class locally, compile a new `.class` file, and upload it to a folder the server can read. Then you call the JVM's `redefineClasses()` method to hot-swap the new class into the running JVM, replacing the old one.

Once the class is replaced, any future calls to its methods run the fixed logic right away.

# Running Local Code on a Live Server
You can use Groovy scripts to run code directly on a live server. Write the Groovy script locally, then execute it through a server endpoint (such as an admin API or a GM command).

This is super handy when you want to inspect live server state and print specific values, or fix corrupted player data directly.

One warning: Groovy scripts demand real care from whoever runs them. They are practically a live cheat engine—pure black magic. Used well, they let you fix player data fast and spot weird server states right away. Used carelessly, you could wipe out a database.

> For sample code on reloading classes and running Groovy scripts, check out my repo: https://github.com/jonathanlin768/JavaHotFix.

# Reloading Game Config Tables
Many zero-downtime hot updates work by reloading game config tables. Sometimes during a release cycle, you can deploy the new code to production first without turning the feature on for players yet. While it is still hidden, designers can tweak balance numbers or adjust event start times to control when the feature goes live.

If reloading config tables can turn a feature on, it can also turn a feature off. Create a system feature table that lists each feature ID along with a force-disable flag. In your code, if a feature ID is disabled, block any further execution.

That way, if something goes wrong in production—like a new mode getting stuck or rewards being exploited—you can shut off that feature ID right away so no more players trigger the bug.

# Logging
Everyone knows you should write logs, but which logs are actually useful? Different projects have different answers. Still, good logging is essential—no doubt about it.

In my experience, you should always log these cases:
1. Log a `warning` when a config table has bad data. During development, designers test their own tables and often enter wrong numbers without realizing it. Logging these catches config mistakes fast.
2. Log an `error` when impossible logic gets hit. If a code path should never be reached during normal gameplay—or might even save bad state—always log it. For example, if a game mode requires a party, and a solo player sends a request to enter it, something already went wrong earlier, so log it.
3. Log `info` at key steps for features that players keep reporting bugs on. For example, if reward delivery fails after a match, log each stage of the reward flow so you can see exactly which step broke.
4. Log core player actions. You can use `info` logs or a separate behavior log pipeline (player actions generate a lot of volume, so writing everything to local log files gets huge; sending them via a message queue to a data warehouse works better). Examples include map transfers in MMOs or battle logs in SLGs.

When you should skip logging:
1. Normal validation failures that already return a clear error message to the client. For example, if a player doesn't have enough currency to buy an item and the client already gets a clear error message, logging an error on the server adds little value.
2. Avoid logging inside heavily shared core utility code—or at least add strict conditions. Shared code gets called by many major features, so unconditional logs will flood your log files and make debugging harder.

**When should you use `info`, `warning`, or `error`?**
Again, every project has its own rules.

My rule of thumb is simple: use `info` to observe normal player and server state; use `warning` when something looks abnormal but does not stop the player from playing; use `error` when hitting that line means something is definitely broken.

**Always check internal server logs before a release.**
When a release moves into QA testing, do not assume everything is fine just because testers didn't file bugs. Check the internal server logs, especially any new log lines. Anything showing up in internal logs will show up in production—and anything that happens in production can be reproduced internally.

Finally, don't worry too much about logging too much. Not having enough logs to find the root cause is much worse.

# Monitoring Server Health
For a few days after a release goes live and new features open up, make a habit of watching production CPU and memory usage. Even if you don't have Grafana set up, you can SSH into the server and check with basic Linux commands. If CPU spikes or memory runs low, raise the issue early so the team can investigate and fix it quickly.

This is a great habit because players don't report every problem. They might shrug off minor lag, while under the hood that hidden issue could be putting the whole server at risk.

# Tracking Down Production Bugs
Everything above is about preventing and fixing live issues. Actually tracking down the root cause of a live bug, however, is the hardest part of server development.

It is hard because:
1. You often cannot reproduce the exact scenario the player ran into.
2. A player's report describes what they *think* happened, which may not be what actually broke on the server.
3. Bugs can happen when multiple systems collide under very narrow conditions.

After hours of digging, you often find that the fix is fewer than 10 lines of code. It sounds funny, yet it happens all the time.

Looking back, though, I have realized that every live bug can be found—it is only a matter of time. What really gets in our way is our own mindset.

## Believe That the Bug Can Always Be Found
Computer science is a young field. We are not dealing with something as mysterious and unsolved as the double-slit experiment in physics (okay, if you want to argue about an ultra-rare cosmic-ray bit flip, I give up). Game server setups are built by regular humans like you and me, and the game logic is written by our own team. Every bug has a reason and can be tracked down.

While debugging, hold onto one belief:

**"Every problem will be solved."**

When debugging a live issue, don't be afraid of the bug, and don't be afraid of people pressuring you. Programmers often have a perfectionist streak—we think everything should be under control because we wrote every line ourselves. That doesn't mean the code won't break. Bugs are normal. Hitting a bug does not mean you are bad at your job; it just means there is something new to learn. Don't let outside pressure rattle you—you are the one in front of the screen facing the problem head-on. Stay calm, focus on the bug, follow the clues like a detective, and every problem will be solved.

## Read the Player Report, Then Check the Logs
When a player reports a bug, use their description to identify the feature involved—but don't jump straight into the feature's code right away. That is like looking for a needle in a haystack. Instead, use the feature name and timestamp to search the logs. Check what actions the player took before and after the issue, what items they spent or gained, what other modes they played, and whether any suspicious error logs appeared during that window.

At the same time, make sure you understand the rules of the feature itself—its timers, states, and flow. Combine the logs with the feature rules to reconstruct what actually happened to the player.

## Reproduce the Player's Environment
If possible, export the affected player's data into your local server so you can test freely. Getting snapshots from both before and after the bug is even better. Even without their exact data, recreate their setup in an internal environment using their video clip and the server logs. Playing through it yourself almost always gives you new clues. If you truly cannot reproduce it locally, run a script on the live server to print the player's current state—even their current state is useful, since players often have their own way of triggering the bug again.

## Separate "What Actually Happened" From "Guesses About Why"
When a big or tricky bug hits production, you will hear a lot of noise from everyone around you. Their ideas aren't always wrong, but they often have nothing to do with the actual issue at hand. Focus on the facts of the bug you need to fix. People who know the game well—but haven't read the code—will throw out plenty of guesses. Stay rational, filter those guesses, and test each claim carefully.

## If You Still Can't Find It, Add Diagnostic Logs
If checking player actions, copying player data locally, recreating the scenario, and discussing with the team still don't turn up the cause, add dedicated diagnostic logs.

Diagnostic logs usually serve two goals:
1. Confirm whether key code paths are actually being reached.
2. Check whether the player's state is valid at a specific point in execution.

Pack as much detail into these logs as you can. If you need to log multiple lines, join them into a single string with `StringBuilder` and print them in one log call, so your log collector doesn't split them into disconnected fragments.

You can even scope these detailed logs to one specific player—including full stack traces—while they play.
