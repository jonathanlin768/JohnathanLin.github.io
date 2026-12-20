---
title: "Game Server Dev Notes (1): Preventing Item Exploits"
date: 2025-02-16T17:30:14+08:00
draft: false
categories: ["Tech", "Game Server Dev"]
---
# Preface
In years of game server development, most of the daily work looks like "translating" game designers' requirements into server code. In practice, though, the job requires far more rigor than just getting a feature to work.

Some things you have to watch out for right from the start: always validate client parameters; deduct costs first, update state next, and grant rewards last to stop players from farming exploits. Doing these basics keeps client behavior under the server's control.

Other problems show up over long-running projects when multiple features tangle together. A feature you write today might interact with one from early last year, under rare, deeply hidden conditions. These bugs rarely stop the server from booting, but they can open up logic loopholes. They are hard to predict while coding and usually surface during manual QA or load testing when you inspect error logs.

Then there are requirements that are too complex or change too fast for programmers to keep up with the designer's thinking. That tests your communication skills—specifically, your ability to uncover the designer's *core* goal. What a designer wants is not always what they say, and what they need is not always what they actually tell you. Your code needs room to flex, and you need to anticipate the effect they are really aiming for. Playing different kinds of games yourself also helps you think on the same wavelength as designers.

This series collects some of the lessons I have picked up over years of building game servers, written down in my spare time.

# Preventing Item Exploits
Other than server crashes, the biggest nightmare in an online game is players claiming items infinitely—commonly called item duping or reward exploits. Granting items itself is usually basic code and rarely breaks. The real trouble almost always lies in the business-logic checks *before* granting the items.

If your checks leave gaps, players can grab items without paying the right cost, which wrecks the game's economy. It is like someone finding a way to shoplift for free with zero consequences—soon nobody wants to work for anything.

## The Golden Rule: Validate -> Deduct Cost -> Update State -> Grant Reward
No matter what, always follow this exact order: **Validate -> Deduct Cost -> Update State -> Grant Reward**.

Everyone agrees validation comes first, but not everyone agrees on the order of the next three steps. If you use database transactions and locks, you can open a transaction, lock the core objects, check costs and rewards, and commit everything together. In game servers, however, a tiny chance of mismatch on costs or rewards is acceptable (since ops can compensate or claw back items later), while server performance comes first. Paying the cost of transactions and locks every time a player buys an item from the shop or clears a stage would crush server throughput.

So without transactions and locks, out of deducting cost, updating state, and granting rewards, we prefer letting the player take the risk if something crashes mid-way: deduct the cost first, then update the state so the next request sees the updated condition, and only grant the reward last.

## After-the-Fact Safety Net: Complete Item Source/Sink Logs
Every item a player spends or gains must be logged. Beyond the basics—player info, item info, and quantity changed—each log should include at least two more fields: a log reason enum (a number, so it can be indexed in the database) and detail context (a string recording the related event and IDs, such as the dungeon ID cleared or shop item ID purchased). That way, if an exploit does happen, you can quickly trace exactly how many items were exploited.

Ideally, never delete these logs. Use a big-data storage system built to handle huge volumes of structured log data.

## Prevention: Getting the State Update Right Matters Most
Almost every item exploit happens because a state flag was not updated properly. Most careful developers remember to update the state.

There is a sneakier bug, though: updating the *wrong* state—not the one this feature actually checks. This happens most often when you copy code from another feature and miss a detail while editing it.

## Prevention: Double-Check Your Item Log Fields
Always verify that your item source/sink logs pass the right reason enum and context fields. This is super easy to overlook. Even when you self-test and see items deducted and added properly in-game, you won't notice wrong log metadata unless you inspect the logs directly.

## Prevention: Self-Test Every Line You Can
Nobody understands your code better than you—not even a careful lead doing your code review. Never cross your fingers and hope for the best. Whenever you can self-test, click through it one more time and step through it with a debugger. It takes very little time, and it catches mistakes fast.
