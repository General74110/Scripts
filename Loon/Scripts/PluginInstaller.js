// 插件安装器 - 作者: General℡
// 在插件源（kelee 插件中心 / GitHub 仓库）中按名称搜索 Loon 插件并安装
// 用法: 模式=search 搜索看编号 → 模式=install 并填选择编号安装
// Key 首次填写后混淆转存持久化存储并清空参数明文

const SELF_URL = 'https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Plugins/PluginInstaller.plugin';
const STORE_KEY = 'pluginInstallerMcpKey';
const ENDPOINT = 'http://127.0.0.1:9270/mcp';
const args = (typeof $argument === 'object' && $argument) ? $argument : {};
const keyword = String(args.keyword || '').trim();
const mode = args.mode || 'search';
const choice = parseInt(args.choice || '1', 10) || 1;
const sources = String(args.sources || 'https://hub.kelee.one/')
  .split(/[,，\n]/).map(s => s.trim()).filter(Boolean);

function log(m) { console.log('[插件安装器] ' + m); }
function notify(t, s, b) { $notification.post(t, s || '', b || ''); }

function encodeKey(k) {
  const salt = 'GeneralInstall2026'; let out = '';
  for (let i = 0; i < k.length; i++) out += String.fromCharCode(k.charCodeAt(i) ^ salt.charCodeAt(i % salt.length));
  return btoa(unescape(encodeURIComponent(out.split('').reverse().join(''))));
}
function decodeKey(s) {
  const salt = 'GeneralInstall2026';
  const raw = decodeURIComponent(escape(atob(s))).split('').reverse().join('');
  let out = '';
  for (let i = 0; i < raw.length; i++) out += String.fromCharCode(raw.charCodeAt(i) ^ salt.charCodeAt(i % salt.length));
  return out;
}

function httpGet(url) {
  return new Promise((resolve, reject) => {
    $httpClient.get({ url, headers: { 'User-Agent': 'Loon PluginInstaller' }, timeout: 30 }, (err, resp, data) => {
      if (err) return reject(new Error(String(err)));
      if (resp && resp.status >= 400) return reject(new Error(url + ' HTTP ' + resp.status));
      resolve(data || '');
    });
  });
}

// ---------- 插件源搜索 ----------
async function searchKelee(base, kw) {
  const data = JSON.parse(await httpGet(base.replace(/\/?$/, '/') + 'list.json'));
  return (data.lists || [])
    .filter(it => (it.name || '').toLowerCase().includes(kw) || (it.desc || '').toLowerCase().includes(kw))
    .map(it => ({
      name: it.name,
      desc: (it.desc || '').split('\n')[0],
      url: (it.url || '').replace(/^loon:\/\/import\?plugin=/, ''),
      source: 'kelee 插件中心'
    }))
    .filter(it => it.url.startsWith('http'));
}

