---
title: "xiaodisec 016：信息打点 - CDN绕过、业务部署、漏洞回链、接口探针、全网扫描、反向邮件"
titleEn: "XiaoDi Security 016: Recon - CDN Bypass, Business Deployment, Vulnerability Callbacks, API Lookups, Internet-wide Scanning, Reverse Email"
date: 2026-11-17
posted: 2026-11-17
tags: ["Cybersecurity", "Learning Notes"]
---

<span class="post-note"><span class="i18n" data-lang="zh">课程为小迪安全官方 2024 年上传，本文为个人学习笔记。</span><span class="i18n" data-lang="en">Course published by XiaoDi Security in 2024. These are my personal study notes.</span></span>

## 0. 前置知识：CDN 访问流程

> 现在很多网站都接了 CDN，直接查到的 IP 只是 CDN 节点。先弄清访问流程，才明白为什么要找真实 IP，以及从哪些环节可能找到。

1. 传统访问：用户访问域名 → 解析服务器 IP → 访问目标主机
2. 普通 CDN：用户访问域名 → CDN 节点 → 真实服务器 IP → 访问目标主机
3. 带 WAF 的 CDN：用户访问域名 → CDN 节点（WAF）→ 真实服务器 IP → 访问目标主机

## 1. 业务部署：从 CDN 配置找突破口

> CDN 通常不会覆盖所有域名、地区和资源，这些没覆盖到的地方就可能直连源站。理解 CDN 的配置方式，就知道该从哪里找漏网之处。

### 1.1 CDN配置1：加速域名

> 主站接了 CDN，不代表所有子域名都接了。没加速的子域名可能和主站在同一台服务器或同一网段，是找真实 IP 的常见线索。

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

### 1.2 CDN配置2：加速区域

> 很多网站只在部分地区开了 CDN，其他地区访问可能直接解析到源站。从多个地区对比解析结果，就能发现这种差异。

加速区域——需要启用加速的地区

国外访问获取真实 IP：从不同国家或地区查询、访问域名，观察其 DNS 解析结果是否不同。如果某些地区没有进入 CDN 调度，就可能返回源站地址。比如说一个网站开启了中国大陆CDN服务，用一个==伊朗==的服务器访问就会有真实地址。
==但是子域名和主站不在一个服务器也是可能的==

#### 超级ping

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

### 1.3 CDN配置3：加速类型

> CDN 可能只代理部分资源或端口，没被代理的部分仍会直连源站。证书和历史记录也能提供关联线索，这些都是找源站的切入点。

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

### 1.4 验证候选 IP：绑定 hosts

> 找到的 IP 只是候选，必须验证才能确认是不是源站，否则后续测试可能打错目标，甚至超出授权范围。

![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-16-at-5.24.16-pm.png)
ping www.zoro9.com和zoro9.com的IP区别

绑定hosts：上面的图片中 怀疑47.122.10.150是网站真实IP
就在hosts文件里写出47.122.10.150 www.zoro9.com
但是无法访问**不能直接说明 47.122.10.150 不是源站 IP**，但至少说明它不能以当前方式直接承载 `www.zoro9.com`。

#### 实际操作：交叉验证两个 IP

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

## 2. 漏洞回链：使用漏洞来查看真实IP

> 有些漏洞会让服务器主动向外发起连接或输出自身信息，这时暴露出来的就是源站地址。理解这一点，也能明白这类漏洞为什么会削弱 CDN 的隐藏效果。

### 2.1 SSRF.php漏洞查询真实IP

> SSRF 让服务器替你发请求，请求是从源站发出来的，所以接收端能看到它的真实出口 IP。这也是 SSRF 危害之外常被忽略的一个信息泄露点。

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

### 2.2 遗留文件

> 测试文件、探针页面上线后忘了删，可能直接显示服务器的 IP 和环境配置。打点时值得检查，运维时也要注意清理。

phpinfo.php。里面的遗留信息 比如访问www.zoro9.com/phpinfo.php
![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-16-at-5.50.31-pm.png)
⬆️ 找到内网IP。是不是公网IP 要看服务器是不是公网ip

什么情况下会显示真实公网 IP？
- Web 服务直接绑定在公网网卡上；
- 服务器没有经过 NAT、容器或内部反向代理；
- `phpinfo.php` 由源站直接执行，而不是 CDN/WAF 的节点执行。

## 3. 反向邮件：邮件系统绕过CDN

> CDN 只代理网站流量，邮件一般由服务器直接发出，所以邮件里常带着真实 IP。这是绕开 CDN 找源站的一条独立路线。

一般邮件服务没有CDN

### 3.1 让网站主动发邮件给你

> 注册验证、找回密码这类功能会让网站服务器主动给你发信，邮件头里可能记录了发信服务器的真实地址，获取成本很低。

注册邮箱，激活处是网站（邮箱）服务器主动发东西给你
点击忘记密码：
![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-16-at-5.59.25-pm.png)
⬆️ 显示原文
![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-16-at-5.59.11-pm.png)
⬆️ 真实IP地址

上面的网站使用的邮件是自己域名的邮件服务器，如果使用其他公司的邮件系统就不能查到目标的IP地址。

### 3.2 你给未知邮箱发

> 网站没有发信功能时，可以借助退信机制让对方邮件服务器主动回信，同样可能暴露它的真实 IP。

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

## 4. 接口探针：查询真实IP的网站

> 这些平台积累了历史解析记录和全网扫描数据，能查到网站接入 CDN 之前的 IP，作为快速的第一步很省事。

https://get-site-ip.com

## 5. 全网扫描

> 前面的方法都失效时，还可以在候选 IP 段里逐个比对网页内容，找出能直接返回目标页面的服务器。这是最后的兜底手段，但请求量大，要控制范围。

### 5.1 思路

> 全网扫描量大，必须先理清从判断厂商、圈定 IP 段到比对内容的整体思路，才能把范围缩小到可行的程度。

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

先从IP段去扫描符合开放端口，再从IP去访问看看关键字，再将符合的结果进行保存

### 5.2 步骤

> 按步骤先确定厂商和地址段，再配置工具扫描，可以避免盲目扫描整个互联网，节省时间也减少对无关主机的影响。

#### I. 判断加速厂商

tools.ipip.net/cdn.php 能识别出加速厂商
![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-17-at-12.19.26-am.png)

#### II. IP库筛地址段

![](../../assets/posts/xiaodi-security-016/Screenshot-2026-11-17-at-12.22.41-am.png)

#### III. 配置fuckCDN

配置文件 set.ini
```
[Set]
ScanType=tcp
ScanPort=端口号80/443
WorkThread=5
FuckThread=100
FindUrl=目标网站
FindStr=一般选标题
```

配置文件 ip.txt
写出要扫描的IP网段，按照上面的运营商网段和信息收集

运行脚本输入网站IP:端口

## 6. 参考知识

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
