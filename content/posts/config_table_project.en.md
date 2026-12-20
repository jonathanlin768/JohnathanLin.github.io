---
title: "Thoughts on Game Server Config Table Design"
date: 2023-12-24T16:15:34+08:00
draft: false
categories: ["Tech"]
---
# Introduction
In game development, config tables are the bridge between game designers and programmers. Designers fill config tables with numbers and parameters to tune features. Programmers load those tables in code and build the gameplay logic around them.

In this post, I compare the config table designs from two projects I have worked on. I won't share any confidential project details—just the technical approaches.
<!--more-->
# Overview of the Two Approaches
First, here is a quick side-by-side comparison:
|Item|Large Mobile SLG|Small Mobile MMO|
|:---|:---------|:---------|
|Designer workflow|Edit in Excel|Edit in Excel|
|Server data format|Convert Excel to CSV|Convert Excel to JSON|
|Storage and loading|Before startup, read CSV into memory, serialize to binary, and write to ZooKeeper; servers load from ZooKeeper on startup|Load JSON directly into memory on startup|
|Hot reload|Update binary files in ZooKeeper; servers subscribe to node changes and reload automatically|Update JSON files manually, then reload them into memory|
|Validation|Run custom validation code after loading CSV to check cross-table logic|None|

## Large Mobile SLG
This was a large distributed mobile SLG with many server processes. Because of its scale, it needed a central configuration store, so it used ZooKeeper to manage all config tables.

### Designer Workflow
Designers edited everything in Excel. Each column defined a Chinese name, an English name, a key/scope tag (marking whether the column was for client, server, or both, and whether it was a key), and a field type (`data` or `text`).

Each table could have at most two keys: one primary key and one secondary key.

For example, suppose an event lets players claim treasure chests. Multiple events can run with different event IDs, and each event has multiple chests. In that table, the primary key is `event_id` and the secondary key is `chest_id`.

### Loading Config Tables
First, a Python script converted the Excel files to CSV, stripping out client-only columns and keeping only server columns. Next, Java code read the CSV files, built Java objects, serialized them into binary files, and uploaded them to a ZooKeeper node.
```mermaid
graph LR
A[Excel Files]-->|Python conversion|B[CSV Files]-->|Java loader|C[ZooKeeper Node]-->|Loaded at server startup|D[In-Memory Objects]
```

At startup, each server loaded the config data from ZooKeeper.

> Later on, designers sometimes edited an Excel file and forgot to export the CSV, leaving Excel and CSV out of sync. Since CSV was only an intermediate step in this pipeline and not the final output, the team also discussed reading Excel directly into memory.

### Hot Reload
After loading configs from ZooKeeper at startup, each server subscribed to change events on the ZooKeeper config node.

Whenever an Excel table changed, running the pipeline uploaded new binary files to ZooKeeper, triggering a node change event. ZooKeeper notified all subscribed servers, and they reloaded the updated configs.

### Validation
After loading CSVs into memory, each table had a matching Java manager class. These managers also ran cross-table checks—for example, verifying that every item ID listed in a reward table actually existed in the item table, and throwing an error if not.

## Small Mobile MMO
This was a smaller mobile MMO with fewer server processes and fewer config tables. It didn't need a config center like ZooKeeper; every server process simply read the same JSON files.

### Designer Workflow
Designers edited tables in Excel. Headers included a Chinese name, an English name, and a type (number or `any`).
Every table had to have a numeric `id` in the first column. Beyond that, there were no strict rules.

### Loading Config Tables
Excel files were converted to JSON, and the server loaded all JSON files at startup.

Programmers usually did not have to write custom parsing code for each table. Since every table had an `id`, all other fields were loaded as Go's `interface{}` into a uniform map structure: `tableName -> id -> row data`. For any single-key table, you could look up a row directly by table name and `id`.

If a table needed more than one key, you could build a custom in-memory structure on top of the default loaded data.

### Hot Reload
After editing an Excel file, designers exported it to JSON and uploaded it to the servers manually. Then an RPC command was sent to the gateway server to trigger a config reload. The gateway notified every server process in the cluster to re-read the JSON files and swap out the in-memory data.

### Validation
There was no upfront config validation. Bad values only surfaced as runtime errors when a feature actually read them.

## Pros and Cons
|Type|Large Mobile SLG|Small Mobile MMO|
|:---|:---------|:---------|
|Pros|(1) Easy hot reloads—publish once to ZooKeeper and every server updates.<br>(2) Upfront validation catches config errors at load time.|(1) Uniform default lookup for every table speeds up development.<br>(2) JSON output is human-readable.|
|Cons|(1) Generated CSV files are hard to read and maintain compared to XML or JSON.<br>(2) Tedious to code—every table needs its own class and predefined relations, which can make things too rigid.<br>(3) One Excel file per table led to way too many Excel files to organize.|(1) No upfront validation; bad data only throws errors at runtime.<br>(2) Hot reloads require manually uploading JSON files to every server and then triggering an RPC reload.<br>(3) Designers have to maintain an extra config file controlling which columns export to client vs. server JSON.|

