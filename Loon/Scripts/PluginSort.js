// 插件排序 - 作者: General℡
// 通过本机 Loon MCP 按「拦截器置顶 → 去广告 → 功能型」重排插件
// Key 首次填写后转存到脚本持久化存储（混淆保存）并自动清空插件参数，配置文件中不留明文

const SELF = 'PluginSort.plugin';
const SELF_URL = 'https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/PluginSort.plugin';
const STORE_KEY = 'pluginSortMcpKey';
const ENDPOINT = 'http://127.0.0.1:9270/mcp';

const args = (typeof $argument === 'object' && $argument) ? $argument : {};
const mode = args.mode || 'preview';
const pinned = String(args.pinned || 'BlockAdvertisers.lpx,Block_HTTPDNS.lpx')
  .split(',').map(s => s.trim()).filter(Boolean);

function log(m) { console.log('[插件排序] ' + m); }
function notify(title, sub, body) { $notification.post(title, sub || '', body || ''); }

// ---------- Key 混淆存储（避免明文；本地脚本需可逆，仅防配置文件/截图泄露） ----------
function encodeKey(k) {
  const salt = 'GeneralSort2026';
  let out = '';
  for (let i = 0; i < k.length; i++) out += String.fromCharCode(k.charCodeAt(i) ^ salt.charCodeAt(i % salt.length));
  return btoa(unescape(encodeURIComponent(out.split('').reverse().join(''))));
}
function decodeKey(s) {
  const salt = 'GeneralSort2026';
  const raw = decodeURIComponent(escape(atob(s))).split('').reverse().join('');
  let out = '';
  for (let i = 0; i < raw.length; i++) out += String.fromCharCode(raw.charCodeAt(i) ^ salt.charCodeAt(i % salt.length));
  return out;
}

// ---------- MCP 客户端 ----------
let sessionId = null;
let rpcId = 0;
let mcpKey = '';

function httpPost(body) {
  return new Promise((resolve, reject) => {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/event-stream',
      'Authorization': 'Bearer ' + mcpKey
    };
    if (sessionId) headers['Mcp-Session-Id'] = sessionId;
    $httpClient.post({ url: ENDPOINT, headers, body: JSON.stringify(body), timeout: 30 }, (err, resp, data) => {
      if (err) return reject(new Error(String(err)));
      const h = (resp && resp.headers) || {};
      const sid = h['Mcp-Session-Id'] || h['mcp-session-id'];
      if (sid) sessionId = sid;
      resolve({ status: resp && resp.status, data: data || '' });
    });
  });
}

function parseRpc(text) {
  // 兼容普通 JSON 与 SSE 两种返回
  const lines = String(text).split('\n').filter(l => l.startsWith('data:'));
  const payload = lines.length ? lines[lines.length - 1].slice(5).trim() : String(text).trim();
  if (!payload) return null;
  return JSON.parse(payload);
}

async function rpc(method, params, isNotification) {
  const body = { jsonrpc: '2.0', method, params: params || {} };
  if (!isNotification) body.id = ++rpcId;
  const { status, data } = await httpPost(body);
  if (isNotification) return null;
  const msg = parseRpc(data);
  if (!msg) throw new Error(method + ' 无返回 (HTTP ' + status + ')');
  if (msg.error) throw new Error(method + ': ' + (msg.error.message || JSON.stringify(msg.error)));
  return msg.result;
}

async function callTool(name, toolArgs) {
  const result = await rpc('tools/call', { name, arguments: toolArgs || {} });
  const text = result && result.content && result.content[0] && result.content[0].text;
  if (result && result.isError) throw new Error(name + ': ' + (text || '调用失败'));
  try { return JSON.parse(text); } catch (e) { return text; }
}

async function initMcp() {
  await rpc('initialize', {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: { name: 'PluginSort', version: '1.0.0' }
  });
  await rpc('notifications/initialized', {}, true);
}

// ---------- 配置解析 ----------
async function getProfile() {
  let d = await callTool('loon_profile_get', {});
  let content = d.content;
  const revision = d.revision;
  while (d.truncated) {
    d = await callTool('loon_profile_get', { offset: d.nextOffset, revision });
    content += d.content;
  }
  return { content, revision };
}

