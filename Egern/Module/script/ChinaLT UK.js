/*
 * 中国利亚UK小组件（Egern 版，单文件三模式）· 透明版
 * 状态：数据层已补全（逆向自 ctexcel.com 的 UK 接口）
 *
 * 三种用法（脚本 URL 填同一个文件）：
 *   1. generic 类型 → iOS 小组件：显示剩余话费 / 剩余流量 / 剩余语音
 *   2. http_request 类型 → 登录捕获：登录一次自动存下加密参数（params）、Cookie
 *   3. http_response 类型 → Cookie 刷新：自动从登录响应里抓 Set-Cookie
 *
 * 环境变量：
 *   UK_PHONENUMBER          英国手机号（必填）
 *   UK_SHOW_USED_FLOW       'true' 显示已用流量，否则显示剩余流量（默认剩余）
 *   UK_TITLE                小组件标题，默认 "中国利亚UK"
 *   UK_WIDGET_STYLE         'glass'（默认）/ 'classic'
 *   UK_DEBUG                'true' 在小组件上显示调试信息
 *
 * 数据来源：
 *   https://www.ctexcel.com/newcteuk/logged/getMyBundleInfo/0  （套餐余量）
 *   https://www.ctexcel.com/newcteuk/citiAutoRenewal/arBundleInfo  （自动续费套餐）
 *   https://www.ctexcel.com/newcteuk/balance/balanceInfo  （余额查询）
 */

/*
 * 中国利亚UK小组件（Egern 版，单文件三模式）· 透明版
 * 修复：正确解析 bundleUsageList / data.data 双结构，余额取 bundle 响应
 */

'use strict';

const STORE = {
    paramsEnc: 'uk_params_enc',
    loginUrl: 'uk_login_url',
    cookie: 'uk_cookie',
    loginTs: 'uk_login_ts',
    refreshTs: 'uk_refresh_ts',
    datasource: 'uk_datasource',
    rawDebug: 'uk_raw_debug',
    planDebug: 'uk_plan_debug',
    phoneBackup: 'uk_phone_backup',
};

const API_BUNDLE = 'https://www.ctexcel.com/newcteuk/logged/getMyBundleInfo/0';
const API_BUNDLE_INFO = 'https://www.ctexcel.com/newcteuk/citiAutoRenewal/arBundleInfo';
const UA_WAP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_3_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148/wkwebview';

/* ==================== 工具 ==================== */

function pad2(n) { return n < 10 ? `0${n}` : `${n}`; }

function fmtTime(ts) {
    const d = new Date(ts);
    return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function getHeader(headers, name) {
    if (!headers) return '';
    if (typeof headers.get === 'function') {
        try {
            const v = headers.get(name);
            if (v) return v;
        } catch (e) { /* ignore */ }
    }
    const want = String(name).toLowerCase();
    for (const k of Object.keys(headers)) {
        if (String(k).toLowerCase() === want) {
            const v = headers[k];
            return Array.isArray(v) ? v.join('; ') : (v || '');
        }
    }
    return '';
}

function num(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
}

function safeStr(v, fallback = '') {
    return (v !== null && v !== undefined) ? String(v).trim() : fallback;
}

function isCaptureUrl(url) {
    return /ctexcel\.com\/newcteuk\/(logged|citiAutoRenewal|balance|userinfo)/i.test(url);
}

function dlog(ctx, msg) {
    if (typeof console !== 'undefined' && console.log) {
        try { console.log(`[UK] ${msg}`); } catch (e) {}
    }
}

function randomDigits(n) {
    let s = '';
    for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 10);
    return s;
}

/* ==================== 捕获 ==================== */

