<img src="https://raw.githubusercontent.com/General74110/Scripts/master/images/profile.png" alt="logo" width="160" height="160" align="right">

<h1 align="center">General℡ Scripts</h1>

<p align="center">
  <img src="https://img.shields.io/github/stars/General74110/Scripts?style=flat-square" alt="stars">
  <img src="https://img.shields.io/github/forks/General74110/Scripts?style=flat-square" alt="forks">
  <img src="https://img.shields.io/github/last-commit/General74110/Scripts?style=flat-square" alt="last commit">
  <img src="https://img.shields.io/badge/Loon-支持-brightgreen?style=flat-square" alt="Loon">
  <img src="https://img.shields.io/badge/Quantumult%20X-支持-brightgreen?style=flat-square" alt="Quantumult X">
</p>

---

自己用的脚本合集，以定时任务为主。  
以 **Loon** 为主，任务脚本同时支持 **Quantumult X** 与 **Node.js（青龙）**。

---

## 📂 目录结构

| 目录 | 说明 |
|------|------|
| `Loon/Scripts` | 任务脚本（QQ阅读、酷我音乐） |
| `Loon/Plugins` | Loon 插件 |
| `Loon/Configs` | Loon 配置（[Config.conf](Loon/Configs/Config.conf)，订阅与证书已剔除） |
| `Loon/Rules` `Loon/Rewrite` | Loon 规则 / 重写 |
| `Loon/IconSet` | 图标集订阅链接（fmz200の图标库，图标不镜像、直连原作者订阅） |
| `boxjs/` | BoxJS 订阅 |
| `images/` | 图标与图片 |
| `index/` | 通用脚本模板 |

---

## 📜 脚本列表

> **状态说明：** 🟢 有效　🔴 失效　🟡 待修复　— 未测试

### ⏰ Task（定时任务）

| 脚本 | 说明                                       | 状态 | 平台 |
|------|------------------------------------------|:----:|------|
| [QQreader.js](Loon/Scripts/QQreader.js) | QQ阅读签到、阅读/听书奖励、宝箱/三连广告/广告抽奖、等级权益与高阶夺宝、抽奖 | 🟢 | Loon / QX / Node |
| [kuwo.js](Loon/Scripts/kuwo.js) | 酷我音乐签到、听歌、收藏、抽奖、宝箱等（原大圣，改）               | 🟢 | Loon / QX / Node |
| [Kuwomusic.js](Loon/Scripts/Kuwomusic.js) | 酷我音乐看广告获取免费听歌时长                          | 🟢 | Loon / QX / Node |
| [kuwo_Cookies.js](Loon/Scripts/kuwo_Cookies.js) | 酷我音乐 Cookie 获取                           | 🟢 | Loon / QX |
| [SSID.js](Loon/Scripts/SSID.js) | 网络环境自动切换脚本（配合 Network.plugin）            | 🟢 | Loon |
| [sendNotify.js](Loon/Scripts/sendNotify.js) | Node.js 环境通知发送（依赖）                       | 🟢 | Node.js |


## 🔌 Loon 插件

| 插件                                          | 说明 | 安装                                                                                                                                                 |
|---------------------------------------------|------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| [网络环境切换](Loon/Plugins/Network.plugin)       | 网络环境自动切换：按公网 IP 地区切换运行模式，参数可调 | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/Network.plugin)    |
| [获取Cookies](Loon/Plugins/GetCookies.plugin) | 酷我音乐 / QQ阅读 / 万达智慧商业获取 Cookie，每个 App 独立开关 | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/GetCookies.plugin) |
| [Reloc 网络定位](Loon/Plugins/Reloc.plugin) | Apple / 高德网络定位域名分流到 Reloc 服务端改写坐标，免证书免 MITM（需自备服务端，安装时策略选「网络定位」，主配置需先加节点/代理链/策略组，见插件内注释） | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/Reloc.plugin) |

获取成功后关闭对应开关或停用插件，避免无意义的 MitM。

---

## 🚀 使用方式

以 **QQ阅读** 为例：

### 1. 添加配置

**Loon：**
```
[Script]
http-request ^https:\/\/iostgw\.reader\.qq\.com\/v7_6_6\/userinfo\? script-path=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Scripts/QQreader.js, timeout=10, enabled=true, tag=QQ阅读获取Cookies
cron "30 6 * * *" script-path=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Scripts/QQreader.js, timeout=3600, tag=QQ阅读
```

**Quantumult X：**
```
[task_local]
30 6 * * * https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Scripts/QQreader.js, tag=QQ阅读, img-url=https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/QQ.png, enabled=true

[rewrite_local]
^https:\/\/iostgw\.reader\.qq\.com\/v7_6_6\/userinfo\? url script-request-header https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Scripts/QQreader.js, tag=QQ阅读获取Cookies, enabled=true
```

### 2. 获取 Cookie

在 APP 中点击 **「我的」** → 脚本自动抓取 Cookie 并保存。  
获取完建议关掉重写，避免不必要的 MITM。

### 3. MITM

```
hostname = *.reader.qq.com
```

> 其他脚本的使用方法，参照各脚本头部的注释说明。

---

## 🧩 BoxJS 订阅

```text
https://raw.githubusercontent.com/General74110/Scripts/master/boxjs/General.json
```

---

## ⚠️ 免责声明

发布的本仓库中的脚本仅用于资源共享和学习研究，我不能保证其合法性，准确性，完整性和有效性，请根据情况自行判断。

间接使用脚本的任何用户，包括但不限于建立 VPS 或在某些行为违反国家/地区法律或相关法规的情况下进行传播，对于由此引起的任何隐私泄漏或其他后果概不负责。

请勿将本仓库内的任何内容用于商业或非法目的，否则后果自负。

如果任何单位或个人认为该项目的脚本可能涉嫌侵犯其权利，则应及时通知并提供身份证明，所有权证明，我将在收到认证文件后删除相关脚本。

对任何本仓库中包含的脚本在使用中可能出现的问题概不负责，包括但不限于由任何脚本错误导致的任何损失或损害。

您必须在下载后的 24 小时内从计算机或手机中完全删除以上内容。

任何以任何方式查看此项目的人或直接或间接使用该项目的任何脚本的使用者都应仔细阅读此声明。我保留随时更改或补充此免责声明的权利。一旦使用并复制了任何本仓库相关脚本或其他内容，则视为您已接受此免责声明。

---

<p align="center">
  <a href="https://github.com/General74110/Scripts">GitHub</a>
</p>