function splitFields(line) {
  const fields = [];
  let cur = '', depth = 0, quote = null;
  for (const ch of line) {
    if (quote) { cur += ch; if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === '[' || ch === '{') depth++;
    if (ch === ']' || ch === '}') depth--;
    if (ch === ',' && depth === 0) { fields.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) fields.push(cur.trim());
  return fields;
}

function parsePlugins(content) {
  const m = content.match(/\[Plugin\]([\s\S]*?)(?=\n\[|$)/);
  if (!m) return [];
  return m[1].split('\n')
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('#'))
    .map(line => {
      const fields = splitFields(line);
      const p = { url: fields[0], enabled: true, policy: null, tag: null, argument: null };
      p.name = p.url.split('/').pop().split('?')[0];
      for (const f of fields.slice(1)) {
        const eq = f.indexOf('=');
        if (eq < 0) continue;
        const k = f.slice(0, eq).trim(), v = f.slice(eq + 1).trim();
        if (k === 'enabled') p.enabled = v !== 'false';
        else if (k === 'policy') p.policy = v;
        else if (k === 'tag') p.tag = v;
        else if (k === 'argument') { try { p.argument = JSON.parse(v); } catch (e) { p.argument = null; } }
      }
      return p;
    });
}

function category(p) {
  if (pinned.includes(p.name)) return 0;
  if (/remove_ads|blockads|去广告|拦截/i.test(p.name + ' ' + (p.tag || ''))) return 1;
  return 2;
}

function sortPlugins(list) {
  return list
    .map((p, i) => ({ p, i, c: category(p) }))
    .sort((a, b) => {
      if (a.c !== b.c) return a.c - b.c;
      if (a.c === 0) return pinned.indexOf(a.p.name) - pinned.indexOf(b.p.name);
      return a.p.name.localeCompare(b.p.name, 'zh-Hans-CN', { numeric: true, sensitivity: 'base' }); // 组内按名称排序
    })
    .map(x => x.p);
}

// ---------- 主流程 ----------
(async () => {
  try {
    const argKey = String(args.mcpKey || '').trim();
    if (argKey) {
      mcpKey = argKey;
      $persistentStore.write(encodeKey(argKey), STORE_KEY);
      log('Key 已转存到持久化存储（混淆），稍后清空插件参数中的明文');
    } else {
      const stored = $persistentStore.read(STORE_KEY);
      if (!stored) {
        notify('插件排序', '还没填 MCP Key', '在插件设置里填一次 Key，首次运行后会自动转存并清空参数');
        return $done();
      }
      mcpKey = decodeKey(stored);
    }

    await initMcp();

    if (argKey) {
      try {
        await callTool('loon_plugin_set_argument', { url: SELF_URL, argument: 'mcpKey', value: '' });
        log('插件参数中的 Key 明文已清空');
      } catch (e) { log('清空参数失败（请手动删除插件设置里的 Key）: ' + e.message); }
    }

    const { content } = await getProfile();
    const all = parsePlugins(content);
    const others = all.filter(p => p.name !== SELF);
    const sorted = sortPlugins(others);
    const groupNames = ['拦截器', '去广告', '功能型'];
    const preview = sorted.map(p => '[' + groupNames[category(p)] + '] ' + p.name).join('\n');
    log('当前 ' + all.length + ' 个插件，排序后顺序:\n' + preview);

    if (mode !== 'apply') {
      notify('插件排序（预览）', '共 ' + others.length + ' 个插件待排', preview.split('\n').slice(0, 8).join('\n') + '\n…确认无误后把插件设置改为「执行排序」再点一次');
      return $done();
    }

    // 删除全部（除自己），再逆序添加（新添加的排最前）
    for (const p of others) {
      await callTool('loon_plugin_delete', { url: p.url });
    }
    log('已删除 ' + others.length + ' 个，开始逆序添加');
    const failed = [];
    for (const p of [...sorted].reverse()) {
      try {
        const addArgs = { url: p.url };
        if (p.policy) addArgs.policy = p.policy;
        if (p.tag) addArgs.tag = p.tag;
        await callTool('loon_plugin_add', addArgs);
        if (!p.enabled) await callTool('loon_plugin_set_enabled', { url: p.url, enabled: false });
        if (Array.isArray(p.argument)) {
          for (const item of p.argument) {
            for (const k of Object.keys(item)) {
              await callTool('loon_plugin_set_argument', { url: p.url, argument: k, value: item[k] });
            }
          }
        }
      } catch (e) {
        failed.push(p.name + ': ' + e.message);
        log('添加失败 ' + p.name + ': ' + e.message);
      }
    }

    const after = parsePlugins((await getProfile()).content);
    const okOrder = after.filter(p => p.name !== SELF).map(p => p.name).join('|') ===
                    sorted.filter(p => !failed.some(f => f.startsWith(p.name))).map(p => p.name).join('|');
    notify('插件排序完成',
      '共 ' + after.length + ' 个插件' + (failed.length ? '，' + failed.length + ' 个失败' : ''),
      (okOrder ? '顺序已验证 ✓ 拦截器置顶 → 去广告 → 功能型' : '顺序与预期不完全一致，请检查日志') +
      (failed.length ? '\n失败: ' + failed.join('\n') : ''));
  } catch (e) {
    log('失败: ' + e.message);
    notify('插件排序失败', '', e.message + '\n若已删除部分插件，重新点一次排序即可恢复');
  }
  $done();
})();
