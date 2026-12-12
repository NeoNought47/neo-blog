---
title: "xiaodisec 016：信息打点 - CDN绕过、业务部署、漏洞回链、接口探针、全网扫描、反向邮件"
titleEn: "XiaoDi Security 016: Recon - CDN Bypass, Business Deployment, Vulnerability Callbacks, API Lookups, Internet-wide Scanning, Reverse Email"
date: 2026-11-17
posted: 2026-11-17
tags: ["Cybersecurity", "Learning Notes"]
description: "围绕 CDN 真实源站发现，讲解配置差异、hosts 验证、SSRF 回链、邮件头、接口查询和全网扫描等思路。"
---

<span class="post-note"><span class="i18n" data-lang="zh">课程为小迪安全官方 2024 年上传，本文为个人学习笔记。</span><span class="i18n" data-lang="en">Course published by XiaoDi Security in 2024. These are my personal study notes.</span></span>

# 0. 前置知识：CDN 访问流程

1. 传统访问：用户访问域名 → 解析服务器 IP → 访问目标主机
2. 普通 CDN：用户访问域名 → CDN 节点 → 真实服务器 IP → 访问目标主机
3. 带 WAF 的 CDN：用户访问域名 → CDN 节点（WAF）→ 真实服务器 IP → 访问目标主机

# 1. 业务部署：从 CDN 配置找突破口

## 1.1 CDN配置1：加速域名

==加速域名——需要启用加速的域名==

子域名获取真实 IP 失效（加速配置有关系）