// http_request：抓加密参数
async function handleCapture(ctx) {
    const req = ctx.request || {};
    const url = req.url || '';
    const headers = req.headers || {};
    dlog(ctx, `REQ ${req.method || ''} ${url.slice(0, 200)}`);
    if (!isCaptureUrl(url)) return;

    let rawBody = '';
    try {
        if (typeof $request !== 'undefined' && $request && typeof $request.body === 'string' && $request.body.length > 0) {
            rawBody = $request.body;
        }
    } catch (e) {}
    if (!rawBody) {
        rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || '');
    }

    const prevEnc = ctx.storage.get(STORE.paramsEnc);
    const changed = prevEnc !== rawBody;

    const wasExpired = (ctx.storage.get('uk_expire_notify') || '0') !== '0';
    const shouldNotify = !prevEnc || wasExpired || ((ctx.env || {}).UK_CAPTURE_NOTIFY === 'true');

    ctx.storage.set(STORE.paramsEnc, rawBody);
    ctx.storage.set(STORE.loginUrl, url);
    const cookie = String(getHeader(headers, 'cookie') || '').trim();
    if (cookie) ctx.storage.set(STORE.cookie, cookie);

    if (changed) {
        ctx.storage.set(STORE.loginTs, String(Date.now()));
        ctx.storage.set('uk_expire_fails', '0');
        if (shouldNotify) {
            ctx.notify({ title: '中国联通英国', body: wasExpired ? '登录已恢复，小组件将自动更新' : '登录参数捕获成功，小组件将自动更新' });
            if (wasExpired) ctx.storage.set('uk_expire_notify', '0');
        }
    }
}

// http_response：抓 Set-Cookie
async function handleRespCapture(ctx) {
    const req = ctx.request || {};
    const resp = ctx.response || {};
    const url = req.url || resp.url || '';
    if (!isCaptureUrl(url)) return;
    const respHeaders = resp.headers || {};
    const setCookie = String(getHeader(respHeaders, 'set-cookie') || '').trim();
    if (setCookie && ctx.storage.get(STORE.cookie) !== setCookie) {
        ctx.storage.set(STORE.cookie, setCookie);
    }
}

/* ==================== 数据层 ==================== */

// 手机号：优先读 Env，Env 为空时用本地备份
function getPhone(ctx) {
    const fromEnv = String((ctx.env && ctx.env.UK_PHONENUMBER) || '').trim();
    if (/^\+?\d{10,12}$/.test(fromEnv.replace(/[\s-]/g, ''))) {
        try { ctx.storage.set(STORE.phoneBackup, fromEnv); } catch (e) {}
        return fromEnv;
    }
    try {
        const bak = String(ctx.storage.get(STORE.phoneBackup) || '').trim();
        if (/^\+?\d{10,12}$/.test(bak)) return bak;
    } catch (e) {}
    return '';
}

/**
 * 合并 bundle 数据：
 *   - bundleUsageList[0] （getMyBundleInfo）：余额、eu/voice/当前用量、套餐名、效期
 *   - data （arBundleInfo）：localData/dataEu 等总包口径
 */
function mergeBundle(bundle, bundleInfo) {
    const main = (bundle && bundle.list) || {};
    const mainData = (bundle && bundle.raw) || {};
    const extra = (bundleInfo && bundleInfo.raw) || {};
    return Object.assign({}, main, {
        balance: mainData.balance || extra.balance || '0.00',
        msisdn: safeStr(mainData.msisdn || mainData.mobile || extra.msisdn || main.msisdn),
        bundleName: safeStr(main.bundleName || extra.bundleName || mainData.bundleName),
        bundleCode: safeStr(main.bundleCode || extra.bundleCode || mainData.bundleCode),
        validity: safeStr(main.validity || extra.validity || mainData.validity || '0'),
        autoTime: safeStr(main.bundleTime || extra.autoTime || mainData.autoTime || ''),
    });
}

// 解析 getMyBundleInfo，数据在 data.bundleUsageList[0]
function parseBundleList(raw) {
    try {
        const data = raw && raw.data ? raw.data : raw;
        const list = Array.isArray(data && data.bundleUsageList) ? data.bundleUsageList : [];
        const item = list.length > 0 ? list[0] : {};
        return {
            list: {
                msisdn: safeStr(item.msisdn),
                bundleCode: safeStr(item.bundleCode),
                bundleName: safeStr(item.bundleName),
                dataUsed: num(item.data),           // 已用
                dataTotal: num(item.dataTotal),     // 总
                data: num(item.data),
                dataTotalTotal: num(item.dataTotal),
                eurData: num(item.eurData),               // 欧洲剩余 MB
                eurDataTotal: num(item.eurDataTotal),     // 欧洲总 MB
                ukVoice: num(item.ukVoice),      // 英国语音剩余
                cnVoice: num(item.cnVoice),
                sms: safeStr(item.sms || 'Unlimited'),
                validity: safeStr(item.validity || '0'),
                bundleTime: safeStr(item.bundleTime || ''),
                bundlePrice: num(item.bundlePrice || 0),
            },
            raw: data,
            balance: safeStr(data.balance || '0.00'),
        };
    } catch (e) {
        dlog(null, `parseBundleList error: ${e.message}`);
        return { list: {}, raw: {}, balance: '0.00' };
    }
}

