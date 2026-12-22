/**
 * Loon 自动检测公网 IP + 智能切换模式（精简增强版 + DEBUG）
 * 适用于带eSIM国际漫游的境外网络环境
 * 规则：
 * - 中国大陆（不含港澳台地区） → 规则模式 (filter/分流)
 * - 非大陆   → 直接连接 (direct/全局直连)
 *
 * 作者：General℡
 * 适配：Loon 3.5.4+
 * 注意：
 * - 使用 loon://flowmodel URL Scheme 切换模式
 * - 不依赖任何 HTTP API
 */

// ======================
// 🔧 配置区
// 插件参数通过 $argument 对象传入，未传入时使用下面的默认值，
// 默认值与原脚本保持一致，脱离插件单独运行行为不变。
// ======================
const ARGS = (typeof $argument === "object" && $argument) ? $argument : {};

function argBool(value, fallback) {
    return typeof value === "boolean" ? value : fallback;
}

function argNumber(value, fallback, min) {
    const num = Number(value);
    return Number.isFinite(num) && num >= min ? num : fallback;
}

function argMode(value, fallback) {
    return ["direct", "filter", "proxy"].includes(value) ? value : fallback;
}

const NOTIFY = argBool(ARGS.notify, true);        //通知
const DEBUG = argBool(ARGS.debug, false);         // 调试开关
const DELAY = argNumber(ARGS.delay, 3000, 0);     //延时运行
const CONFIRM = Math.max(1, Math.floor(argNumber(ARGS.confirm, 1, 1))); //防止地区判断抖动
const IP_RETRY = Math.max(1, Math.floor(argNumber(ARGS.ipRetry, 3, 1))); //IP 获取重试次数
const IP_RETRY_DELAY = argNumber(ARGS.ipRetryDelay, 3000, 0); //IP 获取重试间隔
const CN_MODE = argMode(ARGS.cnMode, "filter");       //大陆模式
const NON_CN_MODE = argMode(ARGS.nonCnMode, "direct"); //非大陆模式
const IP_API_URL = (typeof ARGS.ipApiUrl === "string" && ARGS.ipApiUrl.trim())
    ? ARGS.ipApiUrl.trim()
    : "https://myip.ipip.net/json";              //IP 查询接口

const STORE_REGION = "Loon_LastRegion";
const STORE_COUNT  = "Loon_ConfirmCount";

// 模式名 → Loon running_model 数值（0 直连 / 1 分流 / 2 全局代理）
const MODE_MAP = {
    direct: 0,
    filter: 1,
    proxy: 2
};

// ======================
// 🧪 调试函数
// ======================
function debug(...args) {
    if (DEBUG) console.log("[DEBUG]", ...args);
}

// ======================
// 🚀 主流程
// ======================
(async () => {
    try {
        debug("脚本启动，延迟:", DELAY);
        await sleep(DELAY);

        // 1️⃣ 获取公网信息
        const info = await getIPWithRetry();
        const { ip, region, isp } = info;

        console.log(`IP: ${ip}`);
        console.log(`地区: ${region}`);
        console.log(`运营商: ${isp}`);

        debug("解析结果:", info);

        if (region === "未知") {
            console.log("地区未知，跳过切换");
            return;
        }

        // 2️⃣ 判断是否大陆
        const isCN =
            /中国/.test(region) &&
            !/香港|澳门|台湾/.test(region);

        const targetMode = isCN ? CN_MODE : NON_CN_MODE;

        debug("是否大陆:", isCN);
        debug("目标模式:", targetMode);

        const modeText = {
            filter: "规则模式",
            direct: "直接连接",
            proxy: "全局代理"
        };

        // 2️⃣.5️⃣ 目标模式与当前模式一致时直接结束，不切换、不通知
        const currentMode = getCurrentMode();
        debug("当前模式:", currentMode);

        if (currentMode !== null && MODE_MAP[targetMode] === currentMode) {
            console.log(`当前已是${modeText[targetMode]}，无需切换`);
            return;
        }

        // 3️⃣ 防抖
        const lastRegion = $persistentStore.read(STORE_REGION);
        let count = Number($persistentStore.read(STORE_COUNT) || 0);

        debug("上次地区:", lastRegion);
        debug("当前计数:", count);

        if (region === lastRegion) {
            count++;
        } else {
            count = 1;
            $persistentStore.write(region, STORE_REGION);
        }

        $persistentStore.write(String(count), STORE_COUNT);

        debug("更新后计数:", count);

        if (count < CONFIRM) {
            console.log(`确认中 ${count}/${CONFIRM}`);
            return;
        }

        // 4️⃣ 切换模式
        debug("开始切换模式:", targetMode);
        await setMode(targetMode);

        console.log(`已切换至: ${targetMode}`);

        // 5️⃣ 通知
        if (NOTIFY) {
            $notification.post(
                "网络环境变化 🟢",
                `模式已切换至: ${modeText[targetMode]}`,
                `IP: ${ip}\n地区: ${region}\n运营商: ${isp}`
            );
        }

    } catch (e) {
        console.log("错误:", e);
        if (NOTIFY) {
            $notification.post("IP 检测失败 🔴", String(e), "保持当前模式");
        }
    } finally {
        done();
    }
})();

