---
title: "Working With MongoDB in Spring Boot: Basic Queries, Updates, and Complex Operations"
date: 2020-05-19T12:41:37+08:00
draft: false
categories: ["Tech"]
---

## Single-Condition Query
Use `BasicDBObject` to build a query filter:
```java
    List<AbstractMongoEntity> list = Lists.newArrayList();
        // Build query filter
        BasicDBObject cond1 = new BasicDBObject();
        cond1.append("_id", new ObjectId("5de39f20684014f1d8b8fa37"));
        FindIterable<Document> findIterable = 
        // Execute query
        mongoTemplate.getCollection("crawler_cjwt").find(cond1);
        // Collect query results
        MongoCursor<Document> cursor = findIterable.iterator();
        Document document = null;
        CjwtMongoEntity question = null;
        while (cursor.hasNext()) {
            document = cursor.next();
            // Use MongoConverter to map the document to a Java bean
            question = mongoConverter.read(CjwtMongoEntity.class, document);
            list.add(question);
        }
        System.out.println(question);
        cursor.close();
```
The query returns a cursor, so we iterate through it, convert each document, and add it to a list.
Equivalent Mongo shell query:

```bash
db.crawler_cjwt.find({'_id':new ObjectId("5de39f20684014f1d8b8fa37")})
```
<!--more-->
## Query All Documents in a Collection
```java
        List<FgcxMongoEntity> list = Lists.newArrayList();
        // Calling find() with no arguments returns all documents
        FindIterable<Document> findIterable = crawlMongoTemplate.getCollection("fgcx").find();

        MongoCursor<Document> cursor = findIterable.iterator();
        FgcxMongoEntity question = null;
        while (cursor.hasNext()) {
            question = mongoConverter.read(FgcxMongoEntity.class, cursor.next());
            list.add(question);
        }
        cursor.close();
```

## Multi-Condition Query

```java
  String cityClassifyId = "b2c7147e804b48f8af562fbe1f1c32f6";
        // Fetch province and city names
        IndustryRepoClassify cityClassify = industryRepoClassifyMapper.selectByPrimaryKey(cityClassifyId);
        IndustryRepoClassify provinceClassify = industryRepoClassifyMapper.selectByPrimaryKey(cityClassify.getParentId());
        IndustryRepoClassify bsznClassify = industryRepoClassifyMapper.selectByPrimaryKey(provinceClassify.getParentId());
        // Get the collection
        MongoCollection<Document> collection = mongoTemplate.getCollection("bszn");
        // Build BasicDBObject filter
        BasicDBObject filterCondition = new BasicDBObject();
        filterCondition.append("province.value", provinceClassify.getClassifyName());
        filterCondition.append("city.value", cityClassify.getClassifyName());
        // Execute query
        FindIterable<Document> findIterable = collection.find(filterCondition);
        List<Document> res = (List<Document>) findIterable;
```
Equivalent Mongo shell query:

```bash
db.bszn.find({$and:[{'province.value': 'SomeProvince'}, {'city.value': 'SomeCity'}]})
```

## `$in` Query

```java
 List<String> idList = Arrays.asList("5a08fea2704f44dda6e3d0a25d89014a", "96e71f036fa74bceac41130902f8d2be");
        BasicDBObject query = new BasicDBObject();
        BasicDBList conditionList = new BasicDBList();
        for (String id : idList) {
            conditionList.add(id);
        }
        // Use "$in" as the operator key and the list above as its value
        query.put("classify_id", new BasicDBObject("$in", conditionList));
        FindIterable<Document> findIterable = mongoTemplate.getCollection("crawler_classify").find(query);
        MongoCursor<Document> cursor = findIterable.iterator();
        IndustryRepoClassify question = null;
        List<IndustryRepoClassify> list = Lists.newArrayList();
        while (cursor.hasNext()) {
            question = mongoConverter.read(IndustryRepoClassify.class, cursor.next());
            list.add(question);
        }
        cursor.close();
```
Equivalent Mongo shell query:

```bash
db.crawler_classify.find({'classify_id': 
{$in:['5a08fea2704f44dda6e3d0a25d89014a', '96e71f036fa74bceac41130902f8d2be']}})
```

## Updating a Field

```java
    Bson filter = new BasicDBObject().append("_id", new ObjectId("5def5b6d5f090d15618df344"));
    BasicDBObject set = new BasicDBObject();
    set.append("kobe.value","33,");
    Bson update =  new Document("$set",set);
    crawlMongoTemplate.getCollection("test").updateOne(filter, update);
```
Equivalent Mongo shell command:

```bash
db.test.update({'_id': new ObjectId("5def5b6d5f090d15618df344")}, {$set:{'kobe.value':'33,'}},{})
```

## Tips for Defining Java Beans Mapped to MongoDB Documents

```java
import com.alibaba.fastjson.JSONObject;
import com.google.common.collect.Lists;
import lombok.*;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.core.mapping.Field;
import java.util.List;
import java.util.Map;

/**
 * @Date: 2019/12/11 17:37
 */
@Data
@Getter
@Setter
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class CjwtMongoEntity {
    /**
     * MongoDB document ID
     */
    private ObjectId id;
    /**
     * URL
     */
    @Field
    private Map url;
    /**
     * Data source
     */
    @Field
    private Map source;
    /**
     * Crawl timestamp
     */
    @Field
    private Map time;
    /**
     * Batch number
     */
    @Field("batch_number")
    private Map batchNumber;
    /**
     * Province
     */
    @Field
    private Map province;
    /**
     * Origin: manual = "artificial", scraper = "crawler"
     */
    @Field("data_source")
    private Map dataSource;
}

```
Two things to keep in mind:
1. Define `id` directly as `ObjectId`.
2. Make sure the other fields match the keys in the MongoDB document. If a Java field name differs from the document key, pass the exact MongoDB key name into `@Field("...")`.