async function searchGithub(src, kw) {
  let repo = src.replace(/^https?:\/\/github\.com\//, '').replace(/\/$/, '');
  const tree = JSON.parse(await httpGet('https://api.github.com/repos/' + repo + '/git/trees/HEAD?recursive=1'));
  return (tree.tree || [])
    .filter(f => f.type === 'blob' && /\.(lpx|plugin)$/i.test(f.path))
    .filter(f => f.path.toLowerCase().includes(kw))
    .map(f => ({
      name: f.path.split('/').pop(),
      desc: f.path,
      url: 'https://raw.githubusercontent.com/' + repo + '/HEAD/' + f.path.split('/').map(encodeURIComponent).join('/'),
      source: 'GitHub ' + repo
    }));
}

async function searchAll() {
  const kw = keyword.toLowerCase();
  const results = [];
  for (const src of sources) {
    try {
      const found = /github\.com|^[\w.-]+\/[\w.-]+$/.test(src)
        ? await searchGithub(src, kw)
        : await searchKelee(src, kw);
      results.push(...found);
      log(src + ' 找到 ' + found.length + ' 个');
    } catch (e) { log(src + ' 搜索失败: ' + e.message); }
  }
  return results;
}

// ---------- MCP ----------
let sessionId = null, rpcId = 0, mcpKey = '';
function httpPost(body) {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream', 'Authorization': 'Bearer ' + mcpKey };
    if (sessionId) headers['Mcp-Session-Id'] = sessionId;
    $httpClient.post({ url: ENDPOINT, headers, body: JSON.stringify(body), timeout: 30 }, (err, resp, data) => {
      if (err) return reject(new Error(String(err)));
      const h = (resp && resp.headers) || {};
      const sid = h['Mcp-Session-Id'] || h['mcp-session-id'];
      if (sid) sessionId = sid;
      resolve(data || '');
    });
  });
}
async function rpc(method, params, isNotification) {
  const body = { jsonrpc: '2.0', method, params: params || {} };
  if (!isNotification) body.id = ++rpcId;
  const text = await httpPost(body);
  if (isNotification) return null;
  const lines = String(text).split('\n').filter(l => l.startsWith('data:'));
  const payload = lines.length ? lines[lines.length - 1].slice(5).trim() : String(text).trim();
  const msg = JSON.parse(payload);
  if (msg.error) throw new Error(method + ': ' + (msg.error.message || ''));
  return msg.result;
}
async function callTool(name, toolArgs) {
  const result = await rpc('tools/call', { name, arguments: toolArgs || {} });
  const text = result && result.content && result.content[0] && result.content[0].text;
  if (result && result.isError) throw new Error(name + ': ' + (text || '调用失败'));
  try { return JSON.parse(text); } catch (e) { return text; }
}
async function initMcp() {
  await rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'PluginInstaller', version: '1.0.0' } });
  await rpc('notifications/initialized', {}, true);
}

(async () => {
  try {
    if (!keyword) {
      notify('插件安装器', '先填要搜索的插件名称', '在插件设置里填名称关键词，再点面板按钮');
      return $done();
    }
    const results = await searchAll();
    if (!results.length) {
      notify('插件安装器', '没找到「' + keyword + '」', '换个关键词，或检查插件源地址');
      return $done();
    }
    const list = results.map((r, i) => (i + 1) + '. ' + r.name + '（' + r.source + '）').join('\n');
    log('搜索「' + keyword + '」共 ' + results.length + ' 个:\n' + results.map((r, i) => (i + 1) + '. ' + r.name + ' ' + r.url).join('\n'));

    if (mode !== 'install') {
      notify('找到 ' + results.length + ' 个插件', '记下编号，模式改 install 并填选择编号再点一次', list);
      return $done({ title: '插件安装器 · 找到 ' + results.length + ' 个', content: list + '\n\n记下编号，模式改 install 并填选择编号再点一次' });
    }

    const target = results[choice - 1];
    if (!target) {
      notify('插件安装器', '选择编号超出范围', '共 ' + results.length + ' 个结果:\n' + list);
      return $done();
    }

    const argKey = String(args.mcpKey || '').trim();
    if (argKey) { mcpKey = argKey; $persistentStore.write(encodeKey(argKey), STORE_KEY); }
    else {
      const stored = $persistentStore.read(STORE_KEY);
      if (!stored) {
        notify('插件安装器', '还没填 MCP Key', '在插件设置里填一次，首次安装后自动转存并清空明文');
        return $done();
      }
      mcpKey = decodeKey(stored);
    }
    await initMcp();
    if (argKey) {
      try { await callTool('loon_plugin_set_argument', { url: SELF_URL, argument: 'mcpKey', value: '' }); }
      catch (e) { log('清空 Key 参数失败，请手动删除: ' + e.message); }
    }
    await callTool('loon_plugin_add', { url: target.url });
    notify('插件安装成功', target.name, '来源: ' + target.source + '\n已加入插件列表最前面，如需调整顺序在 Loon 里拖动');
  } catch (e) {
    log('失败: ' + e.message);
    notify('插件安装器失败', '', e.message);
  }
  $done();
})();
