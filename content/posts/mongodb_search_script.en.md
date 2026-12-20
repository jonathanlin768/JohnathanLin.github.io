---
title: "Common MongoDB Query Cheat Sheet"
date: 2020-02-09T16:36:27+08:00
draft: false
---

## Basic CRUD Operations
### Single-Condition Query
```
db.xxx.find({'city.value':'Shenzhen'})
```
Sample JSON document structure:
```json
{
    ...
    "city": {
        "chinese": "City",
        "value": "Shenzhen"
    }
 
}
```

Use dot notation (`key.key`) to match nested fields.
<!--more-->
### AND Query
```
db.xxx.find({$and:[{'city.value':'Shenzhen'},{'status': 'finished'}]})
```

#### MongoDB `GROUP BY` and `HAVING`
```javascript
db.xxx.aggregate(
    {
        $match: {
            'city.value':'Maanshan'
        }
    },
    {
        $group : {
            _id : "$service",
            num_tutorial : {
                $sum : 1
            }
        }
    },
    {
        $match:{
            num_tutorial:{
                $gt:1
            }
        }
    }
)
```
`$group` specifies which field to group by, and `num_tutorial` counts each group so the second `$match` can filter it (like `HAVING`).
`$gt`: greater than.

### Delete Documents
```
db.xxx.remove({'city.value':'Ili'})
```

### Delete Duplicate Documents
Remove duplicates based on a field while keeping the first matching document:
```javascript
db.xxx.aggregate(
    {
        $match:{
            'city.value':'xxx'
        }
    },
    {
        $group : {
            _id : "$service", 
            num_tutorial : {
                $sum : 1
            },
            dups:{
                $addToSet:'$_id'
            }
        }
    },
    {
        $match:{
            num_tutorial:{
                $gt:1
            }
        }
    }).forEach(doc2=>{
        doc2.dups.shift();
        db.bszn.remove({_id:{$in:doc2.dups}});
    })
```

**Add a field to matching documents**
Set `"status"` to `"finished"`:
```
db.xxx.update({}, {$set:{'status':'finished'}},{multi: true})
```
**Remove a field from matching documents**
Remove the `"status"` field:
```
db.xxx.update({}, {$unset:{'status':''}},{multi: true})
```
**Query by `ObjectId`**
```
db.xxx.find({'_id': new ObjectId('5d7368fb5a32cfe8d8651781')})
```
**Push a value or object into an array**
```javascript
db.xxx.update({'_id': new ObjectId('5d7368fb5a32cfe8d8651781')},
{$push:{'some_field':'value_to_push'}})
```

## Importing and Exporting Data
### Export With `mongodump`
```cmd
mongodump -h 192.168.xx.xxx:xxxxx -u xxxx -p xxx -d xxxxx -c xxx -o W:\xxxxx\dump\someDirectory
```
- `-h`: Server IP and port
- `-u`: Username
- `-p`: Password
- `-d`: Target database
- `-c`: Target collection (omit `-c` to dump all collections in the database)
- `-o`: Output directory

Note: if you hit this error:

```
Failed: error writing data for collection `bigdata_znkf_crawl.fgcx` to disk: error reading collection: 
Failed to parse: { find: "fgcx", skip: 0, snapshot: true, 
$readPreference: { mode: "secondaryPreferred" }, 
$db: "bigdata_znkf_crawl" }. Unrecognized field 'snapshot'.
```

Append this flag:

```
--forceTableScan
```

### Import With `mongorestore`
```
mongorestore -h 192.168.xx.xxx:xxxxx -u xxx -p xxxx -d xx -c xxx W:\xxxxxx.bson
```
You do not need a flag in front of the `.bson` file path—just pass the file path directly at the end.

## Querying Arrays
### Array of Strings
Source: [https://www.jianshu.com/p/cf983a28c2da](https://www.jianshu.com/p/cf983a28c2da)

Use `$all`:
```javascript
db.fruitshop.find({"fruits":{"$all":["apple","banana"]}});
```

### Array of Objects
Source: [https://www.jb51.net/article/126911.htm](https://www.jb51.net/article/126911.htm)

Use `$elemMatch`:
```
{ "qList": { $elemMatch: { "qid": 1, "reorderFlag": 0} } }
```

### Tree Queries (Linked via `parent_id`)
```javascript
db.crawler_classify.aggregate([
    {$match: {'classify_id' : '94ebb480247d42dcb5c99a2ef19550ab'}},
    {$graphLookup : {from: 'crawler_classify', startWith: "$classify_id" , connectFromField: "classify_id", connectToField: "parent_id", as :"son"}}
    ])
```

### Insert a Document
```javascript
db.crawler_classify.insert({
    'xxxx': 'yyyy',
    'zzzz': 'aaa',
    ...
})
```
