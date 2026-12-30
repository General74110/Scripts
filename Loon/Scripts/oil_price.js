/******************************************
 * 今日油价（Loon 适配版）
 *
 * 原脚本：https://raw.githubusercontent.com/Toperlock/Quantumult/main/task/oil_price.js
 * 转自：https://raw.githubusercontent.com/RS0485/network-rules/main/scripts/gas-price.js
 * 感谢 @chavyleung, @Keywos
 *
 * 本次修改：
 * - 地区真正支持插件参数 region，优先级：插件参数 > BoxJS 的 oilArea > 福建
 * - 地区填拼音，支持省/市/区，如 fujian、fujian/fuzhou/gulou、zhejiang/wenzhou
 * - 陕西拼音与山西相同，陕西填 shanxi-3
 * - 去掉 Env 依赖，改用 Loon 原生 $httpClient / $notification / $persistentStore
 * - 请求失败、HTTP 非 200、解析不到价格时给出明确通知，不再直接报错中断
 * - 调价提示解析加容错，价格条数不再写死为 4 条
 *
 * 插件参数（[Argument] 传入 $argument 对象）：
 * - region：地区拼音，留空则读 BoxJS 的 oilArea，未设置默认 fujian
 * - notify：是否发送通知，默认 true
 * - debug：是否输出调试日志，默认 false
 *
 * 脱离插件单独运行也兼容字符串参数，如 argument="region=zhejiang/wenzhou"
 ******************************************/

const DEFAULT_REGION = "fujian";

function parseArgument() {
    if (typeof $argument === "object" && $argument !== null) return $argument;
    if (typeof $argument === "string" && $argument.trim()) {
        const text = $argument.trim();
        if (text.startsWith("{")) {
            try { return JSON.parse(text); } catch (e) { /* fall through */ }
        }
        if (text.includes("=")) {
            const obj = {};
            text.split(/[&;]/).forEach((pair) => {
                const idx = pair.indexOf("=");
                if (idx > 0) obj[pair.slice(0, idx).trim()] = pair.slice(idx + 1).trim();
            });
            return obj;
        }
        return { region: text };
    }
    return {};
}

function argBool(value, fallback) {
    if (typeof value === "boolean") return value;
    if (typeof value === "string") {
        if (/^(true|1|yes|on)$/i.test(value.trim())) return true;
        if (/^(false|0|no|off)$/i.test(value.trim())) return false;
    }
    return fallback;
}

function normalizeRegion(value) {
    if (typeof value !== "string") return null;
    const region = value.trim().toLowerCase()
        .replace(/^\/+|\/+$/g, "")
        .replace(/\.shtml$/, "");
    return /^[a-z0-9]+(?:[-/][a-z0-9]+)*$/.test(region) ? region : null;
}

const ARGS = parseArgument();
const NOTIFY = argBool(ARGS.notify, true);
const DEBUG = argBool(ARGS.debug, false);

let storedRegion = null;
try {
    storedRegion = normalizeRegion($persistentStore.read("oilArea"));
} catch (e) { /* 读不到持久化存储时用默认值 */ }

const REGION = normalizeRegion(ARGS.region) || storedRegion || DEFAULT_REGION;
const QUERY_URL = `http://m.qiyoujiage.com/${REGION}.shtml`;

let finished = false;
function finish() {
    if (finished) return;
    finished = true;
    $done();
}

function debug(...args) {
    if (DEBUG) console.log("[DEBUG] " + args.join(" "));
}

function notify(title, subtitle, body) {
    console.log(`${title}\n${subtitle}\n${body}`);
    if (NOTIFY) $notification.post(title, subtitle, body);
}

function parsePrices(html) {
    const prices = [];
    const reg = /<dt>([^<]*油)<\/dt>[\s\S]*?<dd>([\d.]+)\(元\)<\/dd>/g;
    let m;
    while ((m = reg.exec(html)) !== null) {
        prices.push({ name: m[1].trim(), value: `${m[2]} 元/L` });
    }
    return prices;
}

function parseAdjustTips(html) {
    const match = html.match(/<div class="tishi">\s*<span>([^<]*)<\/span><br\s*\/?>([\s\S]*?)<br\s*\/?>/);
    if (!match) return "";

    const dateMatch = match[1].match(/\d{1,2}月\d{1,2}日(?:\d{1,2}时)?/);
    const adjustDate = dateMatch ? dateMatch[0] : match[1].trim();
    const tip = match[2].replace(/<[^>]+>/g, "").trim();

    let trend = "↑";
    if (/下调|下跌/.test(tip)) trend = "↓";
    else if (/持平|不调整|搁浅/.test(tip)) trend = "→";

    let value = "";
    const range = tip.match(/([\d.]+)元\/升\s*-\s*([\d.]+)元\/升/);
    const perTon = tip.match(/[\d.]+元\/吨/);
    const perLiter = tip.match(/[\d.]+元\/升/);
    if (range) value = `${range[1]}-${range[2]}元/L`;
    else if (perTon) value = perTon[0];
    else if (perLiter) value = perLiter[0];

    return [adjustDate && `${adjustDate}调整`, value && `${trend} ${value}`]
        .filter(Boolean).join("\t");
}

function parseRegionName(html) {
    const match = html.match(/<title>([^<_]+?)油价/);
    return match ? match[1].trim() : "";
}

debug("地区:", REGION, "URL:", QUERY_URL);

$httpClient.get({
    url: QUERY_URL,
    headers: {
        "Referer": "http://m.qiyoujiage.com/",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36"
    }
}, (error, response, data) => {
    try {
        if (error || !data) {
            notify("今日油价", "查询失败", `请求 ${QUERY_URL} 失败${error ? `：${error}` : ""}`);
            return finish();
        }
        const status = response && (response.status || response.statusCode);
        if (status && status !== 200) {
            notify("今日油价", "查询失败", `${QUERY_URL} 返回 HTTP ${status}，请检查地区拼音是否正确`);
            return finish();
        }

        const prices = parsePrices(data);
        if (prices.length === 0) {
            notify("今日油价", "解析失败", `未从 ${QUERY_URL} 解析到油价，请检查地区拼音或站点是否改版`);
            return finish();
        }

        const regionName = parseRegionName(data);
        const subtitle = parseAdjustTips(data) || (regionName ? `${regionName}油价` : "油价查询");
        const content = prices.map((p) => `${p.name}\t\t\t${p.value}`).join("\n");
        notify(regionName ? `今日油价 · ${regionName}` : "今日油价", subtitle, content);
    } catch (e) {
        notify("今日油价", "查询失败", `脚本异常：${e && e.message ? e.message : e}`);
    }
    finish();
});
