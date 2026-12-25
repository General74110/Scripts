# kelee 脚本镜像

`Loon/Plugins/kelee/` 中使用脚本重写的插件所引用的脚本镜像于此（按上游 `hub.kelee.one/plugins/` 的子目录结构存放），由 GitHub Action 每周同步，插件内的脚本地址已替换为本仓库 raw 地址。纯规则/重写/内联 jq 的插件不需要脚本，不在此目录。

注：2026-12-25 实测上游脚本地址返回插件中心网页而非脚本内容，同步脚本会依次尝试上游与公开镜像（fkingikelee/fkikelee、axtyet/Luminous）获取真实脚本；上游恢复后自动切回上游为第一来源。