[www.xiaodi8.com](http://www.xiaodi8.com) 加速，[bbs.xiaodi8.com](http://bbs.xiaodi8.com) 不加速

bbs这个如果不加速的话就会被找出真实IP

子域名和域名又可能是在同一 IP 或网段
主站和子站可能部署在：
- 同一台服务器，即相同 IP；
- 同一组服务器；
- 同一机房或相邻网段。

所以发现某个未接入 CDN 的子域名后，可以据此判断它是否与主站共用源站。但“同网段”只能作为线索，不能直接证明二者属于同一服务器。

## 1.2 CDN配置2：加速区域

加速区域——需要启用加速的地区

国外访问获取真实 IP：从不同国家或地区查询、访问域名，观察其 DNS 解析结果是否不同。如果某些地区没有进入 CDN 调度，就可能返回源站地址。比如说一个网站开启了中国大陆CDN服务，用一个==伊朗==的服务器访问就会有真实地址。
==但是子域名和主站不在一个服务器也是可能的==

### 超级ping

超级ping：17ce.com
它会从国内外多个地区的探测节点查询或访问同一个域名，比较返回结果，用于CDN配置2。

![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-16-at-5.21.43-pm.png)
⬆️ 这个就是启用了CDN

从结果里能看出几点：

- **不同监测点拿到的 IP 不一样**：11 个监测点返回了 8 个不同的 IP。如果网站没有用 CDN，所有地区解析到的应该都是同一个源站 IP。
- **IP 大多就在监测点附近**：安徽合肥解析到合肥的 IP，广东佛山和东莞都解析到东莞的 `119.147.148.208`，重庆解析到重庆的 IP。这是 CDN 把用户调度到最近的节点。
- **运营商也会对应**：电信的监测点基本拿到电信的 IP，合肥移动拿到的是移动的 IP。
- **调度不一定完全按地理位置**：浙江绍兴、浙江金华和云南昆明都拿到了温州的 `122.228.7.226`，昆明的响应时间也明显更长（43ms）。说明某些地区附近没有节点，或者 CDN 有自己的调度策略。

所以这些 IP 都是 CDN 节点，不是真实 IP。如果某个地区返回的 IP 和其他地区都不一样，而且不像 CDN 节点，那它才可能是源站地址。

## 1.3 CDN配置3：加速类型

加速类型——需要启用加速的资源

- **加速类型**
    CDN 可以只代理特定业务或资源，例如：
    - 静态文件、图片和视频；
    - 动态网页；
    - 下载业务；
    - API 或全站内容。
    如果某类资源或某个端口没有经过 CDN，它仍可能直接连接源站。

- **证书**
    HTTPS 网站接入 CDN 时，CDN 边缘节点通常需要配置对应域名的 TLS/SSL 证书，才能代表该域名与用户建立 HTTPS 连接。证书本身通常不会直接显示源站 IP，但证书中的域名信息、历史证书记录等可能提供关联域名线索。

## 1.4 验证候选 IP：绑定 hosts

![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-16-at-5.24.16-pm.png)
ping www.zoro9.com和zoro9.com的IP区别

绑定hosts：上面的图片中 怀疑47.122.10.150是网站真实IP
就在hosts文件里写出47.122.10.150 www.zoro9.com
但是无法访问**不能直接说明 47.122.10.150 不是源站 IP**，但至少说明它不能以当前方式直接承载 `www.zoro9.com`。

### 实际操作：交叉验证两个 IP

```text
xiaodi8.com      当前解析为 43.129.173.149
www.xiaodi8.com  当前解析为 203.0.113.20
```

仅在自有或获授权的网站上测试。

**1. 查询两个域名**

```bash
dig +short xiaodi8.com
dig +short www.xiaodi8.com
```

如果想看 CNAME 等完整记录：

```bash
dig xiaodi8.com
dig www.xiaodi8.com
```

**2. 不改 hosts，先交叉测试**

推荐使用 `curl --resolve`。它只临时改变这一条请求，不影响整个系统。

用第一个 IP 测试：

```bash
curl -I --resolve xiaodi8.com:80:43.129.173.149 \
  http://xiaodi8.com/

curl -I --resolve www.xiaodi8.com:80:43.129.173.149 \
  http://www.xiaodi8.com/

curl -I --resolve xiaodi8.com:443:43.129.173.149 \
  https://xiaodi8.com/

curl -I --resolve www.xiaodi8.com:443:43.129.173.149 \
  https://www.xiaodi8.com/
```

用第二个 IP 测试：

```bash
curl -I --resolve xiaodi8.com:80:203.0.113.20 \
  http://xiaodi8.com/

curl -I --resolve www.xiaodi8.com:80:203.0.113.20 \
  http://www.xiaodi8.com/

curl -I --resolve xiaodi8.com:443:203.0.113.20 \
  https://xiaodi8.com/

curl -I --resolve www.xiaodi8.com:443:203.0.113.20 \
  https://www.xiaodi8.com/
```

这样一共是四种组合：

| 请求域名 | 测试 IP |
|---|---|
| `xiaodi8.com` | `43.129.173.149` |
| `www.xiaodi8.com` | `43.129.173.149` |
| `xiaodi8.com` | `203.0.113.20` |
| `www.xiaodi8.com` | `203.0.113.20` |

**怎么看交叉结果**

核心是看：同一个域名的请求发到这个 IP 上，回来的东西跟正常访问时是不是一样。

先不加 `--resolve` 正常访问一次，作为基准。这次走正常 DNS，经过 CDN：

```bash
curl -I https://www.xiaodi8.com/
```

然后拿每条 `--resolve` 的结果和基准对比，主要看这几项：

- **状态码**：`200`、`301`、`403`、`404`，还是连接超时或被拒绝
- **`Server` 头**：比如 `nginx`、`Apache`，还是 `cloudflare` 这类 CDN 名字
- **CDN 特征头**：比如 `Via`、`X-Cache`、`CF-RAY`、`X-Swift-Cache`，有这些说明这个 IP 还是 CDN 节点
- **`Location`**：如果是 301/302 跳转，看它跳去哪里，跟基准是否一致
- **HTTPS 证书**：证书里有没有这个域名，不匹配时 curl 会直接报 SSL 错误

几种典型结果：

| 结果 | 说明 |
|---|---|
| 状态码、`Server`、跳转都跟基准一致，且没有 CDN 头 | 很可能就是源站 |
| 带着 CDN 的头，或 `Server` 是 CDN 厂商 | 这个 IP 是 CDN 节点，不是源站 |
| `403`、`404` 或默认页（nginx 欢迎页、面板的"站点不存在"） | 服务器能连上，但没有用这个域名提供服务；也可能源站只放行 CDN 的 IP，不能直接排除 |
| 超时或连接被拒绝 | 端口没开，或者源站防火墙只允许 CDN 访问 |
| HTTPS 报证书错误，HTTP 正常 | 这台服务器上没有这个域名的证书，大概率不是它的 HTTPS 源站 |

再横着对比四种组合。比如 `xiaodi8.com` 发到 `43.129.173.149` 一切正常，`www.xiaodi8.com` 发过去却是 404，就说明两个域名不在同一个站点配置里。这和 1.1 的思路一样：主域名和子域名不一定共用源站。

两个小提醒：

- `-I` 只看响应头，有时候头一样页面却不一样。想确认内容，可以对比网页标题：
  ```bash
  curl -s --resolve www.xiaodi8.com:443:43.129.173.149 https://www.xiaodi8.com/ | grep -i "<title>"
  ```
- 想看证书详情用 `-v`；证书报错但还想看页面，可以加 `-k` 跳过校验。

**3. 使用 macOS hosts 测试**

hosts 是系统里一个本地的「域名 → IP」对照表，macOS 上在 `/etc/hosts`。电脑解析域名时会先查 hosts，查到了就直接用这里写的 IP，不再去问 DNS。所以在 hosts 里把域名指向候选 IP，浏览器访问这个域名时就会直接连到候选 IP，绕过 CDN。

和 `curl --resolve` 的区别是：hosts 对整台电脑生效，浏览器、curl、ping 都会受影响，测完一定要改回去。

先备份 hosts：

```bash
sudo cp /etc/hosts /etc/hosts.backup
```

用 nano 打开文件。hosts 需要管理员权限才能改，所以要加 `sudo`，它会要求输入开机密码，输入时屏幕上不显示字符，输完按回车就行：

```bash
sudo nano /etc/hosts
```

打开后能看到系统默认的几行，类似：

```text
127.0.0.1	localhost
255.255.255.255	broadcasthost
::1             localhost
```

这些不要动。用方向键把光标移到最后一行的末尾，按回车另起一行。先测试第一个 IP，输入：

```text
43.129.173.149 xiaodi8.com
43.129.173.149 www.xiaodi8.com
```

每一行的意思是：访问右边这个域名时，直接连左边的 IP。IP 和域名之间用空格或 Tab 隔开都行。两个域名要分别写一行，`xiaodi8.com` 不会自动包含 `www.xiaodi8.com`。

保存并退出：

- 按 `Control + O`
- 按回车确认
- 按 `Control + X`

刷新 macOS DNS 缓存：

```bash
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder
```

确认改动已经生效：

```bash
dscacheutil -q host -a name xiaodi8.com
ping -c 1 www.xiaodi8.com
```

两条命令显示的 IP 都应该是刚才写的 `43.129.173.149`。如果还是原来的 IP，检查 hosts 有没有保存成功。注意不要用 `dig` 或 `nslookup` 来确认，它们会直接去问 DNS 服务器，不读 hosts。

浏览器自己也有 DNS 缓存，最好完全退出浏览器再打开，或者开一个无痕窗口。然后分别打开：

```text
https://xiaodi8.com
https://www.xiaodi8.com
```

也可以执行：

```bash
curl -I https://xiaodi8.com
curl -I https://www.xiaodi8.com
```

**4. 换成第二个 IP**

再次编辑：

```bash
sudo nano /etc/hosts
```

把刚才加的两行改成下面这样。只改 IP，不要在下面再加两行，否则同一个域名会有两条记录，系统通常只用第一条：

```text
203.0.113.20 xiaodi8.com
203.0.113.20 www.xiaodi8.com
```

再次刷新缓存，然后重复浏览器或 `curl` 测试。

**5. 测试结束后恢复**

可以手动删除添加的两行，或者在确认备份正确后恢复：

```bash
sudo cp /etc/hosts.backup /etc/hosts
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder
```

注意，`203.0.113.20` 属于文档示例地址，实际不会作为这里的有效候选源站。验证时替换成你在授权范围内获得的真实候选 IP。

**虚拟示例：一次完整的交叉验证**

下面完全虚拟一个例子。使用保留的文档示例域名和 IP，不对应真实网站。

假设 DNS 查询得到：

```text
example.com     → 192.0.2.10
www.example.com → 198.51.100.20
```

现在把两个域名分别绑定到两个 IP，形成四种组合。

*1. 测试第一个 IP*

```bash
curl -I --resolve example.com:443:192.0.2.10 \
  https://example.com/

curl -I --resolve www.example.com:443:192.0.2.10 \
  https://www.example.com/
```

假设结果：

```text
example.com     → HTTP/2 301
                  location: https://www.example.com/

www.example.com → HTTP/2 200
```

说明 `192.0.2.10` 能处理这两个域名：

- 访问根域名时跳转到 `www`；
- 访问 `www` 时正常返回网站。

*2. 测试第二个 IP*

```bash
curl -I --resolve example.com:443:198.51.100.20 \
  https://example.com/

curl -I --resolve www.example.com:443:198.51.100.20 \
  https://www.example.com/
```

假设结果为：

```text
curl: (28) Failed to connect to 198.51.100.20 port 443:
Connection timed out
```

两个域名都失败了。

完整结果就是：

| 访问域名 | 绑定 IP | 结果 |
|---|---:|---|
| `example.com` | `192.0.2.10` | `301`，跳转至 `www` |
| `www.example.com` | `192.0.2.10` | `200`，返回正确网站 |
| `example.com` | `198.51.100.20` | 连接超时 |
| `www.example.com` | `198.51.100.20` | 连接超时 |

*3. 用 macOS hosts 模拟同一流程*

先测试 `192.0.2.10`：

```bash
sudo nano /etc/hosts
```

加入：

```text
192.0.2.10 example.com
192.0.2.10 www.example.com
```

刷新缓存：

```bash
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder
```

浏览器访问：

```text
https://example.com
https://www.example.com
```

假设两个都能进入正确网站。

然后把 hosts 改为：

```text
198.51.100.20 example.com
198.51.100.20 www.example.com
```

刷新缓存后再次访问，假设浏览器一直等待，最后显示连接超时。

*4. 这个失败能说明什么？*

只能直接说明：

> 当前机器无法直接通过 `198.51.100.20:443` 访问这两个域名。

可能原因包括：

- 该 IP 根本没有运行 HTTPS 服务；
- 服务器或途中防火墙拦截了连接；
- 它只允许 CDN 回源 IP 访问；
- DNS 返回的是其他类型的服务入口；
- 服务已经迁移，但旧 DNS 或缓存尚未更新；
- 该 IP 只开放 HTTP，没有开放 HTTPS；
- 存在地区、运营商或来源 IP 限制。

所以不能直接写：

```text
198.51.100.20 不是源站
```

更严谨的结论是：

```text
198.51.100.20 的直接绑定验证失败，目前无法确认它是否为源站。
```

如果出现的不是超时，而是 `403`：

```text
HTTP/2 403 Forbidden
```

则说明连接和 HTTPS 已经建立，服务器也返回了响应，只是拒绝当前请求。这种情况反而比完全超时包含更多有效线索。

# 2. 漏洞回链：使用漏洞来查看真实IP

## 2.1 SSRF.php漏洞查询真实IP

开一个服务器 python2 -m SimpleHTTPServer
然后把地址提交到网站的输入框 http://47.94.236.117:22
![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-16-at-5.46.45-pm.png)
⬆️ 得到结果

1. 把这个 URL 提交到存在服务端 URL 抓取功能的输入框中，比如“图片地址”“网页预览”“URL 检测”等输入框。
2. 如果目标网站存在相应 SSRF 问题，它的服务器会访问你的 HTTP 服务。
3. 你的服务器日志会记录请求来源 IP，例如：

```text
47.122.10.150 - - "GET / HTTP/1.1" 200
```

## 2.2 遗留文件

phpinfo.php。里面的遗留信息 比如访问www.zoro9.com/phpinfo.php
![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-16-at-5.50.31-pm.png)
⬆️ 找到内网IP。是不是公网IP 要看服务器是不是公网ip

什么情况下会显示真实公网 IP？
- Web 服务直接绑定在公网网卡上；
- 服务器没有经过 NAT、容器或内部反向代理；
- `phpinfo.php` 由源站直接执行，而不是 CDN/WAF 的节点执行。

# 3. 反向邮件：邮件系统绕过CDN

一般邮件服务没有CDN

## 3.1 让网站主动发邮件给你

注册邮箱，激活处是网站（邮箱）服务器主动发东西给你
点击忘记密码：
![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-16-at-5.59.25-pm.png)
⬆️ 显示原文
![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-16-at-5.59.11-pm.png)
⬆️ 真实IP地址

上面的网站使用的邮件是自己域名的邮件服务器，如果使用其他公司的邮件系统就不能查到目标的IP地址。

## 3.2 你给未知邮箱发

（需要自己的邮件服务器，不能第三方）

通过发送邮件给一个不存在的邮箱地址，因为该用户邮箱不存在，所以发送将失败，
并且还会收到一个包含发送该电子邮件给你的服务器的真实 IP 通知。

比如给dijsakldjsalk@mail.mozhe.cn发送邮件
![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-17-at-12.01.12-am.png)
![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-17-at-12.01.04-am.png)

SMTP查找源IP例子：

![](../../assets/posts/xiaodi-security-016/SMTP查找源IP例子-绑定邮箱.png)

![](../../assets/posts/xiaodi-security-016/SMTP查找源IP例子-验证码邮件.png)

![](../../assets/posts/xiaodi-security-016/SMTP查找源IP例子-邮件原文Received.png)

# 4. 接口探针：查询真实IP的网站

https://get-site-ip.com

# 5. 全网扫描

## 5.1 思路

**在一批候选 IP 中，寻找能够直接返回目标网站内容的服务器**，从而判断是否存在绕过 CDN 直接访问源站的地址。

```
域名 → 判断 CDN/云厂商 → 收集候选 IP 段
     → 扫描 80/443 端口
     → 用目标域名请求候选 IP
     → 比较网页标题或特征字符串
     → 保存疑似匹配的 IP
```

1. 判断加速厂商
2. IP库筛地址段
3. 配置范围扫描
	先从IP段去扫描符合开放端口，再从IP去访问看==关键字==，再将符合的结果进行保存

## 5.2 步骤

### I. 判断加速厂商

tools.ipip.net/cdn.php 能识别出加速厂商
![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-17-at-12.19.26-am.png)

### II. IP库筛地址段

![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-17-at-12.22.41-am.png)

### III. 配置==fuckCDN==

配置文件 set.ini
```
[Set]
ScanType=tcp
ScanPort=端口号 80/443
WorkThread=线程数 5
FuckThread=线程数 100
FindUrl=目标网站网址
FindStr=目标，一般选标题
```
![](../../assets/posts/xiaodi-security-016/Screenshot-2026-12-11-at-1.17.52-am.png)

配置文件 ip.txt![](../../assets/posts/xiaodi-security-016/Screenshot-2026-12-11-at-1.06.31-am.png)
⬆️ 写出要扫描的IP网段，按照上面的运营商网段和信息收集

==运行==脚本输入网站IP:端口

运行之后会检查所有80端口开放，然后在开放80端口的IP中筛选关键字

ip.txt 中的 IP 段
    ↓
扫描 80/443 是否开放
    ↓
访问开放端口上的 Web 服务
    ↓
检查返回的 HTML 是否包含 FindStr
    ↓
包含 → 写入 result_ip.txt
不包含 → 丢弃

ChatGPT解释fuckCDN原理（其实和上面的更改本地hosts类似）

`fuckcdn` 并不会从 CDN 里“计算出”真实 IP。它本质上是在一批候选 IP 中暴力试探：

> 哪个 IP 在绕过正常 DNS、直接访问时，仍然返回目标网站的内容？

假设：

```
目标域名：www.example.com
CDN 节点：1.1.1.1
真实源站：47.122.10.150
```

正常访问是：

```
www.example.com
      ↓ DNS
1.1.1.1（CDN）
      ↓ 回源
47.122.10.150（真实服务器）
```

你只能看到 CDN 的 `1.1.1.1`。

但工具拿到候选 IP 段以后，会逐个尝试：

```
47.122.10.148
47.122.10.149
47.122.10.150
47.122.10.151
……
```

### 第一步：找开放端口

例如扫描 80 端口：

```
47.122.10.148:80 → 关闭
47.122.10.149:80 → 开放
47.122.10.150:80 → 开放
```

关闭的直接排除。

### 第二步：让开放端口返回网页

==工具直接连接候选 IP，但在 HTTP 请求中携带目标域名，概念上类似：==

```
GET / HTTP/1.1
Host: www.example.com
```

实际 TCP 连接目标却是：

```
47.122.10.150:80
```

也就是：

```
连接到：47.122.10.150
请求的网站：www.example.com
```

==如果 `47.122.10.150` 真的是源站，它可能认识这个域名，于是返回：==

```
<title>墨者学院 - 网络安全人才培养</title>
```

工具发现页面包含：

```
FindStr=墨者学院
```

于是把 `47.122.10.150` 保存下来。

而其他服务器可能返回：

```
<title>Welcome to nginx!</title>
```

不包含“墨者学院”，就被排除。

## CDN 是怎么被绕开的？

因为这次没有让 DNS 把域名解析到 CDN，而是直接指定目标 IP：

```
正常访问：
域名 → CDN → 源站

fuckcdn 验证：
扫描器 → 候选源站 IP
```

CDN 没有参与这次连接，所以称为“绕过 CDN”。

相当于你平时只能通过商场正门的前台找某家公司；这个工具则拿着一张办公楼房间列表，挨个敲门并问：

> “这里是 [www.example.com](http://www.example.com) 吗？”

哪扇门返回了目标网站的招牌内容，哪扇门就是候选源站。

## 但候选 IP 段从哪里来？

这才是整个方法真正困难的地方。

如果你扫描的确实只是“CDN 厂商节点 IP 段”，通常找到的还是 CDN 节点，不会凭空出现源站。

例如：

```
扫描 Cloudflare 节点段
→ 大概率得到的还是 Cloudflare 节点
→ 不是源站
```

应该区分两种 IP 段：

- CDN 厂商的节点网段：通常只能找到 CDN 节点。
- 疑似源站所在云厂商或机房的网段：才可能包含源站。

候选范围通常来自已经掌握的线索，例如：

- 历史 DNS 曾经解析到某个云厂商；
- 未接入 CDN 的子域名暴露了云厂商和网段；
- 邮件、API、后台等独立服务暴露了相邻地址；
- 证书或旧记录关联到其他服务器；
- 已知目标业务部署在某个较小的授权地址范围。

假设通过线索发现目标可能部署在阿里云的：

```
47.122.0.0/16
```

工具才会扫描这个候选段。若源站正好是：

```
47.122.10.150
```

它就可能通过页面关键词筛选出来。

所以更准确的流程是：

```
收集线索
   ↓
推测源站可能在哪个云厂商或较小网段
   ↓
扫描候选 IP 的 80/443
   ↓
直接连接候选 IP，并请求目标域名
   ↓
用 FindStr 比对返回内容
   ↓
得到疑似源站
   ↓
手动复核
```

## 找到关键词就一定是真实 IP 吗？

不一定。它只能说明：

> 这个 IP 返回了带有目标特征的网页。

它还可能是：

- 另一个 CDN 节点；
- 网站的镜像或备用服务器；
- 反向代理；
- 碰巧包含相同关键词的其他网站；
- 旧服务器。

所以 `result_ip.txt` 应理解为“疑似源站列表”，不是最终答案。

而且，如果源站配置正确，只允许 CDN 回源地址访问，外部直接连接源站会被拒绝，那么这种工具即使扫中了真实 IP，也可能识别不出来。HTTPS 还涉及 SNI、证书和虚拟主机，旧工具对 443 的判断也可能不可靠。

一句话总结：

> `fuckcdn` 不是从 CDN 查出源站，而是先猜一批可能的 IP，绕过 DNS 直接访问，再用网页关键词判断哪个最像源站。只扫描 CDN 节点网段，本身通常找不到真正源站。

==fuckCDN会链接备选IP，然后在连接中访问目标网站（比如www.xiaodi8.com）然后在HTML文件里搜索关键词。==

# 6. 参考知识

超级Ping：http://www.17ce.com/

超级Ping：https://ping.chinaz.com/

接口查询：https://get-site-ip.com/

接口查询：https://fofa.info/extensions/source

国外请求：https://tools.ipip.net/cdn.php

国外请求：https://boce.aliyun.com/detect/

IP社区库：https://www.cz88.net/geo-public

全网扫描：https://github.com/Tai7sy/fuckcdn

全网扫描：https://github.com/boy-hack/w8fuckcdn

全网扫描：https://github.com/Pluto-123/Bypass_cdn