# Reflections on Config Table Design
Working on both projects—with different designers, different programming languages, and very different architectures—made me think about a few common questions.

## Should Every Value Be Configurable?
In the Java SLG project, the team strongly avoided magic numbers. If a value wouldn't change, leads asked us to put it in an enum or constant. That is totally fine. The issue came when designers weren't sure whether a value might change later. To play it safe, we ended up moving almost every single value into a global config table.

That raises a question: are some values basically never going to change?
Suppose an event has 2 treasure chests, and the UI layout is already designed specifically around 2 chests on screen. Even if you put the chest count in a config table, the designer cannot safely change it anyway. There is no reason to make that value configurable.

You might say: "What if next time the designer wants 3 chests? Then you'd have to change code." True—but the client and UI art would also have to change, and QA would have to retest the whole feature anyway. Updating one hardcoded number on the server adds zero friction to that pipeline: the designer still adds rewards for the third chest, UI artists still redesign the layout, and QA still runs a full test pass. Making the chest count configurable saves nothing—and worse, if a designer changes it without telling the server dev, it just creates a bug for the server team to debug.

## Key Conventions in Config Tables
Let's go back to the event-and-chest example: two events (IDs `1` and `2`), each with three chests (IDs `1`, `2`, and `3`).

### In the SLG Project:
|Event ID|Chest ID|Chest Reward|
|:-----|:----|:------|
|allmainkey|allchildkey|all|
|1|1|xxx|
|1|2|xxx|
|1|3|xxx|
|2|1|xxx|
|2|2|xxx|
|2|3|xxx|

Here, `allmainkey` marks the primary key (`Event ID`) and `allchildkey` marks the secondary key (`Chest ID`). You had to follow this exact format for the CSV export and loader to work.

> If a table ever needed three keys, you were stuck—there was no `allthirdkey` convention.

### In the MMO Project:
|id|Event ID|Chest ID|Chest Reward|
|:--|:---|:-----|:------|
|101|1|1|xxx|
|102|1|2|xxx|
|103|1|3|xxx|
|201|2|1|xxx|
|202|2|2|xxx|
|203|2|3|xxx|

Logically, this table only has one key: `id`, generated as `Event ID * 100 + Chest ID`. As long as event and chest pairs don't collide, `id` stays unique. And if you ever need three keys, you just add another logical ID column and adjust the `id` formula.

The SLG project locked every table into at most two fixed keys, forcing awkward workarounds. The MMO project focused on logical structure and was much more flexible in practice.

## Should Config Tables Have Comments?
Short answer: yes, config fields need comments—but not inside the Excel table itself.

Designers constantly tweak tables to tune gameplay, and table structures or field meanings change during discussions with programmers. Since designers don't write the code that reads the table, they don't always have a clear picture of how every value is used. When requirements change, code gets refactored, or bugs pop up during QA, everyone rushes to finish the feature and forgets to update the comment sheet in Excel. Soon, the Excel comments no longer match reality.

In the end, when we debug how a config value works, we always look at the code. So comments in code are far more reliable than comments in spreadsheets.

## Who Should Design Config Tables: Programmers or Designers?
Most of the time, designers should design them. The person designing the feature knows best which numbers need tuning, so the table should be built around those numbers.

There is an exception: when updating or expanding an older feature that the designer doesn't fully know, they might accidentally create duplicate tables or awkwardly stretch an old table in ways that confuse programmers. In that case, programmers should listen carefully to the goal, review how the old feature works, and work with the designer to plan a clean table structure—sometimes taking the lead on designing the table themselves.

# Summary
Config tables are essential in game development, and so far nothing beats Excel for editing them—designers can use formulas to balance numbers easily. On the server side, though, every step after Excel matters: loading speed, error prevention, smooth hot reloads, and maintainable structure.

Here are my main takeaways:
1. Keep at most one intermediate artifact between Excel and server memory. In the SLG project, having both `Excel -> CSV` and `CSV -> binary` meant every load error required checking both Excel and CSV.
2. Hot reload should only take two steps: package and upload. Package Excel into the final server-ready format, upload it to ZooKeeper or another config center, and let the config center notify servers automatically—never rely on manual uploads and manual reload commands.
3. Give every table a single unique key, while allowing multiple logical ID columns. That preserves multi-key flexibility and lets client and server refer to any row by one unique ID.
4. Skip verbose comment sheets in Excel. Use short, clear column names in the spreadsheet, and document any special usage (like enum values or dividing by 100 for percentages) directly in the code where the field is read.
5. Let designers take the first pass at designing config tables—they don't need to polish every detail, just list all the fields they expect to tune. That gives programmers a much clearer picture of what the designer is really aiming for.