// 解析 arBundleInfo，数据在 data.data 内
function parseBundleInfo(raw) {
    try {
        const data = raw && raw.data && raw.data.data ? raw.data.data : (raw && raw.data) || {};
        return {
            raw: data,
            msisdn: safeStr(data.msisdn),
            bundleCode: safeStr(data.bundleCode),
            bundleName: safeStr(data.bundleName),
            localData: num(data.localData),     // GB
            dataEu: num(data.dataEu),           // GB
            dataCh: num(data.dataCh),
            localSms: safeStr(data.localSms || 'Unlimited'),
            localVoice: num(data.localVoice),   // 分钟
            validity: safeStr(data.validity || '0'),
            autoTime: safeStr(data.autoTime || ''),
            price: num(data.price || 0),
            balance: safeStr(data.balance || '0.00'),
        };
    } catch (e) {
        dlog(null, `parseBundleInfo error: ${e.message}`);
        return { raw: {}, balance: '0.00' };
    }
}

// 查询：套餐 + 套餐详情
async function queryData(ctx) {
    const cookie = ctx.storage.get(STORE.cookie) || '';
    if (!cookie) {
        const e = new Error('no-cookie');
        e.stage = 'session';
        throw e;
    }
    const headers = {
        'Host': 'www.ctexcel.com',
        'Accept': 'application/json',
        'User-Agent': UA_WAP,
        'Cookie': cookie,
        'x-time': String(Date.now()),
    };

    let bundle = { list: {}, raw: {}, balance: '0.00' };
    try {
        const resp = await ctx.http.post(API_BUNDLE, { headers, timeout: 15000 });
        if (resp && resp.status === 200) {
            const text = typeof resp.text === 'function' ? await resp.text() : String(resp.body || '');
            bundle = parseBundleList(JSON.parse(text));
            dlog(ctx, `套餐: ${JSON.stringify(bundle.list).slice(0, 200)}`);
        }
    } catch (e) { dlog(ctx, `套餐查询失败: ${e.message}`); }

    let bundleInfo = { raw: {}, balance: '0.00' };
    try {
        const resp = await ctx.http.post(API_BUNDLE_INFO, { headers, timeout: 15000 });
        if (resp && resp.status === 200) {
            const text = typeof resp.text === 'function' ? await resp.text() : String(resp.body || '');
            bundleInfo = parseBundleInfo(JSON.parse(text));
            dlog(ctx, `套餐详情: ${JSON.stringify(bundleInfo.raw).slice(0, 200)}`);
        }
    } catch (e) { dlog(ctx, `套餐详情查询失败: ${e.message}`); }

    return {
        bundle: mergeBundle(bundle, bundleInfo),
        bundleRaw: bundle,
        bundleInfo,
    };
}

/* ==================== 渲染层 ==================== */

const C_FEE = '#FF9F0A';
const C_FLOW = '#0A84FF';
const C_VOICE = '#30D158';
const WARN = '#FF453A';
const TXT = { light: '#000000', dark: '#FFFFFF' };
const SUB = { light: '#3C3C4399', dark: '#EBEBF599' };
const GLASS = { light: '#FFFFFFA6', dark: '#FFFFFF1A' };

const isGlass = (ctx) => String((ctx.env || {}).UK_WIDGET_STYLE || 'glass').trim().toLowerCase() !== 'classic';
const rootBg = (ctx) => isGlass(ctx) ? {} : { backgroundGradient: { type: 'linear', colors: [{ light: '#EAF3FF', dark: '#0B1A33' }, { light: '#F4F0FF', dark: '#120B24' }], stops: [0, 1], startPoint: { x: 0, y: 0 }, endPoint: { x: 1, y: 1 } } };

function t(text, size, weight, color, extra) {
    return Object.assign({ type: 'text', text: String(text), font: { size, weight: weight || 'regular' }, textColor: color || TXT, maxLines: 1, minScale: 0.6 }, extra || {});
}

function glass(children, extra) {
    return Object.assign({ type: 'stack', direction: 'column', alignItems: 'start', gap: 6, padding: 12, borderRadius: 22, backgroundColor: GLASS, children }, extra || {});
}

