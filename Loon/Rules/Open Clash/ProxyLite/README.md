# 🧸 ProxyLite

## 前言

![](https://shields.io/badge/-移除重复规则-ff69b4) ![](https://shields.io/badge/-移除无法解析的域名-important) ![](https://shields.io/badge/-DOMAIN与DOMAIN--SUFFIX合并-green) ![](https://shields.io/badge/-DOMAIN--SUFFIX间合并-critical) ![](https://shields.io/badge/-DOMAIN与DOMAIN--KEYWORD合并-9cf) ![](https://shields.io/badge/-DOMAIN--SUFFIX与DOMAIN--KEYWORD合并-blue) ![](https://shields.io/badge/-IP--CIDR(6)合并-blueviolet) 

ProxyLite规则由《RULE GENERATOR 规则生成器》自动生成。

分流规则是互联网公共服务的域名和IP地址汇总，所有数据均收集自互联网公开信息，不代表我们支持或使用这些服务。

请通过【中华人民共和国 People's Republic of China】合法的互联网出入口信道访问规则中的地址，并确保在使用过程中符合相关法律法规。

## 规则说明
对比Proxy，ProxyLite移除无法访问的域名，排除广告、苹果、微软和谷歌的规则，便于搭配使用。

## 规则统计

最后更新时间：2026-10-26 04:17:17

各类型规则统计：
| 类型 | 数量(条)  | 
| ---- | ----  |
| DOMAIN | 24  | 
| DOMAIN-KEYWORD | 20  | 
| DOMAIN-SUFFIX | 861  | 
| IP-CIDR | 89  | 
| IP-CIDR6 | 4  | 
| TOTAL | 998  | 


## Clash 

#### 使用说明
- ProxyLite.yaml，请使用 behavior: "classical"。
- ProxyLite_Resolve.yaml，请使用 behavior: "classical"。

#### 配置建议
- ProxyLite.yaml 单独使用。
- ProxyLite_Resolve.yaml 单独使用。

#### 规则链接
**MASTER分支 (每日更新)**

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/ProxyLite/ProxyLite.yaml

**MASTER分支 CDN (每日更新)**

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/ProxyLite/ProxyLite.yaml

**MASTER分支 GHProxy (每日更新)**

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/ProxyLite/ProxyLite.yaml

**RELEASE分支 (不定时更新)**

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/ProxyLite/ProxyLite.yaml

**RELEASE分支CDN (不定时更新)**

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/ProxyLite/ProxyLite.yaml

**RELEASE分支 GHProxy (不定时更新)**

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/ProxyLite/ProxyLite.yaml

## 子规则/排除规则


当前分流规则，未包含其他子规则。

当前分流规则，已排除以下规则：
| 排除规则  |  |  |  |  | 
| ---- | ---- | ---- | ---- | ----  |
| Advertising | AppStore | Apple | AppleDaily | AppleMail  | 
| AppleMusic | AppleNews | AppleProxy | AppleTV | China  | 
| ChinaIPs | Chromecast | Claude | FindMy | FitnessPlus  | 
| GitHub | Google | GoogleDrive | GoogleSearch | GoogleVoice  | 
| Microsoft | OneDrive | OpenAI | Siri | SystemOTA  | 
| Teams | TestFlight | YouTube | YouTubeMusic | iCloud  | 
| iCloudPrivateRelay  |  |  |  |  | 

## 数据来源

《ProxyLite》的数据来自以下链接，如与本项目的《ProxyLite》规则混合使用，可能会造成规则大量重复。

- https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyLite.list
- https://raw.githubusercontent.com/GeQ1an/Rules/master/QuantumultX/Filter/Outside.list
- https://raw.githubusercontent.com/dler-io/Rules/main/Clash/Provider/Proxy.yaml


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

- `https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyLite.list`

同步方式为与移植版取并集（上游为更宽的母类/补充源），覆盖面只增不减。

当前规则统计：DOMAIN 48，DOMAIN-KEYWORD 32，DOMAIN-SUFFIX 994，IP-CIDR 100，IP-CIDR6 5，USER-AGENT 6，共 1185 条。

### OpenClash / Mihomo 引用示例

```yaml
rule-providers:
  ProxyLite:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/ProxyLite/ProxyLite_Classical.yaml"
    path: ./rule_provider/ProxyLite_Classical.yaml
    interval: 86400
  ProxyLite-Domain:
    type: http
    behavior: domain
    format: yaml
    url: "https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/ProxyLite/ProxyLite_Domain.yaml"
    path: ./rule_provider/ProxyLite_Domain.yaml
    interval: 86400
rules:
  - RULE-SET,ProxyLite,PROXY
  - RULE-SET,ProxyLite-Domain,PROXY
```

说明：LuCI 界面添加规则集时只能用 yaml 变体；`.list`/`.txt` 需在覆写脚本里显式写 `format: text`。`_Domain.txt` 的 `.` 前缀只匹配子域名，推荐用 `+.` 的 `_Domain.yaml`。Mihomo 不支持 USER-AGENT，本目录已剔除。

<!-- rules-upstream:end -->
