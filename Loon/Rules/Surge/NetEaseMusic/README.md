# 🧸 网易云音乐

## 前言

![](https://shields.io/badge/-移除重复规则-ff69b4) ![](https://shields.io/badge/-DOMAIN与DOMAIN--SUFFIX合并-green) ![](https://shields.io/badge/-DOMAIN--SUFFIX间合并-critical) ![](https://shields.io/badge/-DOMAIN--SUFFIX与DOMAIN--KEYWORD合并-blue) ![](https://shields.io/badge/-IP--CIDR(6)合并-blueviolet) 

网易云音乐规则由《RULE GENERATOR 规则生成器》自动生成。

分流规则是互联网公共服务的域名和IP地址汇总，所有数据均收集自互联网公开信息，不代表我们支持或使用这些服务。

请通过【中华人民共和国 People's Republic of China】合法的互联网出入口信道访问规则中的地址，并确保在使用过程中符合相关法律法规。

## 规则统计

最后更新时间：2025-06-06 09:17:29

各类型规则统计：
| 类型 | 数量(条)  | 
| ---- | ----  |
| DOMAIN | 1  | 
| DOMAIN-SUFFIX | 9  | 
| IP-CIDR | 18  | 
| USER-AGENT | 2  | 
| TOTAL | 30  | 


## Surge 

#### 使用说明
- NetEaseMusic.list，请使用RULE-SET。
- NetEaseMusic_Resolve.list，请使用RULE-SET。

#### 文件区别
- NetEaseMusic_Resolve.list与NetEaseMusic.list的区别仅在于后者IP-CIDR(6)类型带no-resolve。

#### 配置建议
- NetEaseMusic.list 单独使用。
- NetEaseMusic_Resolve.list 单独使用。

#### 规则链接
**MASTER分支 (每日更新)**

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Surge/NetEaseMusic/NetEaseMusic.list

**MASTER分支 CDN (每日更新)**

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Surge/NetEaseMusic/NetEaseMusic.list

**MASTER分支 GHProxy (每日更新)**

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Surge/NetEaseMusic/NetEaseMusic.list

**RELEASE分支 (不定时更新)**

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Surge/NetEaseMusic/NetEaseMusic.list

**RELEASE分支CDN (不定时更新)**

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Surge/NetEaseMusic/NetEaseMusic.list

**RELEASE分支 GHProxy (不定时更新)**

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Surge/NetEaseMusic/NetEaseMusic.list

## 子规则/排除规则


当前分流规则，未包含其他子规则。

## 数据来源

《网易云音乐》的数据来自以下链接，如与本项目的《网易云音乐》规则混合使用，可能会造成规则大量重复。

- https://raw.githubusercontent.com/Mazetsz/ACL4SSR/master/Clash/NetEaseCloudMusic.list
- https://raw.githubusercontent.com/LM-Firefly/Rules/master/Domestic-Services/NeteaseMusic.list
- https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/NetEaseMusic.list
- https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Providers/Ruleset/NetEaseMusic.yaml


感谢以上规则作者的辛勤付出（排名不分先后）。

## 最后

### 感谢

[@fiiir](https://github.com/fiiir) [@Tartarus2014](https://github.com/Tartarus2014) [@zjcfynn](https://github.com/zjcfynn) [@chenyiping1995](https://github.com/chenyiping1995) [@vhdj](https://github.com/vhdj)

提供规则数据源及改进建议。

### 其他

请不要对外宣传本项目。

<!-- rules-upstream:start -->

## 上游与维护

原作者 blackmatrix7 已停止更新，本类由 GitHub Action 每日从以下上游同步生成，链接指向本仓库：

- `v2fly/domain-list-community data/netease`

同步方式为与移植版取并集（上游为更宽的母类/补充源），覆盖面只增不减。

v2fly 无本类专文件，上游为更宽的母类 data/netease，与移植版取并集，覆盖面只增不减。

当前规则统计：DOMAIN 1，DOMAIN-SUFFIX 63，IP-CIDR 18，USER-AGENT 2，共 84 条。

<!-- rules-upstream:end -->