function header(title, ds, fromCache) {
    return {
        type: 'stack', direction: 'row', alignItems: 'center', gap: 4,
        children: [
            { type: 'image', src: 'sf-symbol:antenna.radiowaves.left.and.right', width: 12, height: 12, color: C_FLOW },
            t(title, 'footnote', 'semibold'),
            { type: 'spacer' },
            t(`${fromCache ? '缓存 · ' : ''}更新 ${ds && ds.updatedAt ? fmtTime(ds.updatedAt) : '--'}`, 10, 'regular', SUB, { minScale: 1 }),
        ],
    };
}

function gaugeSvg(pct, color, w) {
    const stroke = 12, r = (w - stroke) / 2, cx = w / 2, cy = w / 2, h = w / 2 + stroke / 2;
    const p = Math.max(0, Math.min(1, Number(pct) || 0));
    const pt = a => [(cx - r * Math.cos(a)).toFixed(2), (cy - r * Math.sin(a)).toFixed(2)];
    const [x0, y0] = pt(0), [xp, yp] = pt(Math.PI * p);
    let body = `<path d='M ${x0} ${y0} A ${r} ${r} 0 0 1 ${xp} ${yp}' fill='none' stroke='${color}' stroke-width='${stroke}' stroke-linecap='round'/>`;
    return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'>${body}</svg>`);
}

