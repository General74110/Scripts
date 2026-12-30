# 🧸 IPTV其他

## 前言

![](https://shields.io/badge/-移除重复规则-ff69b4) ![](https://shields.io/badge/-DOMAIN与DOMAIN--SUFFIX合并-green) ![](https://shields.io/badge/-DOMAIN--SUFFIX间合并-critical) ![](https://shields.io/badge/-DOMAIN与DOMAIN--KEYWORD合并-9cf) ![](https://shields.io/badge/-DOMAIN--SUFFIX与DOMAIN--KEYWORD合并-blue) ![](https://shields.io/badge/-IP--CIDR(6)合并-blueviolet) 

IPTV其他规则由《RULE GENERATOR 规则生成器》自动生成。

分流规则是互联网公共服务的域名和IP地址汇总，所有数据均收集自互联网公开信息，不代表我们支持或使用这些服务。

请通过【中华人民共和国 People's Republic of China】合法的互联网出入口信道访问规则中的地址，并确保在使用过程中符合相关法律法规。

## 规则说明
除中国大陆外其他地区的IPTV

## 规则统计

最后更新时间：2025-06-06 09:20:00

各类型规则统计：
| 类型 | 数量(条)  | 
| ---- | ----  |
| DOMAIN | 2299  | 
| IP-CIDR | 515  | 
| TOTAL | 2814  | 


## Clash 

#### 使用说明
- IPTVOther.yaml，请使用 behavior: "classical"。
- IPTVOther_Resolve.yaml，请使用 behavior: "classical"。
- IPTVOther_Classical.yaml，请使用 behavior: "classical"。
- IPTVOther_Domain.yaml，请使用 behavior: "domain"。

#### 配置建议
- IPTVOther_Classical.yaml 单独使用。
- IPTVOther.yaml、IPTVOther_Domain.yaml 共同使用。
- IPTVOther_Resolve.yaml、IPTVOther_Domain.yaml 共同使用。

#### 规则链接
**MASTER分支 (每日更新)**

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther.yaml

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Classical.yaml

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Domain.txt

**MASTER分支 CDN (每日更新)**

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther.yaml

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Classical.yaml

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Domain.txt

**MASTER分支 GHProxy (每日更新)**

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther.yaml

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Classical.yaml

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Domain.txt

**RELEASE分支 (不定时更新)**

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther.yaml

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Classical.yaml

https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Domain.txt

**RELEASE分支CDN (不定时更新)**

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther.yaml

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Classical.yaml

https://cdn.jsdelivr.net/gh/General74110/Scripts@master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Domain.txt

**RELEASE分支 GHProxy (不定时更新)**

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther.yaml

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Classical.yaml

https://ghproxy.com/https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Domain.txt

## 子规则/排除规则


当前分流规则，未包含其他子规则。

## 数据来源

《IPTV其他》的数据来自以下链接，如与本项目的《IPTV其他》规则混合使用，可能会造成规则大量重复。

- https://raw.githubusercontent.com/imDazui/Tvlist-awesome-m3u-m3u8/master/m3u/%E5%8F%B0%E6%B9%BE%E9%A6%99%E6%B8%AF%E6%BE%B3%E9%97%A82023.m3u
- https://raw.githubusercontent.com/imDazui/Tvlist-awesome-m3u-m3u8/master/m3u/%E5%9B%BD%E5%A4%96%E7%94%B5%E8%A7%86%E5%8F%B02023.m3u8


感谢以上规则作者的辛勤付出（排名不分先后）。

## 最后

### 感谢

[@fiiir](https://github.com/fiiir) [@Tartarus2014](https://github.com/Tartarus2014) [@zjcfynn](https://github.com/zjcfynn) [@chenyiping1995](https://github.com/chenyiping1995) [@vhdj](https://github.com/vhdj)

提供规则数据源及改进建议。

### 其他

请不要对外宣传本项目。

<!-- rules-upstream:start -->

## 上游与维护

原作者 blackmatrix7 已停止更新，本类暂未找到仍在维护的等价上游，规则冻结在移植时的版本（2026-10-28），仅链接改指本仓库。找到上游后在 `.github/rules-sources.json` 里补上即可自动同步。

### OpenClash / Mihomo 引用示例

```yaml
rule-providers:
  IPTVOther:
    type: http
    behavior: classical
    format: yaml
    url: "https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Classical.yaml"
    path: ./rule_provider/IPTVOther_Classical.yaml
    interval: 86400
  IPTVOther-Domain:
    type: http
    behavior: domain
    format: yaml
    url: "https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Rules/Open%20Clash/IPTVOther/IPTVOther_Domain.yaml"
    path: ./rule_provider/IPTVOther_Domain.yaml
    interval: 86400
rules:
  - RULE-SET,IPTVOther,PROXY
  - RULE-SET,IPTVOther-Domain,PROXY
```

说明：LuCI 界面添加规则集时只能用 yaml 变体；`.list`/`.txt` 需在覆写脚本里显式写 `format: text`。`_Domain.txt` 的 `.` 前缀只匹配子域名，推荐用 `+.` 的 `_Domain.yaml`。Mihomo 不支持 USER-AGENT，本目录已剔除。

<!-- rules-upstream:end -->
