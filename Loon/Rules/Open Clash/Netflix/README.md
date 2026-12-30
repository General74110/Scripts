# 🧸 Netflix

## 前言

![](https://shields.io/badge/-移除重复规则-ff69b4) ![](https://shields.io/badge/-DOMAIN--SUFFIX间合并-critical) ![](https://shields.io/badge/-DOMAIN--SUFFIX与DOMAIN--KEYWORD合并-blue) ![](https://shields.io/badge/-IP--CIDR(6)合并-blueviolet) 

Netflix规则由《RULE GENERATOR 规则生成器》自动生成。

分流规则是互联网公共服务的域名和IP地址汇总，所有数据均收集自互联网公开信息，不代表我们支持或使用这些服务。

请通过【中华人民共和国 People's Republic of China】合法的互联网出入口信道访问规则中的地址，并确保在使用过程中符合相关法律法规。

## 规则统计

最后更新时间：2025-07-30 02:08:18

各类型规则统计：
| 类型 | 数量(条)  | 
| ---- | ----  |
| DOMAIN | 3  | 
| DOMAIN-KEYWORD | 4  | 
| DOMAIN-SUFFIX | 30  | 
| IP-CIDR | 1115  | 
| IP-CIDR6 | 4  | 
| PROCESS-NAME | 1  | 
| TOTAL | 1157  | 


## Clash 

#### 使用说明
- Netflix.yaml，请使用 behavior: "classical"。
- Netflix_Resolve.yaml，请使用 behavior: "classical"。
- Netflix_Classical.yaml，请使用 behavior: "classical"。
- Netflix_IP.yaml，请使用 behavior: "ipcidr"。
- Netflix_IP_No_IPv6.yaml，请使用 behavior: "ipcidr"。

#### 配置建议
- Netflix_Classical.yaml 单独使用。
- Netflix.yaml、Netflix_IP.yaml 共同使用。
- Netflix_Resolve.yaml、Netflix_IP.yaml 共同使用。

#### 规则链接
**MASTER分支 (每日更新)**

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix.yaml

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_IP.yaml

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_Classical.yaml

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_IP.txt

**MASTER分支 CDN (每日更新)**

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/Netflix/Netflix.yaml

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/Netflix/Netflix_IP.yaml

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/Netflix/Netflix_Classical.yaml

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/Netflix/Netflix_IP.txt

**MASTER分支 GHProxy (每日更新)**

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix.yaml

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_IP.yaml

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_Classical.yaml

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_IP.txt

**RELEASE分支 (不定时更新)**

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix.yaml

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_IP.yaml

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_Classical.yaml

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_IP.txt

**RELEASE分支CDN (不定时更新)**

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/Netflix/Netflix.yaml

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/Netflix/Netflix_IP.yaml

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/Netflix/Netflix_Classical.yaml

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/Netflix/Netflix_IP.txt

**RELEASE分支 GHProxy (不定时更新)**

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix.yaml

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_IP.yaml

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_Classical.yaml

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_IP.txt

## 子规则/排除规则


当前分流规则，未包含其他子规则。

## 数据来源

《Netflix》的数据来自以下链接，如与本项目的《Netflix》规则混合使用，可能会造成规则大量重复。

- https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Netflix.list
- https://raw.githubusercontent.com/GeQ1an/Rules/master/QuantumultX/Filter/Optional/Netflix.list
- https://raw.githubusercontent.com/LM-Firefly/Rules/master/Global-Services/Netflix.list
- https://raw.githubusercontent.com/QiuSimons/Netflix_IP/master/getflix.txt
- https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/NetflixIP.list
- https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Providers/Ruleset/Netflix.yaml
- https://raw.githubusercontent.com/zqzess/rule_for_quantumultX/master/QuantumultX/rules/Netflix.list
- https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Providers/Ruleset/NetflixIP.yaml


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

- `v2fly/domain-list-community data/netflix`

当前规则统计：DOMAIN-KEYWORD 4，DOMAIN-REGEX 4，DOMAIN-SUFFIX 24，IP-CIDR 1115，IP-CIDR6 4，PROCESS-NAME 1，USER-AGENT 1，共 1153 条。

### OpenClash / Mihomo 引用示例

```yaml
rule-providers:
  Netflix:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_Classical.yaml"
    path: ./rule_provider/Netflix_Classical.yaml
    interval: 86400
  Netflix-Domain:
    type: http
    behavior: domain
    format: yaml
    url: "https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/Netflix/Netflix_Domain.yaml"
    path: ./rule_provider/Netflix_Domain.yaml
    interval: 86400
rules:
  - RULE-SET,Netflix,PROXY
  - RULE-SET,Netflix-Domain,PROXY
```

说明：LuCI 界面添加规则集时只能用 yaml 变体；`.list`/`.txt` 需在覆写脚本里显式写 `format: text`。`_Domain.txt` 的 `.` 前缀只匹配子域名，推荐用 `+.` 的 `_Domain.yaml`。Mihomo 不支持 USER-AGENT，本目录已剔除。

<!-- rules-upstream:end -->