function barSvg(pct, color, w, h) {
    const p = Math.max(0, Math.min(1, Number(pct) || 0));
    const r = h / 2, fw = p > 0 ? Math.max(h, w * p) : 0;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'>` +
        `<rect width='${w}' height='${h}' rx='${r}' fill='${color}' fill-opacity='0.2'/>` +
        (fw ? `<rect width='${fw.toFixed(1)}' height='${h}' rx='${r}' fill='${color}'/>` : '') + `</svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

function pctText(d) { return d && d.percent > 0 ? `${Math.round(d.percent * 100)}%` : ''; }

/* ---------- 组件 ---------- */

function gaugeCard(icon, color, d, fallbackTitle, opt) {
    const o = opt || {};
    const data = d || { title: fallbackTitle, number: '--', unit: '', percent: 0 };
    const pct = data.percent > 0 ? Math.round(data.percent * 100) : 0;
    const gw = o.gw || 46;
    return glass([
        {
            type: 'stack', direction: 'row', alignItems: 'center', gap: 3,
            children: [
                { type: 'image', src: `sf-symbol:${icon}`, width: 10, height: 10, color },
                t(o.title || data.title || fallbackTitle, 9, 'medium', SUB, { minScale: 1 }),
            ],
        },
        {
            type: 'stack', direction: 'column', alignItems: 'center', gap: -3,
            children: [
                { type: 'image', src: gaugeSvg(data.percent, color, 64), width: gw, height: Math.round(gw * 38 / 64) },
                t(`${pct}%`, 9, 'bold', color, { minScale: 1 }),
            ],
        },
        {
            type: 'stack', direction: 'row', alignItems: 'end', gap: 2,
            children: [
                t(data.number, o.numSize || 15, 'bold', TXT, { minScale: 0.7 }),
                t(data.unit || '', 9, 'semibold', SUB, { minScale: 1 }),
            ],
        },
    ], { flex: 1, alignItems: 'center', gap: 2, padding: [7, 4], borderRadius: 16, ...(o.height ? { height: o.height } : {}) });
}

function feeBig(ds, ins, size) {
    const color = ins.lowFee ? WARN : TXT;
    return {
        type: 'stack', direction: 'column', alignItems: 'start', gap: 0,
        children: [
            t(ins.lowFee ? '话费不足' : '剩余话费', 'caption2', 'medium', ins.lowFee ? WARN : SUB),
            { type: 'stack', direction: 'row', alignItems: 'end', gap: 1, children: [t('£', 'subheadline', 'semibold', ins.lowFee ? WARN : SUB), t(ds.fee.number, size || 28, 'bold', color)] },
        ],
    };
}

/* ==================== 小组件（generic） ==================== */

async function handleWidget(ctx) {
    const title = (ctx.env.UK_TITLE || '中国联通英国').trim() || '中国联通英国';
    const r = await loadData(ctx);

    if (!r.configured) {
        if (r.reason === 'phone') {
            return buildError(title, '请在模块 Env 里填写 UK_PHONENUMBER（英国手机号）', '', ctx);
        }
        return buildError(title, '还没抓到登录参数：打开相关页面登录一次', '', ctx);
    }
    if (!r.ds) {
        const hint = r.stage === 'session'
            ? '登录已过期：打开关联页面停留几秒刷新登录'
            : '查询失败：已登录则等待刷新，稍后再试';
        return buildError(title, hint, r.debug ? `错误: ${r.error || ''}` : '', ctx);
    }
    const ds = r.ds;
    const family = ctx.widgetFamily || 'systemSmall';
    const layout = String((ctx.env || {}).UK_LAYOUT || 'dash').trim().toLowerCase();
    if (family === 'systemLarge' || family === 'systemExtraLarge') return buildLarge(title, ds, r.fromCache, ctx);
    if (family === 'systemMedium') return buildMedium(title, ds, r.fromCache, ctx);
    if (family.startsWith('accessory')) return buildLockScreen(title, ds, family, ctx);
    return buildSmall(title, ds, r.fromCache, ctx);
}

function buildSmall(title, ds, fromCache, ctx) {
    const ins = insights(ctx, ds);
    return {
        type: 'widget', padding: 12, gap: 5, ...rootBg(ctx), refreshAfter: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        children: [
            { type: 'stack', direction: 'row', alignItems: 'center', gap: 4, children: [
                    { type: 'image', src: 'sf-symbol:antenna.radiowaves.left.and.right', width: 11, height: 11, color: C_FLOW },
                    t(title, 'caption1', 'semibold'),
                    { type: 'spacer' },
                    t(`£${ds.fee.number}`, 11, 'bold', ins.lowFee ? WARN : C_FEE, { minScale: 1 }),
                ]},
            { type: 'stack', direction: 'row', alignItems: 'center', gap: 4, flex: 1, children: [
                    { type: 'stack', direction: 'column', alignItems: 'start', gap: 0, children: [
                            t('剩余流量', 9, 'medium', SUB, { minScale: 1 }),
                            { type: 'stack', direction: 'row', alignItems: 'end', gap: 2, children: [t(ds.flow.number, 22, 'bold', TXT), t(ds.flow.unit || '', 9, 'semibold', SUB, { minScale: 1 })] },
                        ]},
                    { type: 'spacer' },
                    { type: 'stack', direction: 'column', alignItems: 'center', gap: -3, children: [
                            { type: 'image', src: gaugeSvg(ds.flow.percent, C_FLOW, 64), width: 42, height: 25 },
                            t(pctText(ds.flow) || '0%', 9, 'bold', C_FLOW, { minScale: 1 }),
                        ]},
                ]},
            { type: 'stack', direction: 'row', alignItems: 'end', gap: 5, children: [
                    { type: 'image', src: gaugeSvg(ds.voice.percent, C_VOICE, 64), width: 42, height: 25 },
                    t(`语音 ${ds.voice.number}${ds.voice.unit || ''}`, 9, 'semibold', TXT, { minScale: 1 }),
                ]},
            t(`套餐 ${ds.bundle.name} · 有效期至 ${ds.bundle.validity || '--'}`, 9, 'medium', SUB, { minScale: 0.75 }),
            t(`日均可用 ${ins.dailyMB} · ${ins.forecast.text}`, 9, 'semibold', ins.forecast.color, { minScale: 0.7 }),
        ],
    };
}

function buildMedium(title, ds, fromCache, ctx) {
    const ins = insights(ctx, ds);
    return {
        type: 'widget', padding: [10, 11], gap: 6, ...rootBg(ctx), refreshAfter: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        children: [
            header(title, ds, fromCache),
            { type: 'stack', direction: 'row', alignItems: 'center', gap: 6, flex: 1, children: [
                    feeBig(ds, ins, 21, { width: 84, height: 82, alignItems: 'center' }),
                    gaugeCard('wifi', C_FLOW, ds.flow, '剩余流量', { height: 82 }),
                    gaugeCard('phone.fill', C_VOICE, ds.voice, '剩余语音', { height: 82 }),
                    gaugeCard('globe.asia.australia.fill', C_FLOW, ds.dataEu, '欧洲流量', { height: 82 }),
                ]},
            t(`套餐 ${ds.bundle.name} · 有效期至 ${ds.bundle.validity || '--'}`, 9, 'medium', SUB, { minScale: 1 }),
            t(`日均可用 ${ins.dailyMB} · ${ins.forecast.text}`, 9, 'semibold', ins.forecast.color, { minScale: 0.7 }),
        ],
    };
}

function buildLarge(title, ds, fromCache, ctx) {
    const ins = insights(ctx, ds);
    const phone = getPhone(ctx);
    return {
        type: 'widget', padding: 14, gap: 9, ...rootBg(ctx), refreshAfter: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        children: [
            header(title, ds, fromCache),
            { type: 'stack', direction: 'row', alignItems: 'center', gap: 8, children: [
                    feeBig(ds, ins, 30, { flex: 1, height: 74, padding: [9, 12] }),
                    glass([t('当前号码', 9, 'medium', SUB, { minScale: 1 }), t(phone || '--', 13, 'semibold', TXT, { family: 'Menlo', minScale: 0.7 })], { flex: 1, height: 74, gap: 2, padding: [9, 12], borderRadius: 16 }),
                ]},
            { type: 'stack', direction: 'row', alignItems: 'center', gap: 8, children: [
                    gaugeCard('wifi', C_FLOW, ds.flow, '剩余流量', { gw: 62, numSize: 18 }),
                    gaugeCard('globe.asia.australia.fill', C_FLOW, ds.dataEu, '欧洲流量', { gw: 62, numSize: 18 }),
                    gaugeCard('phone.fill', C_VOICE, ds.voice, '剩余语音', { gw: 62, numSize: 18 }),
                ]},
            t(`套餐 ${ds.bundle.name} · 有效期至 ${ds.bundle.validity || '--'} · £${ds.fee.number}`, 9, 'medium', SUB, { minScale: 1 }),
            t(`日均可用 ${ins.dailyMB} · ${ins.forecast.text}`, 9, 'semibold', ins.forecast.color, { minScale: 0.7 }),
        ],
    };
}

function buildLockScreen(title, ds, family, ctx) {
    const ins = insights(ctx, ds);
    if (family === 'accessoryInline') {
        return { type: 'widget', children: [{ type: 'text', text: `£${ds.fee.number} · ${ds.flow.number}${ds.flow.unit} · ${ds.voice.number}分`, maxLines: 1, minScale: 0.6 }] };
    }
    if (family === 'accessoryCircular') {
        const hasPct = ds.flow && ds.flow.percent > 0;
        return { type: 'widget', padding: 8, backgroundImage: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'><circle cx='30' cy='30' r='27' fill='none' stroke='white' stroke-width='6' stroke-opacity='0.22'/><circle cx='30' cy='30' r='27' fill='none' stroke='white' stroke-width='6' stroke-dasharray='${hasPct ? (2 * 3.14 * 27 * hasPct).toFixed(1) : '0'}' stroke-linecap='round'/></svg>`).replace(/'/g, '%27')}`,
            children: [
                { type: 'spacer' },
                { type: 'stack', direction: 'column', alignItems: 'center', gap: 0, children: [
                        { type: 'text', text: String(ds.flow.number), font: { size: 14, weight: 'bold' }, textAlign: 'center', maxLines: 1, minScale: 0.5 },
                        { type: 'text', text: ds.flow.unit, font: { size: 9 }, textAlign: 'center', opacity: 0.7 },
                    ]},
                { type: 'spacer' },
            ],
        };
    }
    return { type: 'widget', padding: [2, 4], gap: 2, children: [
            { type: 'text', text: `£${ds.fee.number}${ins.lowFee ? ' · 话币不足' : ''}`, font: { size: 'footnote', weight: 'bold' }, maxLines: 1, minScale: 0.6 },
            { type: 'text', text: `流量 ${ds.flow.number} ${ds.flow.unit} · 语音 ${ds.voice.number}分`, font: { size: 'caption2', weight: 'semibold' }, maxLines: 1, minScale: 0.6 },
            { type: 'text', text: ins.todayMB != null ? `今日 ${ins.todayMB} · 日均 ${ins.dailyMB}` : `剩 ${ins.daysLeft} 天`, font: { size: 'caption2' }, opacity: 0.7, maxLines: 1, minScale: 0.6 },
        ]};
}

