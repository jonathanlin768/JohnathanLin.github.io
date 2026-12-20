---
title: "Connecting Python to MongoDB and Oracle in Practice"
date: 2020-02-09T17:06:29+08:00
lastmod: 2026-12-13T00:03:25+08:00
draft: false
categories: ["Tech"]
---

## Connecting Python to MongoDB
### Installation

First, install `pymongo` using `pip`.
<!--more-->
#### MongoDB Helper Module

Here is the MongoDB helper module I wrote:
```python
#!/usr/bin/env python
# -*- coding: utf-8 -*-
# @Time    : 2019/12/23 14:02
"""
MongoDB data access helper module
"""

import os

import pymongo

from utils.configReader import read_mongo_config

# Set encoding
os.environ['NLS_LANG'] = 'SIMPLIFIED CHINESE_CHINA.UTF8'


def get_mongodb_collection(collection):
    """
    Get a MongoDB collection using settings from the config file
    :param collection: collection name
    :return: Collection object
    """
    mongo_config = read_mongo_config()
    client = pymongo.MongoClient(mongo_config['client'])
    db = client[mongo_config['database']]
    if mongo_config['auth'] == 'True' or mongo_config['auth'] == 'true':
        db.authenticate(mongo_config['username'], mongo_config['password'])
    col = db[collection]
    return col


def insert_data(collection, document):
    """
    Insert a single document into MongoDB
    :param collection: target collection name
    :param document: document dict
    """
    col = get_mongodb_collection(collection)
    col.insert_one(document)


def insert_data_list(collection, document_list):
    """
    Insert multiple documents into MongoDB
    :param collection: target collection name
    :param document_list: list of document dicts
    """
    col = get_mongodb_collection(collection)
    col.insert_many(document_list)


def get_children_classify_id(parent_id):
    """
    Fetch all descendant nodes
    :param parent_id: parent node ID
    :return: list of descendant classify_ids
    """
    col = get_mongodb_collection('crawler_classify')
    res = col.aggregate([
        {'$match': {'classify_id': parent_id}},
        {'$graphLookup': {'from': 'crawler_classify', 'startWith': '$classify_id', 'connectFromField': 'classify_id',
                          'connectToField': 'parent_id', 'as': 'son'}}
    ])
    res_list = []
    for doc in res:
        res_list.append(doc)
    if len(res_list) == 0 or len(res_list[0]['son']) == 0:
        return []
    else:
        return [classify['classify_id'] for classify in res_list[0]['son']]


def get_document_by_condition(collection, key, value):
    """
    Find matching documents by a single key-value condition
    :param collection: collection name
    :param key: field name
    :param value: field value
    :return: list of matching documents
    """
    col = get_mongodb_collection(collection)
    res = col.find({key: value})
    res_list = []
    for doc in res:
        res_list.append(doc)
    return res_list


def update_document(collection, condition_key, condition_value, updated_key, new_value):
    """
    Update a document field
    """
    col = get_mongodb_collection(collection)
    col.update({condition_key: condition_value}, {'$set': {updated_key: new_value}})


def get_document_by_condition_list(collection, condition_list):
    """
    Find documents matching multiple AND conditions
    :param collection: collection name
    :param condition_list: list of {key: value} dicts
    :return: list of matching documents
    """
    col = get_mongodb_collection(collection)
    res = col.find({'$and': condition_list})
    res_list = []
    for doc in res:
        res_list.append(doc)
    return res_list


def remove_document(collection, condition_list):
    """
    Remove documents matching multiple AND conditions
    """
    col = get_mongodb_collection(collection)
    col.remove({'$and': condition_list})


def update_document_condition_list_and_new_value_obj(collection, condition_list, new_value_obj):
    """
    Update documents matching multiple AND conditions with a dict of new values
    """
    col = get_mongodb_collection(collection)
    col.update({'$and': condition_list}, {'$set': new_value_obj})
```

#### Config File
The config file looks like this:
```config
[CONFIG]
client=mongodb://localhost:27017/
auth=False
username=xxx
password=xxx
database=yyy
```

#### Getting a Collection
Take `get_mongodb_collection(collection)` as an example:

```python
def get_mongodb_collection(collection):
    """
    Get a MongoDB collection using settings from the config file
    :param collection: collection name
    :return: Collection object
    """
    mongo_config = read_mongo_config()
    client = pymongo.MongoClient(mongo_config['client'])
    db = client[mongo_config['database']]
    if mongo_config['auth'] == 'True' or mongo_config['auth'] == 'true':
        db.authenticate(mongo_config['username'], mongo_config['password'])
    col = db[collection]
    return col
```

First, pass the MongoDB server URI (the `client` field from the config file) into `pymongo.MongoClient()`.

Next, select a database with `client['db_name']`. If the database requires authentication, call `db.authenticate(username, password)`.

Finally, grab the collection with `db['collection_name']` and start querying.

#### Usage Notes
Using MongoDB in Python feels almost identical to writing Mongo shell scripts, with small differences—for example, operators like `'$and'` must be quoted strings.

## Connecting Python to Oracle
Install `cx-Oracle` with `pip` (watch out for look-alike package names—make sure it has a hyphen and a capital `O`).

Here is an example I wrote for querying Oracle in Python:
```python
import cx_Oracle

from utils.dataOperator import insert_data


def start():
    conn = cx_Oracle.connect('oracle_user/oracle_password@host_ip:port/service_name')
    parent_id = '6c9da9e2b17b4e1da967f2fdfa05d89a'
    sql = 'select * from some_table start with CLASSIFY_ID = \'' + parent_id + '\'connect by prior classify_id = parent_id order by seq'
    cur = conn.cursor()
    cur.execute(sql)
    result_list = cur.fetchall()
    for result in result_list:
        res_obj = {}
        res_obj['classify_id'] = str(result[0])
        # More processing...
        # omitted here
        insert_data('db_name', 'collection_name', res_obj)
```
Call `cx_Oracle.connect()` (note the underscore in the import name) with the Oracle connection string.

Then create a `cursor`, execute your SQL query, and call `fetchall()` to retrieve the rows.

One thing to watch out for when reading rows:
If `CLASSIFY_ID` is the first column returned by the SQL query, then `result[0]` holds that column's value for the current row. Keep track of your column positions carefully.
