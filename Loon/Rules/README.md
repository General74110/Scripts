# Rules

分流规则集，五平台：`AdGuard` / `Loon` / `Open Clash` / `QuantumultX` / `Surge`。

原作者 [blackmatrix7](https://github.com/blackmatrix7) 的 ios_rule_script 已归档停更
（最后更新 2026-10-28），本目录为其 `rule/` 的移植，并改为从仍在维护的上游每日同步：

- 每类规则的上游来源逐个写在 [`.github/rules-sources.json`](../../.github/rules-sources.json)：
  - `replace`：域名以上游为准（以 v2fly/domain-list-community 为主），
    保留移植版的 IP-CIDR / USER-AGENT / PROCESS-NAME 等非域名规则；
  - `union`：移植版与上游取并集（上游为更宽的母类或补充源，如 anti-AD、ACL4SSR、
    Loyalsoldier、felixonmars/dnsmasq-china-list、中国 IP/ASN 库）；
  - `static`：逐个核查后无仍在维护的等价上游，冻结在移植版并在该类 README 注明。
- 同步脚本：[`.github/scripts/sync_rules.py`](../../.github/scripts/sync_rules.py)，
  GitHub Action 每日 19:47（北京时间）运行，上游无变化不产生提交，
  结果经 Bark 通知。某类上游拉取失败或规则数暴跌时保留旧版，不会把规则同步没了。
- 所有 README 与文件头链接均指向本仓库 General74110/Scripts。

## Open Clash 说明

`Open Clash` 目录即原 Clash 规则，已按 Mihomo / OpenClash 的 rule-providers 规范调整：

- 主推 `*_Classical.yaml`（`behavior: classical, format: yaml`，全量规则）和
  `*_Domain.yaml`（`behavior: domain, format: yaml`，`+.` 域名集）；
  LuCI 界面添加规则集时只能用 yaml 变体，`.list` / `.txt` 需在覆写脚本里写 `format: text`。
- Mihomo 不支持 USER-AGENT，本目录已剔除（Loon / Surge / QuantumultX 版保留）；
  `IP-CIDR6` 为 Mihomo 合法别名，保留原样。
- `*_Domain.txt` 的 `.` 前缀只匹配子域名不匹配裸域名，推荐用 `+.` 版。
- 每类 README 末尾有可直接抄的 rule-providers 引用示例。

## 版权

规则数据来自各上游开源项目，版权归原作者所有；移植部分遵循原项目 GPL-2.0。