function buildError(title, message, extra, ctx) {
    const children = [t(title, 'footnote', 'semibold'), { type: 'spacer' }, { type: 'image', src: 'sf-symbol:exclamationmark.triangle.fill', width: 22, height: 22, color: C_FEE }, t(message, 'caption1', 'medium', TXT, { maxLines: 4, minScale: 0.7 })];
    if (extra) children.push(t(extra, 'caption2', 'regular', SUB, { maxLines: 3 }));
    children.push({ type: 'spacer' });
    return { type: 'widget', padding: 14, gap: 6, ...rootBg(ctx), children };
}

/* ==================== 用量洞察 ==================== */

function insights(ctx, ds) {
    const now = new Date();
    const dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysLeft = dim - now.getDate() + 1;
    const _g = ds.flow;
    const flowMB = _g ? (Number(_g.number) * (_g.unit === 'GB' ? 1024 : 1)) : 0;
    const todayMB = Math.max(0, flowMB / daysLeft);
    const forecast = `{${daysLeft}天}`;
    return {
        daysLeft, monthPct: (now.getDate() - 1 + now.getHours() / 24) / dim, todayMB, dailyMB: flowMB !== 0 ? `${(flowMB / daysLeft).toFixed(2)}MB` : '--',
        lowFee: (() => { const n = parseFloat(ds.fee.number); return Number.isFinite(n) && n < 10; })(), forecast: { text: forecast, color: '#30D158' },
    };
}

