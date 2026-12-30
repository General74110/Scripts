# 🧸 Twitter

## 前言

![](https://shields.io/badge/-移除重复规则-ff69b4) ![](https://shields.io/badge/-DOMAIN与DOMAIN--SUFFIX合并-green) ![](https://shields.io/badge/-DOMAIN--SUFFIX间合并-critical) ![](https://shields.io/badge/-DOMAIN--SUFFIX与DOMAIN--KEYWORD合并-blue) ![](https://shields.io/badge/-IP--CIDR(6)合并-blueviolet) 

Twitter规则由《RULE GENERATOR 规则生成器》自动生成。

分流规则是互联网公共服务的域名和IP地址汇总，所有数据均收集自互联网公开信息，不代表我们支持或使用这些服务。

请通过【中华人民共和国 People's Republic of China】合法的互联网出入口信道访问规则中的地址，并确保在使用过程中符合相关法律法规。

## 规则统计

最后更新时间：2025-09-28 02:08:26

各类型规则统计：
| 类型 | 数量(条)  | 
| ---- | ----  |
| DOMAIN-KEYWORD | 1  | 
| DOMAIN-SUFFIX | 26  | 
| IP-CIDR | 6  | 
| TOTAL | 33  | 


## Clash 

#### 使用说明
- Twitter.yaml，请使用 behavior: "classical"。
- Twitter_Resolve.yaml，请使用 behavior: "classical"。

#### 配置建议
- Twitter.yaml 单独使用。
- Twitter_Resolve.yaml 单独使用。

#### 规则链接
**MASTER分支 (每日更新)**

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Twitter/Twitter.yaml

**MASTER分支 CDN (每日更新)**

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/Twitter/Twitter.yaml

**MASTER分支 GHProxy (每日更新)**

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Twitter/Twitter.yaml

**RELEASE分支 (不定时更新)**

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Twitter/Twitter.yaml

**RELEASE分支CDN (不定时更新)**

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/Twitter/Twitter.yaml

**RELEASE分支 GHProxy (不定时更新)**

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Twitter/Twitter.yaml

## 子规则/排除规则


当前分流规则，未包含其他子规则。

## 数据来源

《Twitter》的数据来自以下链接，如与本项目的《Twitter》规则混合使用，可能会造成规则大量重复。

- https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/source/rule/Twitter/Twitter.list
- https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Twitter.list
- https://raw.githubusercontent.com/sve1r/Rules-For-Quantumult-X/develop/Rules/Services/SNS/Twitter.list
- https://raw.githubusercontent.com/LM-Firefly/Rules/master/PROXY/Twitter.list
- https://raw.githubusercontent.com/LM-Firefly/Rules/master/Clash-RuleSet-Classical/PROXY/Twitter.yaml
- https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Providers/Ruleset/Twitter.yaml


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

- `v2fly/domain-list-community data/twitter`

当前规则统计：DOMAIN 2，DOMAIN-KEYWORD 1，DOMAIN-SUFFIX 24，IP-CIDR 6，共 33 条。

### OpenClash / Mihomo 引用示例

```yaml
rule-providers:
  Twitter:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Twitter/Twitter_Classical.yaml"
    path: ./rule_provider/Twitter_Classical.yaml
    interval: 86400
  Twitter-Domain:
    type: http
    behavior: domain
    format: yaml
    url: "https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Twitter/Twitter_Domain.yaml"
    path: ./rule_provider/Twitter_Domain.yaml
    interval: 86400
rules:
  - RULE-SET,Twitter,PROXY
  - RULE-SET,Twitter-Domain,PROXY
```

说明：LuCI 界面添加规则集时只能用 yaml 变体；`.list`/`.txt` 需在覆写脚本里显式写 `format: text`。`_Domain.txt` 的 `.` 前缀只匹配子域名，推荐用 `+.` 的 `_Domain.yaml`。Mihomo 不支持 USER-AGENT，本目录已剔除。

<!-- rules-upstream:end -->
