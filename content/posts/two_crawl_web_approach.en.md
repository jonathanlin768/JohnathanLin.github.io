---
title: "Two Ways to Scrape Websites: Client-Side vs. Server-Side Rendering"
date: 2019-11-15T23:05:46+08:00
draft: false
categories: ["Tech"]
---
Web scraping is all about collecting data from websites. Websites render their data in two main ways: what I call **frontend (client-side) rendering** and **backend (server-side) rendering**.
<!--more-->
## Frontend Rendering

With frontend rendering, the initial HTML page does not contain the actual data. After the page loads, JavaScript sends extra requests to the server to fetch the data and then renders it into the page.

## Backend Rendering

With backend rendering, the server receives the request, fills the data directly into the HTML on the backend, and sends the complete HTML straight to the browser.

## How to Scrape Each Type

Right now, I don't use heavy scraping frameworks like Scrapy or WebMagic—just Python's `requests`, `json`, and `BeautifulSoup`.

### Scraping Frontend-Rendered Sites

The flow is simple: send an HTTP request with `requests`, parse the response with `json.loads()`, and read the fields you need.

Let's use Douban Movies as an example.

#### 1. Inspect the Page

Target URL:

https://movie.douban.com/explore#!type=movie&tag=%E7%83%AD%E9%97%A8&sort=recommend&page_limit=20&page_start=0

Open Chrome DevTools (`F12`), go to the Network tab, and load the URL:
![](/images/crawl1.png)

Look at the filter bar inside the red box: `All`, `XHR`, `JS`, `CSS`, etc.

Since frontend-rendered pages load data asynchronously, click **XHR**.

Looking through the requests, the third entry contains the movie list data:
![](/images/crawl2.png)

Click **Headers** to see the request details:
![](/images/crawl3.png)
It is a `GET` request, and you can see all its query parameters under **Query String Parameters**.

Here is the matching content on the page:
![](/images/crawl4.png)

#### 2. Test the Endpoint

Just because the browser gets a response doesn't mean your script will—many sites try to block scrapers. Test the endpoint in **Postman** first to see which headers or parameters are actually required so your code stays clean.

(I will cover Postman usage in a future post.)

#### 3. Write the Code
```python
#!/usr/bin/env python
# -*- coding: utf-8 -*-
# @Time    : 2019/11/15 22:11
# @Author  : Johnathan Lin

import requests
import json

if __name__ == '__main__':
    # Always include a User-Agent; add Cookie if the site checks login state
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/77.0.3865.90 Safari/537.36'
    }
    # Request URL
    url = 'https://movie.douban.com/j/search_subjects?type=movie&tag=%E7%83%AD%E9%97%A8&sort=recommend&page_limit=20&page_start=0'
    # Send GET request
    request = requests.get(url, headers=headers)
    json_data = str(request.content, encoding='utf-8')
    # Parse JSON
    json_data_obj = json.loads(json_data)
    for data in json_data_obj['subjects']:
        print(data['title'])
```
Output:
![](/images/crawl5.png)
Make it a habit to always set a `User-Agent` header.

For `GET` requests, parameters go after `?` in the URL. For `POST` requests, pass them in a `data` dictionary.

Let's look at a `POST` example using `http://ent.zdface.com/`.

In DevTools (`F12`), we spot an XHR request:
![](/images/crawl6.png)

Notice it has both **Query String Parameters** (in the URL) and **Form Data** (sent in the `POST` body).

Checking the **Preview** tab confirms it holds the section's articles:
![](/images/crawl7.png)

Matching content on the page:
![](/images/crawl8.png)

Now write the scraper, passing the form fields in `data`:
```python
#!/usr/bin/env python
# -*- coding: utf-8 -*-
# @Time    : 2019/11/15 22:11
# @Author  : Johnathan Lin

import requests
import json


if __name__ == '__main__':
    # Request headers
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/77.0.3865.90 Safari/537.36'
    }
    # POST form data
    data = {
        'last': '0',
        'amount': '20'
    }
    # Request URL
    url = 'http://ent.zdface.com/e/ajax/data.php?classid=12'
    # Send POST request
    request = requests.post(url, data=data, headers=headers)
    json_data = str(request.content, encoding='utf-8')
    # Parse JSON
    json_data_obj = json.loads(json_data)
    for data in json_data_obj:
        print(data['title'])
```
Output:
![](/images/crawl9.png)

## Scraping Backend-Rendered Sites

The flow is still **request -> parse**, except we parse HTML with **BeautifulSoup**.

BeautifulSoup is easy to pick up—reading the official documentation once is plenty.

Docs: https://www.crummy.com/software/BeautifulSoup/bs4/doc/

For this example, I will scrape my own website—scraping myself!
> This post was written when my blog ran on WordPress, so the HTML structure below may no longer apply.

Target URL: `www.windypath.com`

Open `F12`. On backend-rendered sites, just look at the very first document request—the `XHR` tab will be empty:
![](/images/crawl10.png)

It is a `GET` request. Click **Response**:
![](/images/crawl11.png)

Every post is wrapped in an `<article>` tag, with the title and link inside an `<a>` tag under `<h1>`.

While BeautifulSoup has `find()` and `findAll()`, I find `select()` with CSS selectors much cleaner and more flexible.

Note: BeautifulSoup supports several HTML parsers. I use `lxml`, so make sure you install `lxml` alongside `beautifulsoup4`.

Here is the code:
```python
#!/usr/bin/env python
# -*- coding: utf-8 -*-
# @Time    : 2019/11/15 22:11
# @Author  : Johnathan Lin

import requests
import json
from bs4 import BeautifulSoup

if __name__ == '__main__':
    # Request headers
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/77.0.3865.90 Safari/537.36'
    }
    # Request URL
    url = 'http://www.windypath.com/'
    # Send GET request
    request = requests.get(url, headers=headers)
    html = str(request.content, encoding='utf-8')
    # Parse HTML
    html_content = BeautifulSoup(html, 'lxml')
    for article in html_content.select('article'):
        a_tag = article.select('header > h1 > a')[0]
        print('Title: ' + a_tag.get_text().strip() + ', URL: ' + a_tag['href'])
```

Output:
![](/images/crawl12.png)
