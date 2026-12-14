---
title: "xiaodisec 017：信息打点 - 语言框架、开发组件"
titleEn: "XiaoDi Security 017: Recon - Language Frameworks, Development Components"
date: 2026-12-13
posted: 2026-12-14
tags: ["Cybersecurity", "Learning Notes"]
description: "识别网站用的开发框架和组件：Wappalyzer、响应头和 Cookie 特征，以及 Fastjson、Shiro、Struts2、Spring Boot、Solr 的判断方法。"
---

<span class="post-note"><span class="i18n" data-lang="zh">课程为小迪安全官方 2024 年上传，本文为个人学习笔记。</span><span class="i18n" data-lang="en">Course published by XiaoDi Security in 2024. These are my personal study notes.</span></span>

# 0. 前置知识：源码的组成

源码的组成分三个方向

web架构
1. 最简单最入门的开发模型（功能代码全部手写）
2. 结合开发框架的开发模型（以框架为核心实现功能）
   - 第三方或者团队的开发的封装代码框架，一般内置的过滤机制（框架漏洞）
3. 结合开发框架➕组件模型（以框架为核心，组件为辅实现）
   - 第三方或者团队的开发的封装代码框架，一般内置的过滤机制（框架和组件漏洞）

# 1. 识别一个网站是用什么框架的

## 1.1 使用工具Wappalyzer

![](../../assets/posts/xiaodi-security-017/Screenshot-2026-12-13-at-7.26.46-pm.png)

## 1.2 查看响应头特征

打开浏览器开发者工具 → **网络（Network）** → 点开一个请求 → **标头（Headers）** → **响应标头（Response Headers）**，找 `set-cookie`。只有服务器在那次响应里设置或更新 Cookie 时，才会看到这一行。

### Python-开发框架-Django&Flask

**Django**
1. 识别插件
2. Set-Cookie:expires=

**Flask**
1. 识别插件
2. Set-Cookie:expires=

### PHP-开发框架-ThinkPHP&Laravel&Yii

**ThinkPHP:**

0. 识别插件
1. X-Powered-By: ThinkPHP
2. CMS识别到源码体系TP开发

**Laravel:**
1. 识别插件
2. Set-Cookie中特征的格式

**Yii:**
1. 识别插件
2. Set-Cookie中特征的格式

![](../../assets/posts/xiaodi-security-017/Screenshot-2026-12-13-at-7.29.49-pm.png)
⬆️ 使用ThinkPHP

# 2. Java-框架组件-Fastjson&Shiro&Solr&Spring

52类 110个主流Java==组件==和==框架==介绍:
https://blog.csdn.net/agonie201218/article/details/125300729

## 2.1 Fastjson/Jackson

在提交JSON数据包中修改测试：
- Fastjson组件会把01解析成1
- Jackson组件在解析01时会抛出异常

https://forum.butian.net/share/1679
https://www.iculture.cc/forum-post/24115.html

Java对象转换JSON自己写很麻烦，一般都使用Fastjson组件

![](../../assets/posts/xiaodi-security-017/Screenshot-2026-12-13-at-11.40.29-pm.png)

## 2.2 Shiro

Shiro - 身份验证 用于登录
- 请求包的cookie中存在rememberMe字段。
- 返回包中存在set-Cookie: rememberMe=deleteMe。
- 请求包中存在rememberMe=x时，响应包中存在rememberMe=deleteMe。
- 有时候服务器不会主动返回rememberMe=deleteMe，直接发包即可，将Cookie内容改为rememberMe=1，若响应包有rememberMe=deleteMe，则基本可以确定网站apache shiro搭建的。

![](../../assets/posts/xiaodi-security-017/Screenshot-2026-12-13-at-11.49.17-pm.png)

## 2.3 Struts2

一般使用struts2框架后缀带do或action，可以尝试进行利用

## 2.4 Springboot

1. 通过web应用程序网页标签的小绿叶图标
2. 通过springboot框架默认报错页面

## 2.5 Solr

一般开放8983端口，访问页面也可以探针到

# 3. 总结：后端、前端、组件、框架

## 3.1 后端

CMS: 一般PHP开发居多源码程序（利用源码程序名去搜漏洞情况，源码去下载进行后期的代码审计）

![](../../assets/posts/xiaodi-security-017/Screenshot-2026-12-14-at-12.19.18-am.png)

![](../../assets/posts/xiaodi-security-017/Screenshot-2026-12-14-at-12.19.33-am.png)

## 3.2 前端

js 框架（爬取更多的js从里面筛选URL或敏感泄漏key等）也是可以通过对js代码逻辑进行代码审计

## 3.3 组件

java居多，常见有过安全漏洞组件（shiro solr log4j springboot等）

## 3.4 框架

php java python都有
