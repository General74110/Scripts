<p align="center">
  <img src="https://raw.githubusercontent.com/General74110/Scripts/master/Loon/IconSet/General/avatar.gif" alt="General℡" width="160">
</p>

<h1 align="center"> General℡ </h1>
<h1 align="center"> Scripts </h1>

<p align="center">
  <img src="https://img.shields.io/github/stars/General74110/Scripts?style=flat-square" alt="stars">
  <img src="https://img.shields.io/github/forks/General74110/Scripts?style=flat-square" alt="forks">
  <img src="https://img.shields.io/github/last-commit/General74110/Scripts?style=flat-square" alt="last commit">
  <img src="https://img.shields.io/badge/Loon-支持-brightgreen?style=flat-square" alt="Loon">
  <img src="https://img.shields.io/badge/Quantumult%20X-支持-brightgreen?style=flat-square" alt="Quantumult X">
  <img src="https://img.shields.io/badge/Node.js-支持-brightgreen?style=flat-square" alt="Node.js">
</p>

<p align="center">自己用的脚本合集，以定时任务为主。<br>
以 <b>Loon</b> 为主，任务脚本同时支持 <b>Quantumult X</b> 与 <b>Node.js（青龙）</b>。</p>


---

## 📂 目录结构

| 目录 | 说明 |
|------|------|
| `Loon/Scripts` | 任务脚本（QQ阅读、酷我音乐） |
| `Loon/Plugins` | Loon 插件 |
| `Loon/Configs` | Loon 配置（[Config.conf](Loon/Configs/Config.conf)，订阅与证书已剔除） |
| `Loon/Rules` `Loon/Rewrite` | Loon 规则 / 重写 |
| `Loon/MitmHub` | mitmhub X 去广告的 Loon 接入（分流插件 + 部署说明，[README](Loon/MitmHub/README.md)） |
| `Loon/IconSet` | 图标集订阅链接（fmz200の图标库，图标不镜像、直连原作者订阅） |
| `boxjs/` | BoxJS 订阅 |
| `images/` | 图标与图片 |
| `index/` | 通用脚本模板 |

---

## 📜 脚本列表

> **状态说明：** 🟢 有效　🔴 失效　🟡 待修复　— 未测试

### ⏰ Task（定时任务）

| 脚本 | 说明                                                             | 状态 | 平台 |
|------|----------------------------------------------------------------|:----:|------|
| [QQreader.js](Loon/Scripts/QQreader.js) | QQ阅读签到、阅读/听书奖励、宝箱/三连广告/广告抽奖、等级权益与高阶夺宝、抽奖                       | 🟢 | Loon / QX / Node |
| [kuwo.js](Loon/Scripts/kuwo.js) | 酷我音乐签到、听歌、收藏、抽奖、宝箱等（原大圣，改）由于长时间脚本运行，导致账号被429限流（原因不明)，如遇到请停止运行！ | 🟡 | Loon / QX / Node |
| [Kuwomusic.js](Loon/Scripts/Kuwomusic.js) | 酷我音乐看广告获取免费听歌时长                                                | 🟢 | Loon / QX / Node |


## 🔌 Loon 插件

