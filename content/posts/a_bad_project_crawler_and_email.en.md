---
title: "A Scrapped Project: Auto-Scraping Updates and Emailing Them to Myself"
date: 2020-02-09T17:21:03+08:00
draft: false
categories: ["Tech"]
---

This is a Python project.

It uses web scraping and SMTP email sending.
<!--more-->
Here is the code:
```python
#!/usr/bin/env python
# -*- coding: utf-8 -*-
# @Time    : 2020/2/5 22:49
# @Author  : Johnathan Lin
import time
import requests
import random
import json
import re
from bs4 import BeautifulSoup
import smtplib
from email.mime.text import MIMEText
from email.header import Header
from urllib.parse import urljoin
from bs4.element import NavigableString

# Third-party SMTP server settings
mail_host = "smtp.163.com"  # SMTP host
mail_user = "your-email"  # username
mail_pass = "your-password"  # auth code / password

# Sender and receivers
sender = 'your-email'  # sending to yourself is fine
receivers = ['your-email']  # recipient email(s), e.g., QQ Mail or others

# Request headers
headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/77.0.3865.90 Safari/537.36'
}


def send_mail(date, msg):
    """
    Send an HTML email
    :param date: date string
    :param msg: HTML content
    """
    mail_msg = msg
    message = MIMEText(mail_msg, 'html', 'utf-8')
    message['From'] = Header("My Sender Email", 'utf-8')
    message['To'] = Header("My Receiver Email", 'utf-8')

    subject = date + ' ' + 'XXXXXXX Update'
    message['Subject'] = Header(subject, 'utf-8')

    try:
        smtpObj = smtplib.SMTP()
        smtpObj.connect(mail_host, 25)  # port 25 for SMTP
        smtpObj.login(mail_user, mail_pass)
        smtpObj.sendmail(sender, receivers, message.as_string())
        print("Email sent successfully")
    except smtplib.SMTPException as e:
        print("Error: failed to send email")
        print(repr(e))


def regular_res(res):
    """
    Fix malformed JSON into valid JSON
    :param res: raw response string
    :return: valid JSON string
    """
    res = re.sub(r'\n', '', res)
    res = re.sub(r'\t', '', res)
    res = re.sub(r'chnldesc', '\"chnldesc\"', res)
    res = re.sub(r'recordCount', '\"recordCount\"', res)
    res = re.sub(r'docs', '\"docs\"', res)
    res = re.sub(r'docid', '\"docid\"', res)
    res = re.sub(r'title', '\"title\"', res)
    res = re.sub(r'url', '\"url\"', res)
    res = re.sub(r'time ', '\"time\"', res)
    return res


def crawl_data(date):
    """
    Fetch document list and check for today's entry
    :param date: target date string
    :return: target page URL
    """
    url = 'http://xxxxxxxxxx?r=' + str(random.random())
    response = requests.get(url, headers=headers)
    res = str(response.content, encoding='utf-8')
    response.close()
    res = regular_res(res)
    json_obj = json.loads(res)
    for doc in json_obj['docs']:
        if doc['title'] == 'XXXXXXXX Update' and doc['time'] == date:
            return doc['url']
    return ''


def timestamp_to_date(timestamp):
    """
    Convert timestamp to YYYY-MM-DD
    """
    return time.strftime(time.strftime("%Y-%m-%d", time.localtime(timestamp)))


def crawl_content(res_url):
    response = requests.get(res_url, headers=headers)
    html = str(response.content, encoding='utf-8')
    response.close()
    html_content = BeautifulSoup(html, 'lxml')
    news_content = ''
    news_block = html_content.select('div.TRS_Editor')[0]
    [s.extract() for s in html_content.select('style')]
    [s.extract() for s in html_content.select('script')]
    for block in news_block.contents:
        if not isinstance(block, NavigableString):
            del block['style']
            del block['class']
            del block['align']
            # print(block.name)
            if block.name == 'a':
                block['href'] = urljoin(res_url, block['href'])
            if block.name == 'h2' or block.get_text().strip() == '':
                continue
        news_content += str(block).replace('\r', '').replace('\n', '').replace('\t', '').strip()
    return news_content


if __name__ == '__main__':
    # Timestamp for Feb 6
    timestamp = 1580918400
    while (True):
        # Poll every 60 seconds
        time.sleep(60)
        # Get next date string
        date = timestamp_to_date(timestamp)
        # Look for target URL
        res_url = crawl_data(date)
        if res_url == '':
            continue
        # Fetch page content
        news_content = crawl_content(res_url)
        # Send email
        send_mail(date, news_content)
        # Move to the next day
        timestamp += 86400
        # Stop after Feb 9
        if timestamp == 1581264000:
            break
```
Using the NetEase Mail app, I received the emails right away.

I also tested QQ Mail, which flagged my email as spam and bounced it back.

Test result:
![](/images/crawler_email_example.jpg)
(After finishing this and hitting rate limits, it felt a bit tasteless given the topic, so I redacted the names.)

After local testing passed, I deployed it on a server and ran it in the background with:
```shell
nohup python3 main.py &
```
I thought everything was set, but after running for just a short while it threw an error:
```
ConnectionResetError: [Errno 104] Connection reset by peer
```
The remote server closed my connection.

Looking it up online, this usually happens when you send requests too often and the server drops your connection.

Still, one request per minute is not even that fast.

Of course, I could have added a retry loop to keep going after connection errors, like this:
```python
def request_while_response(url, type, headers, data, open_proxy, sleep_time):
    """
    Retry requests to work around 10054 / timeout errors until one succeeds
    :param url: request URL
    :param type: HTTP method (get or post)
    :param headers: request headers
    :param data: request payload
    :param open_proxy: whether to use a proxy
    :return: response text
    """
    r = ''
    while True:
        try:
            # request() is a custom wrapper around the requests library
            r = request(url, type, headers, data, open_proxy)
        except (requests.exceptions.SSLError, requests.exceptions.ConnectionError, requests.exceptions.ReadTimeout) as e:
            if 'bad handshake' in str(e) or '10054' in str(e) or 'Read timed out' in str(e):
                time.sleep(sleep_time)
                continue  # retry
            else:
                raise Exception(e)  # re-raise other exceptions
        break  # exit loop on success
    return r
```
In the end, it felt a bit sketchy, so I just dropped the project.