// ======================
// 🌐 获取 IP
// ======================
function getIP() {
    return new Promise((resolve, reject) => {
        debug("请求 IP 查询接口:", IP_API_URL);

        $httpClient.get({
            url: IP_API_URL,
            timeout: 60000
        }, (err, resp, data) => {
            if (err) {
                debug("请求失败:", err);
                return reject(err);
            }

            debug("原始返回长度:", data?.length);

            const info = parseIPIP(data);

            if (!info.ip || info.ip === "未知") {
                debug("解析失败:", data);
                return reject("解析失败");
            }

            resolve(info);
        });
    });
}

async function getIPWithRetry() {
    let lastError = null;

    for (let i = 1; i <= IP_RETRY; i++) {
        try {
            debug(`第 ${i}/${IP_RETRY} 次获取 IP`);
            return await getIP();
        } catch (e) {
            lastError = e;
            debug(`第 ${i} 次获取 IP 失败:`, e);

            if (i < IP_RETRY) {
                console.log(`网络未恢复，${IP_RETRY_DELAY}ms 后重试 (${i}/${IP_RETRY})`);
                await sleep(IP_RETRY_DELAY);
            }
        }
    }

    throw lastError || new Error("获取 IP 失败");
}

// ======================
// 📦 解析
// ======================
function parseIPIP(raw) {
    debug("开始解析 JSON");

    let json;
    try {
        json = JSON.parse(raw);
    } catch (e) {
        debug("JSON 解析失败:", raw);
        return { ip: "未知", region: "未知", isp: "未知" };
    }

    debug("JSON 对象:", json);

    if (json?.ret !== "ok" || !json?.data) {
        debug("返回状态异常:", json);
        return { ip: "未知", region: "未知", isp: "未知" };
    }

    const ip = json.data.ip || "未知";
    const location = Array.isArray(json.data.location) ? json.data.location : [];

    const regionParts = location
        .slice(0, 4)
        .filter(part => typeof part === "string" && part.trim());

    const region = regionParts.length ? regionParts.join(" ") : "未知";
    const isp = location[4]?.trim() || "未知";

    const result = { ip, region, isp };

    debug("解析结果:", result);

    return result;
}

// ======================
// 🌍 Loon 原生模式切换
// ======================
function getCurrentMode() {
    try {
        const config = JSON.parse($config.getConfig() || "{}");
        const model = Number(config.running_model);
        return [0, 1, 2].includes(model) ? model : null;
    } catch (e) {
        debug("读取当前模式失败:", e);
        return null;
    }
}

function setMode(mode) {
    if (!(mode in MODE_MAP)) {
        throw new Error("不支持的模式: " + mode);
    }

    debug("调用 Loon 原生模式接口:", mode);

    const result = $config.setRunningModel(MODE_MAP[mode]);

    if (result === false) {
        throw new Error("Loon 模式切换失败: " + mode);
    }

    debug("模式切换接口返回:", result);
}

// ======================
// 🧩 工具
// ======================
function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
}

function done() {
    debug("脚本结束");
    $done();
}