<!-- KELEE-PLUGINS:START -->
| 插件 | 说明 | 作者 | 安装 |
|------|------|------|------|
| [广告平台拦截器](Loon/Plugins/kelee/BlockAdvertisers.lpx) | 此插件是所有去广告插件的依赖，只针对广告平台处理。你依然需要安装其他去广告插件来搭配使用，并确保此插件始终排序在顶部。 支持拦截腾讯、字节跳动、快手、百度、邑盟、倍孜、艾狄墨搏、袤博、极光、个推、友盟、阿里巴巴、阿里妈妈、阿里百川、超级汇川、优比客思、秒针、网易、美团、小米、京东、天目、讯飞、泛连、锐讯灵通、聚次方、美数、嗨量、维快网络、变现猫、章鱼、分秒、泰之菩、翼信、快易、数萤技术、方麟、益起、上量优选、新义互联、腾云天下、布里奇、塔酷、丽声、推啊、旺脉、新度博望、新多广告、快易科技、封狐信息、互裕科技、旺脉信息、佳量动力、享点科技、游昆信息、小川科技、旺脉科技、萃弈、泛为、米漫、易量跃动、秒针、贵士移动、星讯、倍业科技、创聚科技、硬核聚视、数因科技、芒拓网络、上海领页、神蓍科技、酷盈、凡提科技、亿帆、作业帮、畅行未来、华夏乐游、邑维、趣小猫、极准网络、元气智广、Google、SupersonicAds、APPSAD、Adjust、Sigmob、TradPlus、Fancy、MedPro、AppLovin、Unity3D、Tapjoy、Liftoff、Vungle、Moloco、Smadex、Tapad、Appier、InMobi、AppsFlyer、AppLovin、Moloco、RayJump、RixEngine、Amazon、Skarb、Amplitude、ToBid、UMS等广告平台的广告请求，更适合iOS平台的应用。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/BlockAdvertisers.lpx) |
| [HTTPDNS拦截器](Loon/Plugins/kelee/Block_HTTPDNS.lpx) | 此插件是所有去广告插件的依赖，拦截常见的HTTPDNS服务，以确保这些请求都能够在Loon的DNS框架下工作。 | [可莉🅥](https://t.me/ibilibili)<br>[VirgilClyne](https://github.com/VirgilClyne) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/Block_HTTPDNS.lpx) |
| [网络环境切换](Loon/Plugins/Network.plugin) | 网络环境自动切换：按公网 IP 地区切换运行模式，参数可调 | [General℡](https://t.me/General74110_bot) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/Network.plugin) |
| [获取Cookies](Loon/Plugins/GetCookies.plugin) | 酷我音乐 / QQ阅读 / 万达智慧商业获取 Cookie，每个 App 独立开关 | [General℡](https://t.me/General74110_bot) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/GetCookies.plugin) |
| [Reloc 网络定位](Loon/Plugins/Reloc.plugin) | Apple / 高德网络定位域名分流到 Reloc 服务端改写坐标，免证书免 MITM（需自备服务端，安装时策略选「网络定位」，主配置需先加节点/代理链/策略组，见插件内注释） | [Reukix](https://github.com/Reukix/Reloc2) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/Reloc.plugin) |
| [WiFi Calling](Loon/Plugins/WiFiCalling.plugin) | 英国号码（EE/CTExcel）WiFi Calling：ePDG 域名真实 IP 并走所选英国出口（节点需支持 UDP 并开 udp=true，安装时策略选英国节点，见插件内注释） | [General℡](https://t.me/General74110_bot) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/WiFiCalling.plugin) |
| [MitmHub X 去广告](Loon/MitmHub/MitmHubX.plugin) | X/Twitter 分流到自备 mitmhub 服务端免 CA 去广告（需自备服务端，安装时策略选 MITMHUB 代理链，见 [Loon/MitmHub](Loon/MitmHub/README.md)） | [General℡](https://t.me/General74110_bot) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/MitmHub/MitmHubX.plugin) |
| [今日油价](Loon/Plugins/OilPrice.plugin) | 每天定时查询油价并发送通知，地区、执行时间均可在插件设置中调整（原 Toperlock 脚本，地区参数适配） | [Toperlock](https://github.com/Toperlock/Quantumult) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/OilPrice.plugin) |
| [123云盘去广告](Loon/Plugins/kelee/123NetWorkDisk_remove_ads.lpx) | 移除开屏广告、应用内横幅广告。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/123NetWorkDisk_remove_ads.lpx) |
| [高德地图去广告](Loon/Plugins/kelee/Amap_remove_ads.lpx) | 移除开屏广告、首页推荐、搜索推荐、打车广告、地点推荐及广告，精简我的页面。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/Amap_remove_ads.lpx) |
| [百度网盘去广告](Loon/Plugins/kelee/BaiduNetDisk_remove_ads.lpx) | 移除开屏广告、首页卡片广告、传输页面广告、各类弹窗，精简侧拉抽屉和我的页面。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/BaiduNetDisk_remove_ads.lpx) |
| [哔哩哔哩去广告](Loon/Plugins/kelee/Bilibili_remove_ads.lpx) | 过滤哔哩哔哩广告、移除青少年模式弹窗和交互式弹幕、移除无用功能和链接跟踪参数，增加空降助手以便跳过视频中插入的广告。此插件仅建议iOS 15以上设备使用，且必须启用MitM-over-HTTP/2功能。 空降助手是第三方提供的功能，依赖于Android版空降助手的服务器数据运作，可能会存在不准确或者失效的问题，此功能与哔哩哔哩官方无关。 | [kokoryh](https://github.com/kokoryh) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/Bilibili_remove_ads.lpx) |
| [猫耳FM去广告](Loon/Plugins/kelee/CatEarFM_remove_ads.lpx) | 移除开屏广告、青少年模式弹窗、首页顶部入口，替换底栏的直播入口为发现入口。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/CatEarFM_remove_ads.lpx) |
| [酷安去广告](Loon/Plugins/kelee/CoolApk_remove_ads.lpx) | 过滤酷安广告 | [RuCu6](https://github.com/RuCu6)<br>[可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/CoolApk_remove_ads.lpx) |
| [番茄小说去广告](Loon/Plugins/kelee/DragonRead_remove_ads.lpx) | 移除番茄小说开屏广告、移除文章底部和章末广告、移除听书页面广告、移除悬浮部件和底栏多余的福利标签。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/DragonRead_remove_ads.lpx) |
| [闲鱼去广告](Loon/Plugins/kelee/FleaMarket_remove_ads.lpx) | 移除开屏广告、商品信息流广告、关注推荐、搜索栏填充词、首页签到入口及悬浮广告，精简我的页面。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/FleaMarket_remove_ads.lpx) |
| [Google搜索重定向](Loon/Plugins/kelee/Google.lpx) | 将Google搜索重定向至.com域名，如遇频繁跳转请禁用本插件。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/Google.lpx) |
| [喜马拉雅去广告](Loon/Plugins/kelee/Himalaya_remove_ads.lpx) | 移除开屏广告、播放器广告、各类推荐内容，精简频道和我的页面。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/Himalaya_remove_ads.lpx) |
| [IPA工具箱助手](Loon/Plugins/kelee/IPATool.lpx) | 这是IPA工具箱的辅助插件，用于下载IPA包和应用降级。IPA工具箱是运行在Scripting应用中的脚本，需要购买Scripting的Pro版本才能运行。 | 小白脸 | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/IPATool.lpx) |
| [京东去广告](Loon/Plugins/kelee/JD_remove_ads.lpx) | 移除京东开屏广告，精简我的页面产品推广。 | [RuCu6](https://github.com/RuCu6)<br>[Maasea](https://github.com/Maasea) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/JD_remove_ads.lpx) |
| [酷狗概念版去广告](Loon/Plugins/kelee/KuGouYouth_remove_ads.lpx) | 移除广告服务模块、播放器广告，精简乐库及搜索页面。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/KuGouYouth_remove_ads.lpx) |
| [快手去广告](Loon/Plugins/kelee/KuaiShou_remove_ads.lpx) | 移除开屏广告、视频流广告、底栏皮肤、右下角悬浮推广，精简我的页面。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/KuaiShou_remove_ads.lpx) |
| [酷我音乐去广告](Loon/Plugins/kelee/Kuwo_remove_ads.lpx) | 移除开屏广告、各类弹窗、悬浮窗、各类横幅广告、信息流广告、歌词评论区广告和播放器界面广告，精简侧边栏。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/Kuwo_remove_ads.lpx) |
| [代理链路检测](Loon/Plugins/kelee/NodeLinkCheck.lpx) | 查看目标节点的代理走向，在插件列表中点击此插件上的链接查看使用方法。 | [I-am-R-E](https://github.com/I-am-R-E) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/NodeLinkCheck.lpx) |
| [节点检测工具](Loon/Plugins/kelee/Node_detection_tool.lpx) | 适用于Loon的节点检测工具，可进行地理位置、节点解锁、入口落地等查询。请在所有节点页面选择一个节点长按，出现菜单后进行测试。 | [xream](https://github.com/xream)<br>[Keywos](https://github.com/Keywos)<br>[KOP-XIAO](https://github.com/KOP-XIAO)<br>[dcpengx](https://github.com/dcpengx) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/Node_detection_tool.lpx) |
| [拼多多去广告](Loon/Plugins/kelee/PinDuoDuo_remove_ads.lpx) | 移除开屏广告、底栏多多视频、会场入口、聊天页面精选推荐及推广，精简首页和个人中心。 | [ZenmoFeiShi](https://github.com/ZenmoFeiShi)<br>[可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/PinDuoDuo_remove_ads.lpx) |
| [QQ链接解锁](Loon/Plugins/kelee/QQ_Redirect.lpx) | 解除QQ内访问非白名单之外的地址提示停止访问该页面的限制，并移除跟踪参数，使用前需要清除QQ的缓存数据。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/QQ_Redirect.lpx) |
| [夸克去广告](Loon/Plugins/kelee/QuarkBrowser_remove_ads.lpx) | 移除阅读广告、各页面弹窗及横幅，精简我的页面。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/QuarkBrowser_remove_ads.lpx) |
| [小红书去广告](Loon/Plugins/kelee/RedPaper_remove_ads.lpx) | 过滤信息流推广，移除图片及视频水印，如有异常，请先清除缓存再尝试。 | [RuCu6](https://github.com/RuCu6)<br>[fmz200](https://github.com/fmz200) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/RedPaper_remove_ads.lpx) |
| [可莉广告过滤器](Loon/Plugins/kelee/Remove_ads_by_keli.lpx) | 可莉自用的广告过滤器 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/Remove_ads_by_keli.lpx) |
| [书旗小说去广告](Loon/Plugins/kelee/ShuQiCenterReader_remove_ads.lpx) | 移除书城横幅广告、听书广告、阅读广告、章末推荐、福利入口、悬浮窗、推荐搜索词，精简我的页面。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/ShuQiCenterReader_remove_ads.lpx) |
| [淘宝去广告](Loon/Plugins/kelee/Taobao_remove_ads.lpx) | 过滤淘宝开屏广告 | [RuCu6](https://github.com/RuCu6) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/Taobao_remove_ads.lpx) |
| [微信公众号去广告](Loon/Plugins/kelee/Weixin_Official_Accounts_remove_ads.lpx) | 过滤微信公众号广告 | [RuCu6](https://github.com/RuCu6) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/Weixin_Official_Accounts_remove_ads.lpx) |
| [微信外部链接解锁](Loon/Plugins/kelee/Weixin_external_links_unlock.lpx) | 解锁微信外部链接访问限制，跳过中间界面。支付宝链接、被封禁链接进行通知弹窗跳转，在微信中用快照显示被封禁的链接（可选），在微信中进行强制重定向（可选），群聊及扫码均可使用，可选项可在脚本的2~3行更改，也可在BoxJs中更改。 | [zZPiglet](https://github.com/zZPiglet) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/Weixin_external_links_unlock.lpx) |
| [微信小程序去广告](Loon/Plugins/kelee/WexinMiniPrograms_Remove_ads.lpx) | 收录常用小程序的去广告，作者署名在插件内。 | [可莉🅥](https://t.me/ibilibili) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/WexinMiniPrograms_Remove_ads.lpx) |
| [YouTube去广告](Loon/Plugins/kelee/YouTube_remove_ads.lpx) | 移除YouTube视频、瀑布流、搜索和Shorts中的广告，移除底栏的Shorts按钮和上传按钮，增加画中画及字幕翻译功能。移除YouTube Music底栏的上传、选段和升级按钮，增加歌词翻译，支持二者的后台播放。此插件需要启用MitM over HTTP/2和QUIC回退保护。支持Premium订阅用户使用，不支持tvOS设备。 | [Maasea](https://github.com/Maasea)<br>[VirgilClyne](https://github.com/VirgilClyne)<br>[Choler](https://github.com/Choler)<br>[DivineEngine](https://github.com/DivineEngine)<br>[app2smile](https://github.com/app2smile) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/YouTube_remove_ads.lpx) |
| [中国移动云盘去广告](Loon/Plugins/kelee/mobileClouds_remove_ads.lpx) | 移除中国移动云盘开屏广告及应用内广告，首页的多余卡片可滑到最底部自定义隐藏掉，插件对此不做处理。 | [RuCu6](https://github.com/RuCu6) | [一键安装](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/kelee/mobileClouds_remove_ads.lpx) |
| [秋风广告规则](Loon/Plugins/awavenue/AWAvenue-Ads-Rule-Loon.module) | AWAvenue 秋风广告规则 Loon 版镜像：域名/IP 层拦截广告 SDK，每 7 天同步上游。四种方案同目录：完整防护（广告+隐私+不受欢迎全拦）、Only.Ads 纯广告、No.Privacy 不拦隐私统计、No.Unwelcome 不拦推送/强制更新 | [TG-Twilight](https://github.com/TG-Twilight/AWAvenue-Ads-Rule) | [完整防护](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/awavenue/AWAvenue-Ads-Rule-Loon.module)<br>[纯广告](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/awavenue/AWAvenue-Ads-Rule-Loon-Only.Ads.module)<br>[No.Privacy](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/awavenue/AWAvenue-Ads-Rule-Loon-No.Privacy.module)<br>[No.Unwelcome](https://www.nsloon.com/openloon/import?plugin=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/awavenue/AWAvenue-Ads-Rule-Loon-No.Unwelcome.module) |
<!-- KELEE-PLUGINS:END -->


获取成功后关闭对应开关或停用插件，避免无意义的 MitM。kelee 插件镜像自 [kelee 插件中心](https://hub.kelee.one/)，由 GitHub Action 每周同步，作者与版权归原作者。

---

## 🕸 MitmHub X 去广告

把 X / Twitter 域名从 Loon 分流到自建 [mitmhub](https://github.com/Reukix/mitmhub) 服务端，免 CA 解密删除时间线推广条目（CVE-2026-114015，未修复系统限定，iOS 27.3.1 等已修复）。Loon 侧插件与完整部署说明见 [Loon/MitmHub](Loon/MitmHub/README.md)，mitmhub 本体不镜像、版权归原作者 Reukix。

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

[http_backend]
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