/* ==================== 数据加载 ==================== */

async function loadData(ctx) {
    const debug = String((ctx.env && ctx.env.UK_DEBUG) || '').toLowerCase() === 'true';
    const hasParams = !!(ctx.storage.get(STORE.paramsEnc));
    const hasCookie = !!(ctx.storage.get(STORE.cookie));
    if (!hasParams) return { configured: false, reason: 'capture', debug };
    if (!hasCookie) return { configured: false, reason: 'cookie', debug };

    let ds = null;
    try { ds = ctx.storage.getJSON(STORE.datasource); } catch (e) { ds = null; }

    try {
        const { bundle, bundleRaw, bundleInfo } = await queryData(ctx);
        const b = bundleRaw.list;
        const extra = bundleInfo.raw;

        // 主流量：优先取 localData（GB），其次 dataTotal（MB）→ 统一转 MB
        const totalFlowMB = (extra.localData > 0 ? extra.localData * 1024 : (b.dataTotalTotal || b.eurDataTotal || num(b.dataTotal))) + num(b.eurData);
        const euFlowMB = num(b.eurData);
        const voiceRemain = num(b.ukVoice || extra.localVoice);
        const totalFlow = Number.isFinite(totalFlowMB) ? totalFlowMB : 0;
        const euFlow = Number.isFinite(euFlowMB) ? euFlowMB : 0;
        const voice = Number.isFinite(voiceRemain) ? voiceRemain : 0;

        const flowPercent = totalFlow > 0 && (num(extra.localData) * 1024) > 0 ? Math.min(1, totalFlow / (num(extra.localData) * 1024)) : 0;

        ds = {
            fee: { title: '剩余话费', number: String(balance), unit: '£', percent: 1 },
            flow: { title: '剩余流量', number: Number.isFinite(totalFlow) ? totalFlow.toFixed(2) : '--', unit: 'MB', percent: flowPercent },
            dataEu: { title: '欧洲流量', number: Number.isFinite(euFlow) ? euFlow.toFixed(2) : '--', unit: 'GB', percent: euFlow > 0 ? 1 : 0 },
            voice: { title: '剩余语音', number: Number.isFinite(voice) ? voice.toFixed(0) : '--', unit: '分钟', percent: 1 },
            bundle: { code: bundle.bundleCode, name: bundle.bundleName, validity: bundle.validity, autoTime: bundle.autoTime },
            updatedAt: Date.now(),
            stale: false,
        };
        ctx.storage.setJSON(STORE.datasource, ds);
        return { configured: true, ds, fromCache: false, debug };
    } catch (e) {
        // 登录过期，返回旧数据
        if (!ds) return { configured: true, ds: null, fromCache: false, debug, error: String(e.message || e), stage: 'session' };
        ds.stale = '登录过期';
        return { configured: true, ds, fromCache: true, debug, error: String(e.message || e), stage: 'session' };
    }
}

/* ==================== 入口 ==================== */

export default async function (ctx) {
    if (ctx.request && ctx.request.url) {
        if ((ctx.env || {}).UK_CAPTURE === 'false') return;
        if (ctx.response && (ctx.response.status || ctx.response.headers)) {
            return handleRespCapture(ctx);
        }
        return handleCapture(ctx);
    }
    return handleWidget(ctx);
}