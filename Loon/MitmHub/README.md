# MitmHub X 去广告（Loon 接入）

把 X / Twitter 域名从 Loon 分流到自建的 [mitmhub](https://github.com/Reukix/mitmhub) 服务端，由它免 CA 解密并删除时间线推广条目。2026-12-29 已在 iPhone（iOS 27.0.1）+ Loon 上实测可用。

> mitmhub 本体不在本仓库镜像，源码与版权归原作者 Reukix（AGPL-3.0），请到原仓库获取。本目录只放 Loon 侧的分流插件与接入说明。

## 原理

mitmhub 是纯 Go 单二进制的模块化 MITM 代理，利用 CVE-2026-114015 畸形叶证书，未修复的 Apple 设备不用装根证书就能解密 HTTPS；分流客户端（原项目用 Surge，这里用 Loon）只负责把目标域名转发给它，App 本体不注入代码。预置模块 `x-adblock` 移除 GraphQL 时间线推广条目，并拦截 `/1.1/promoted_content/*` 广告上报。

**免 CA 只对未修复系统有效**：iOS/iPadOS 27.3.1、18.7.13、17.7.12 已修复。已修复系统只能切标准 CA 模式（需装根证书），与 Loon 自带 MITM 无区别。

## 部署服务端

需要 Go 1.24+ 自行编译（无 Release），无 CGO，可交叉编译 arm64 放软路由/家庭服务器：

```sh
git clone https://github.com/Reukix/mitmhub.git
cd mitmhub
go build -o mitmhub .
./mitmhub -mode cve -intercept modules -listen <tailnet IP>:8888 -web <tailnet IP>:8899
```

安全要点：

- **只绑 tailnet / 内网地址，不要绑 `0.0.0.0` 更不要公网映射**，Web 控制台无鉴权
- 防火墙只放行手机的 tailnet 地址
- 只启用 `x-adblock` 模块；若已在用 Reloc 网络定位改写，**禁用 mitmhub 的 reloc 模块**，避免两个定位改写冲突
- 服务端出站要能到达 X 域名，国内网络需让其出站走代理（如 OpenClash TUN）

## Loon 配置

1. 加本地节点（地址换成你的服务端 tailnet IP）：

   ```
   MITMHUB-HTTP = http,<tailnet IP>,8888
   ```

2. 加代理链（经 Tailscale 隧道到服务端，与 Reloc 链同理）：

   ```
   [Proxy Chain]
   MITMHUB = muse隧道,MITMHUB-HTTP
   ```

   `muse隧道` 是 Loon 内置 Tailscale 节点，按你自己的隧道节点名替换。

3. 安装本目录插件 [MitmHubX.plugin](MitmHubX.plugin)，安装时策略选 `MITMHUB`。插件规则：

   ```
   DOMAIN-SUFFIX,x.com,PROXY
   DOMAIN-SUFFIX,twitter.com,PROXY
   ```

   插件层级高于远程规则集，不会被 Twitter 远程规则截走。

4. Loon 自身 MITM 不要解密 x.com / twitter.com，避免双重 MITM。

## 验证

- Loon 规则匹配：`x.com`、`api.x.com`、`twitter.com` 应命中插件 → `MITMHUB`
- 打开 X 刷时间线，推广条目消失即生效；mitmhub Web 控制台可看实时流量与改写记录

## 回滚

停用/删除 Loon 插件即可恢复原分流；服务端停掉进程、删防火墙放行规则。
