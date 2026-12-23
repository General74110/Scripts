/*
APP：QQ阅读 v8.5.10
作者：General℡

脚本功能：签到 + 阅读/听书/漫画奖励 + 宝箱视频 + 看3次广告 + 广告抽奖 +
          浏览任务选好礼 + 等级广告/福利 + 抽奖(按状态) + 书架福利 + 自定义任务

2026-12-22 修复与新增（依据当日抓包与任务中心前端代码）：
  - 修复 Node/青龙下成功也退出码 1（Env.done 写死 process.exit(1)）
  - 修复签到连续天数读错字段（continueSignDay → signCount）
  - 宝箱视频改为每礼物单独 scan → 等待观看时长 → getGift，
    遇到「视频未看完」立即停止，不再连刷 11 次失败
  - 听书改为先查 taskInitListenTime，达标才领（含第二个听书任务）
  - 新增：看3次广告得赠币(scanThreeVideo)、广告抽奖(lotteryGetGift)、
    浏览任务选好礼(giftList/getGift)、漫画视频、连续看视频、
    连续签到奖励查询、自定义任务可领时自动领(pickCustomTask)
  - 抽奖改为查 drawTaskListV2，有 drawChance 才抽，不再按固定日期猜
  - 等级页（我的-等级）：按状态领全部 type=1 权益（旧版只领 1/4/13）、
    高阶夺宝自动刮、小视频积分广告(pos60)、积分任务清单汇报
  - dotenv / sendNotify 改为可选依赖，青龙没装包也不会崩
  - 通知汇总重写，修复「阅读…| 读过 读过41本本」等重复字样

青龙环境变量：
  QQYD_COOKIE={"ywkey":"...","ywguid":"...","ywtoken":"...","csigs":"..."}
  QQYD_VIDEO_WAIT=25        每个视频任务模拟观看秒数（默认25，0=不等待）
  QQYD_VIDEO_TASKS=1        是否做视频类任务（默认1，0=跳过全部视频任务）
  QQYD_MAX_VIDEO_GIFTS=12   宝箱最多领几个（默认12）
  QQYD_TASKCENTER_GIFT=赠币 浏览任务选礼物关键词（默认赠币）
  QQYD_LEVEL_REWARD=1       等级页权益/夺宝是否自动领（默认1，0=跳过）

Loon: 点击【我的】获取 Cookies，获取完后关掉重写，避免不必要的 MITM
注意⚠️：视频奖励服务端校验激励视频观看状态，脚本按 App 流程
       scan → 等待 → 领取；若服务端要求广告 SDK 回调，仍可能领不到，
       日志会明确提示并停止，不会假报成功。
使用声明：⚠️⚠️⚠️此脚本仅供学习与交流，转载请注明出处 请勿贩卖！⚠️⚠️⚠️

[Script]
http-request ^https:\/\/iostgw\.reader\.qq\.com\/v7_6_6\/userinfo\?
 script-path=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Scripts/QQreader.js, timeout=10,
  enabled=true,
  tag=QQ阅读获取Cookies, images-url=https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/QQ.png

[Task]
cron "30 6 * * *" script-path=https://raw.githubusercontent.com/General74110/Scripts/master/Loon/Scripts/QQreader.js, timeout=3600, tag=QQ阅读, images-url=https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/QQ.png

[MITM]
hostname = *.reader.qq.com
*/
const $ = new Env('QQ阅读');
const zh_name = 'QQ阅读';
const logs = 0; // 设置0关闭日志, 1开启日志
const isNode = typeof process !== 'undefined' && !!process.env;

let notify = '';
if ($.isNode()) {
  try { notify = require('./sendNotify'); } catch (e) { /* 青龙无 sendNotify 时仅打日志 */ }
  try { require('dotenv').config(); } catch (e) { /* dotenv 可选 */ }
}

function envInt(name, def) {
  const v = isNode ? parseInt(process.env[name], 10) : NaN;
  return Number.isFinite(v) ? v : def;
}
const VIDEO_WAIT_MS = Math.max(0, envInt('QQYD_VIDEO_WAIT', 25)) * 1000;
const VIDEO_TASKS = envInt('QQYD_VIDEO_TASKS', 1) !== 0;
const MAX_VIDEO_GIFTS = Math.max(0, envInt('QQYD_MAX_VIDEO_GIFTS', 12));
const TASKCENTER_GIFT_KEYWORD = (isNode && process.env.QQYD_TASKCENTER_GIFT) || '赠币';
const LEVEL_REWARD = envInt('QQYD_LEVEL_REWARD', 1) !== 0;

const ACT = 'https://eventv3.reader.qq.com/activity/';
const H5 = 'https://ih5.reader.qq.com/api/';
const COMMON = 'https://commontgw.reader.qq.com/';

const results = [];
function logResult(icon, name, msg) {
  const line = `${icon} ${name}${msg ? '：' + msg : ''}`;
  console.log(line);
  results.push(line);
}

let globalCookie = '';
let cookieData = {};
let ckStr = isNode ? (process.env.QQYD_COOKIE || '') : ($.getdata('QQYD_COOKIE') || '');
if (ckStr) {
  try { cookieData = JSON.parse(ckStr); }
  catch (e) { console.log('❌ 解析 QQYD_COOKIE 出错:', e); }
}

!(async () => {
  if (typeof $request !== 'undefined') {
    GetCookies();
    return;
  }
  console.log(`\n=============================================== 脚本执行 - 北京时间(UTC+8)：${new Date(Date.now() + new Date().getTimezoneOffset() * 60000 + 8 * 3600000).toLocaleString()} ===============================================\n`);

  if (!cookieData.ywguid || !cookieData.ywkey || !cookieData.ywtoken) {
    console.log('❌ 未配置 QQYD_COOKIE（需 ywguid/ywkey/ywtoken，csigs 可选）');
    if ($.isNode() && notify) await notify.sendNotify(zh_name, '⚠️ 未配置 QQYD_COOKIE');
    return;
  }
  globalCookie = buildCookie(cookieData.ywguid, cookieData.ywkey, cookieData.ywtoken, cookieData.csigs || '');
  console.log('开始【QQ阅读任务】');

  // 1. 鉴权
  const nick = await httpGet(COMMON + 'account/h5/level/mine');
  if (!nick || (nick.code !== 0 && nick.code !== '0')) {
    const msg = (nick && nick.msg) || '请求失败';
    console.log(`❌ 登录鉴权失败：${msg}，请更新 Cookie`);
    if ($.isNode() && notify) await notify.sendNotify(zh_name, `⚠️ Cookie 已失效，请更新（${msg}）`);
    else if ($.isLoon() || $.isQuanX() || $.isSurge()) $.msg(zh_name, '', '⚠️ Cookie 已失效，请更新');
    return;
  }
  $.nickName = nick.data && nick.data.nickName;
  if ($.nickName) console.log(`👤 账户：${$.nickName}`);

  // 2. 签到
  await CheckinSign();
  // 3. 阅读 / 每周阅读 / 听书 / 漫画
  await ReadTime();
  await WeekReadTime();
  await ListenTime();
  await ComicVideo();
  await CtnVideo();
  // 4. 福利中心 init（宝箱/三连视频/广告抽奖/浏览任务状态都在这里）
  const init = await WelfareInit();
  // 5. 视频类任务
  if (VIDEO_TASKS) {
    await BoxVideo(init);
    await ThreeVideo(init);
    await VideoLottery(init);
    await TaskCenterAd(init);
  } else {
    logResult('⏭️', '视频任务', '已按 QQYD_VIDEO_TASKS=0 跳过');
  }
  // 6. 等级广告
  await QuerVideo(18);
  await QuerVideo(50);
  // 7. 抽奖（按 drawTaskListV2 状态）
  await DrawLottery();
  // 8. 等级页：权益领取 + 高阶夺宝 + 积分任务汇报（按状态领，不限日期）
  if (LEVEL_REWARD) await LevelPage();
  // 9. 书架福利 / 签到信息 / 自定义任务 / 连续签到奖励
  await BookShelfWelfare();
  await SignInInfo();
  await CustomTasks();
  await ContinuePrize();
  // 10. 个人信息 + 通知
  await PersonalInfo();
  await Msg();
})()
  .catch((e) => $.logErr(e))
  .finally(() => $.done());

// ===================== 工具函数 =====================

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function buildCookie(ywguid, ywkey, ywtoken, csigs) {
  const IFDA = udid();
  const qrsn = udid2();
  return `IFDA=${IFDA}; c_version=qqreader_8.5.10.0720_iphone; csigs=${csigs}; loginType=1; platform=ioswp; qrsn=${qrsn}; qrsn_new=${qrsn}; qrtm=${Math.floor(Date.now() / 1000)}; ttime=${Date.now()}; ywguid=${ywguid}; ywkey=${ywkey}; ywtoken=${ywtoken}`;
}

function udid() {
  const s = [];
  const hex = '0123456789ABCDEF';
  for (let i = 0; i < 36; i++) s[i] = hex.substr(Math.floor(Math.random() * 0x10), 1);
  s[14] = '4';
  s[19] = hex.substr((s[19] & 0x3) | 0x8, 1);
  s[8] = s[13] = s[18] = s[23] = '-';
  return s.join('');
}

function udid2() {
  const S4 = () => (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
  return S4() + S4() + '-' + S4() + '-' + S4() + '-' + S4() + '-' + S4() + S4() + S4();
}

const AD_HEADERS = {
  'User-Agent': 'QQReaderUI/52154 CFNetwork/3860.500.112 Darwin/25.4.0',
  'ua': 'iPhone 16 Pro Max-iOS26.4',
};

/** GET 并解析 JSON；失败返回 {code:-999,msg}，不抛错。 */
function httpGet(url, adHeaders) {
  return new Promise((resolve) => {
    const headers = Object.assign(
      { 'Accept': 'application/json, text/plain, */*', 'cookie': globalCookie },
      adHeaders ? AD_HEADERS : {}
    );
    $.get({ url, headers }, (err, resp, data) => {
      if (err) { resolve({ code: -999, msg: String(err) }); return; }
      if (logs === 1) console.log(`【${url}】${data}`);
      try { resolve(JSON.parse(data)); }
      catch (e) { resolve({ code: -998, msg: '响应解析失败' }); }
    });
  });
}

function ok(res) { return res && (res.code === 0 || res.code === '0'); }

/** 模拟看完一个激励视频：scan 上报开始 → 等待 → 由调用方 scan 上报结束/领取。 */
async function watchVideo(label) {
  if (VIDEO_WAIT_MS > 0) {
    console.log(`📺 ${label}：模拟观看 ${VIDEO_WAIT_MS / 1000} 秒…`);
    await sleep(VIDEO_WAIT_MS);
  }
}

// ===================== Cookie 获取 =====================

function GetCookies() {
  const obj = {
    ywkey: $request.headers['ywkey'] || '',
    ywguid: $request.headers['ywguid'] || '',
    ywtoken: $request.headers['ywtoken'] || '',
    csigs: $request.headers['csigs'] || '',
  };
  $.setdata(JSON.stringify(obj), 'QQYD_COOKIE');
  $.msg($.name, '', 'QQ阅读获取 Cookie 成功');
}

// ===================== 签到 =====================

async function CheckinSign() {
  const res = await httpGet(ACT + 'new_welfare/sign');
  if (ok(res)) {
    const d = res.data || {};
    // 抓包确认字段为 signCount（本周签到天数），旧脚本读 continueSignDay 恒为 0
    let msg = `签到成功，本周已签 ${d.signCount != null ? d.signCount : '?'} 天`;
    if (d.drawCount) msg += `，获得抽奖机会 +${d.drawCount}`;
    if (d.inflateCount) msg += `，膨胀 +${d.inflateCount}`;
    logResult('✅', '签到', msg);
  } else {
    logResult('📌', '签到', res.msg || `code=${res.code}`);
  }
}

// ===================== 阅读任务 =====================

const READ_TASK_NAMES = {
  70526237: '每日阅读10分钟',
  70526238: '每日阅读30分钟',
  70526239: '每周阅读600分钟',
};

async function ReadTime() {
  const res = await httpGet(ACT + 'new_welfare/taskInitV2');
  const list = (ok(res) && res.data && res.data.taskVoList) || [];
  if (!list.length) { logResult('📖', '阅读任务', '无任务数据'); return; }
  for (const task of list) {
    const name = task.title || READ_TASK_NAMES[task.id] || `阅读任务(${task.id})`;
    if (task.picked) { logResult('✅', name, '已领取'); continue; }
    if (Number(task.needReadTime) === 0) {
      const claim = await httpGet(`${ACT}new_welfare/receiveReadTime?type=${task.id}`);
      logResult(ok(claim) ? '✅' : '❌', name, ok(claim) ? `领取成功 +${task.count || ''}赠币` : (claim.msg || `code=${claim.code}`));
    } else {
      logResult('🕒', name, `还需阅读 ${task.needReadTime} 分钟`);
    }
  }
}

async function WeekReadTime() {
  const res = await httpGet('https://iostgw.reader.qq.com/v7_6_6/getWeekReadTime?loadColor=1');
  if (res && res.code === '0') {
    const min = Number(res.weekReadTime) || 0;
    logResult('📅', '本周已读', `${min} 分钟 (${(min / 60).toFixed(1)} 小时)`);
  }
}

// ===================== 听书任务 =====================

async function ListenTime() {
  const res = await httpGet(ACT + 'new_welfare/taskInitListenTime');
  const list = (ok(res) && res.data && res.data.taskVoList) || [];
  if (!list.length) { logResult('🎧', '听书任务', '无任务数据'); return; }
  for (const task of list) {
    const name = `听书${task.readTime || '?'}分钟`;
    if (task.picked) { logResult('✅', name, '已领取'); continue; }
    if (Number(task.needReadTime) === 0 && Number(task.count) > 0) {
      const claim = await httpGet(`${ACT}new_welfare/receiveListenTime?type=${task.id}`);
      logResult(ok(claim) ? '✅' : '❌', name, ok(claim) ? `领取成功 +${task.count}赠币` : (claim.msg || `code=${claim.code}`));
    } else if (Number(task.needReadTime) === 0) {
      logResult('🎧', name, '已达标（无赠币奖励）');
    } else {
      logResult('🕒', name, `还需听书 ${task.needReadTime} 分钟`);
    }
  }
}

// ===================== 漫画视频 / 连续看视频 =====================

async function ComicVideo() {
  const res = await httpGet(ACT + 'new_welfare/taskInitComicVideo');
  const list = (ok(res) && res.data && res.data.taskVoList) || [];
  if (!list.length) return; // 无漫画任务时不打扰
  for (const task of list) {
    const name = task.title || `漫画视频任务(${task.id})`;
    if (task.picked) { logResult('✅', name, '已领取'); continue; }
    if (Number(task.needReadTime) === 0) {
      const claim = await httpGet(`${ACT}new_welfare/receiveComicVideo?type=${task.id}`);
      logResult(ok(claim) ? '✅' : '❌', name, ok(claim) ? '领取成功' : (claim.msg || `code=${claim.code}`));
    } else {
      logResult('🕒', name, `还需 ${task.needReadTime} 分钟`);
    }
  }
}

async function CtnVideo() {
  const res = await httpGet(ACT + 'new_welfare/getCtnVideoTask');
  const d = (ok(res) && res.data) || {};
  if (!d.week) return; // 当日无连续看视频任务（抓包时为空）
  const today = d.week[d.curWeekNum - 1] || {};
  if (today.state === 1 && d.dayTask) {
    const claim = await httpGet(ACT + 'new_welfare/receiveCtnVideo');
    logResult(ok(claim) ? '✅' : '❌', '每日小视频', ok(claim) ? `领取成功 ${(claim.data && claim.data.name) || ''}` : (claim.msg || `code=${claim.code}`));
  } else {
    logResult('📺', '每日小视频', `本周已看 ${d.watchCnt || 0}/${d.curWeekNum || '?'} 天`);
  }
}

// ===================== 福利中心 init =====================

async function WelfareInit() {
  const res = await httpGet(ACT + 'new_welfare/init?notify=0');
  if (!ok(res) || !res.data) { logResult('🎁', '福利中心', res.msg || '查询失败'); return {}; }
  const d = res.data;
  if (d.titleNumber != null) {
    logResult('🎁', '今日赠币', `已获 ${d.receive || 0}，还可领 ${d.titleNumber}`);
  }
  return d;
}

// ===================== 宝箱视频（12 礼物） =====================

async function BoxVideo(init) {
  const vo = init.multiVideoRewardVo || {};
  const gifts = (vo.giftInfoList || []).filter((g) => !g.received);
  if (!gifts.length) { logResult('🎁', '宝箱视频', '无可领取礼物'); return; }
  console.log(`🎁 宝箱：${gifts.length} 个礼物待领（已完成 ${vo.finished || 0}/${(vo.giftInfoList || []).length}）`);

  let success = 0;
  const todo = gifts.slice(0, MAX_VIDEO_GIFTS);
  for (let i = 0; i < todo.length; i++) {
    const gift = todo[i];
    // App 流程：先 scan(mark=0,scene=1) 上报开始看，再播广告，回调后 getGift
    await httpGet(H5 + 'comAds/scan?mark=0&scene=1', true);
    await watchVideo(`宝箱 ${i + 1}/${todo.length} ${gift.giftName}`);
    const res = await httpGet(`${H5}comAds/getGift?giftId=${gift.giftId}&scene=1`, true);
    if (ok(res)) {
      success++;
      console.log(`✅ 宝箱 ${i + 1}/${todo.length}：${gift.giftName} 领取成功`);
    } else {
      console.log(`❌ 宝箱 ${i + 1}/${todo.length}：${gift.giftName} 领取失败 [${res.code}] ${res.msg || ''}`);
      if (res.code === -3 || res.code === -5) {
        logResult('🎁', '宝箱视频', `成功 ${success}/${todo.length}，服务端要求真实广告观看回调，停止继续尝试（剩余 ${todo.length - i - 1} 个需在 App 内看视频领取）`);
        return;
      }
    }
    await sleep(1000);
  }
  logResult('🎁', '宝箱视频', `成功 ${success}/${todo.length}`);
}

// ===================== 看3次广告得赠币 =====================

async function ThreeVideo(init) {
  const vo = init.threeVideoRewardVo;
  if (!vo) return;
  let finished = Number(vo.finished) || 0;
  const total = Number(vo.total) || 3;
  const round = vo.currentRound != null ? vo.currentRound : 1;
  if (finished >= total) { logResult('📺', '看3次广告', '本轮已完成'); return; }
  console.log(`📺 看3次广告：${vo.subTitle || ''}（${finished}/${total}）`);
  while (finished < total) {
    // App 流程：scanThreeVideo(mark=0) → 播广告 → scanThreeVideo(mark=1)
    const start = await httpGet(`${H5}comAds/scanThreeVideo?mark=0&currentRound=${round}`, true);
    if (!ok(start)) { logResult('📺', '看3次广告', `开始上报失败 [${start.code}] ${start.msg || ''}`); return; }
    await watchVideo(`看3次广告 ${finished + 1}/${total}`);
    const end = await httpGet(`${H5}comAds/scanThreeVideo?mark=1&currentRound=${round}`, true);
    const d = (end && end.data) || {};
    if (ok(end) && (d.rewardGranted || Number(d.finished) > finished)) {
      finished = Number(d.finished) || finished + 1;
      console.log(`✅ 看3次广告：进度 ${finished}/${total}${d.rewardGranted ? '，奖励已发放' : ''}`);
    } else {
      logResult('📺', '看3次广告', `进度未推进 [${end && end.code}] ${(end && end.msg) || ''}，服务端可能要求真实广告回调，停止`);
      return;
    }
    await sleep(1000);
  }
  logResult('📺', '看3次广告', '本轮完成');
}

// ===================== 广告抽奖 =====================

async function VideoLottery(init) {
  const refreshChance = async () => {
    const list = await httpGet(H5 + 'comAds/lotteryGiftList', true);
    return Number(list && list.data && list.data.chanceCount) || 0;
  };
  const vo = init.adLotteryVo || {};
  let chance = Number(vo.chanceCount) || 0;
  if (chance <= 0) chance = await refreshChance();
  if (chance <= 0) { logResult('🎰', '广告抽奖', '今日无抽奖机会'); return; }
  console.log(`🎰 广告抽奖：${chance} 次机会`);
  let done = 0;
  for (let i = 0; i < chance; i++) {
    let retried = false;
    while (true) {
      // App 流程：scan(scene=2,mark=0) → 播广告 → scan(scene=2,mark=1) → lotteryGetGift
      await httpGet(H5 + 'comAds/scan?scene=2&mark=0', true);
      await watchVideo(`广告抽奖 ${i + 1}/${chance}`);
      await httpGet(H5 + 'comAds/scan?scene=2&mark=1', true);
      const res = await httpGet(H5 + 'comAds/lotteryGetGift', true);
      if (ok(res) && res.lotteryGift) {
        done++;
        console.log(`✅ 广告抽奖 ${i + 1}/${chance}：获得 ${res.lotteryGift.giftName || '礼物'}`);
        break;
      }
      const expired = res && (res.code === -9 || (res.msg || '').includes('过期'));
      if (expired && !retried) {
        // 礼物列表过期：刷新抽奖状态后重试一次，不直接放弃剩余机会
        retried = true;
        console.log(`🎰 广告抽奖 ${i + 1}/${chance}：礼物已过期，刷新列表后重试`);
        const fresh = await refreshChance();
        if (fresh <= 0) {
          logResult('🎰', '广告抽奖', `刷新后无剩余机会，已完成 ${done} 次，停止`);
          return;
        }
        chance = Math.max(chance, done + fresh);
        await sleep(1000);
        continue;
      }
      logResult('🎰', '广告抽奖', `第 ${i + 1} 次失败 [${res && res.code}] ${(res && res.msg) || ''}，停止`);
      return;
    }
    await sleep(1000);
  }
  logResult('🎰', '广告抽奖', `完成 ${done}/${chance} 次`);
}

// ===================== 浏览任务选好礼 =====================

async function TaskCenterAd(init) {
  if (!init.taskCenterVo) return;
  for (let round = 0; round < 4; round++) {
    const res = await httpGet(H5 + 'comAds/giftList', true);
    const d = (ok(res) && res.data) || {};
    const info = d.taskInfo || {};
    if (info.userStatus === 1) {
      const gifts = d.giftList || [];
      const gift = gifts.find((g) => (g.giftName || '').includes(TASKCENTER_GIFT_KEYWORD)) || gifts[0];
      if (!gift) { logResult('🎁', '浏览任务', '可领但礼物列表为空'); return; }
      const claim = await httpGet(`${H5}comAds/getGift?giftId=${gift.giftId}`, true);
      logResult(ok(claim) ? '✅' : '❌', '浏览任务', ok(claim) ? `领取成功：${gift.giftName}` : `领取失败 [${claim.code}] ${claim.msg || ''}`);
      return;
    }
    if (info.userStatus === 2) { logResult('🎁', '浏览任务', '今日已完成'); return; }
    // userStatus=0：scan(mark=0) → 播广告 → scan(mark=1)，然后刷新状态
    console.log(`🎁 浏览任务：已完成 ${info.finished || 0} 次，继续观看…`);
    await httpGet(H5 + 'comAds/scan?mark=0', true);
    await watchVideo('浏览任务');
    const end = await httpGet(H5 + 'comAds/scan?mark=1', true);
    if (!ok(end)) { logResult('🎁', '浏览任务', `观看上报失败 [${end.code}] ${end.msg || ''}，停止`); return; }
    await sleep(1000);
  }
  logResult('🎁', '浏览任务', '已尝试 4 轮仍未到可领状态，停止');
}

// ===================== 等级广告 =====================

async function QuerVideo(adPosId) {
  const res = await httpGet(`${COMMON}v7_6_6/giveadreward?adPositionId=${adPosId}`);
  if (ok(res)) {
    logResult('📺', `等级广告(pos:${adPosId})`, `${res.isValid ? '可领取' : '不可领取'}${res.revardMsg ? ' ' + res.revardMsg : ''}`);
  } else {
    logResult('📺', `等级广告(pos:${adPosId})`, res.msg || `code=${res.code}`);
  }
}

// ===================== 抽奖（按状态） =====================

async function DrawLottery() {
  const res = await httpGet(ACT + 'new_welfare/drawTaskListV2');
  const d = (ok(res) && res.data && res.data.data) || {};
  const list = d.list || [];
  for (const task of list) {
    // status: 0/3 未达成，1/2 已达成（前端文案：1/2 显示已获得抽奖机会）
    const stateText = task.status === 1 || task.status === 2 ? '已达成' : `进度 ${task.count != null ? task.count : '?'}`;
    console.log(`🎰 抽奖任务【${task.taskName}】${stateText}，可抽 ${task.drawChance || 0}/${task.totalChance || 0}`);
  }
  const entrances = (d.entrance || []).filter((e) => Number(e.drawChance) > 0);
  if (!entrances.length) { logResult('🎰', '抽奖', '当前无可用抽奖机会'); return; }
  for (const e of entrances) {
    for (let i = 0; i < Number(e.drawChance); i++) {
      const claim = await httpGet(`${ACT}new_welfare/getAward?entrance=${encodeURIComponent(e.entrance)}&vipChance=${e.vipChance || 0}`);
      if (ok(claim)) {
        logResult('🎉', `抽奖(${e.entrance})`, `获得 ${(claim.data && claim.data.name) || claim.msg || '奖励'}`);
      } else {
        logResult('🎰', `抽奖(${e.entrance})`, claim.msg || `code=${claim.code}`);
        break;
      }
      await sleep(1000);
    }
  }
}

// ===================== 等级页（我的-等级） =====================

async function LevelPage() {
  const res = await httpGet(COMMON + 'account/h5/level/page/info');
  if (!ok(res)) { logResult('🏅', '等级页', res.msg || `code=${res.code}`); return; }
  const info = res.info || {};
  logResult('🏅', '等级', `Lv${info.level != null ? info.level : '?'}，积分 ${info.point != null ? info.point : '?'}，今日新增 ${info.dayIncr || 0}`);

  // 权益：type=1 且 awardStatus=0 且已解锁 = 可领取（前端红点逻辑），
  // 含赠币/折扣券/漫画券/听书券/卡牌券等，旧脚本只领 1/4/13 三个。
  const claimable = (res.equityList || []).filter((e) => e.type === 1 && e.awardStatus === 0 && e.unlock);
  if (res.vipCard && res.vipCard.awardStatus === 0 && res.vipCard.unlock) claimable.push(res.vipCard);
  if (!claimable.length) {
    logResult('🏅', '等级权益', '本月已领完');
  }
  for (const equity of claimable) {
    const claim = await httpGet(`${COMMON}account/h5/level/receiveReward?equityId=${equity.id}`);
    logResult(ok(claim) ? '✅' : '❌', `等级权益-${equity.name}`, ok(claim) ? '领取成功' : (claim.msg || `code=${claim.code}`));
    await sleep(500);
  }

  // 积分任务（阅读/签到/加书架/点赞/投票等）：积分由行为自动发放，
  // 无领取接口；签到、小视频已由本脚本完成，其余需 App 内操作。
  const tasks = res.taskList || [];
  if (tasks.length) {
    console.log(`🏅 等级积分任务 ${tasks.length} 个：${tasks.map((t) => t.title).join('；')}`);
  }

  // 完成小视频任务 +5 积分（adPositionId=60）
  const pointAd = res.pointRewardVideoAdInfo || {};
  if (VIDEO_TASKS && pointAd.isVideoAdAvailable && !pointAd.isVideoAdViewed && pointAd.adPositionId) {
    await QuerVideo(pointAd.adPositionId);
  }

  // 高阶夺宝：查剩余抽奖次数，有次数就刮
  const gift = await httpGet(COMMON + 'growlevel/monthGiftList');
  const adv = (gift && gift.advancedLotteryGift) || {};
  const left = Number(adv.leftLotteryCount) || 0;
  if (gift && gift.codeX === 0 && left > 0) {
    for (let i = 0; i < left; i++) {
      const draw = await httpGet(COMMON + 'growlevel/obtainGift?position=3');
      if (ok(draw)) {
        const record = (draw.record && draw.record[0]) || {};
        const prize = (adv.giftList || []).find((g) => g.giftId === record.giftId);
        logResult('🎉', '高阶夺宝', `获得 ${(prize && (prize.giftName || prize.name)) || '礼物'}`);
      } else {
        logResult('🎰', '高阶夺宝', draw.msg || `code=${draw.code}`);
        break;
      }
      await sleep(1000);
    }
  } else if (gift && gift.codeX === 0) {
    logResult('🎰', '高阶夺宝', '无抽奖次数');
  }
}

// ===================== 书架福利 / 签到信息 =====================

async function BookShelfWelfare() {
  const res = await httpGet(COMMON + 'v7_6_6/sign/welfare/bookShelf');
  if (!ok(res) || !res.data) return;
  const d = res.data;
  logResult('📚', '书架福利', `今日阅读 ${d.dayReadTime || 0} 分钟（达标 ${d.dayTimeConfig || '?'} 分钟领 ${d.dayRewardConfig || '?'} 赠币），今日还可领 ${d.receiveCount || 0} 赠币`);
}

async function SignInInfo() {
  const res = await httpGet(COMMON + 'account/component/getSignInInfo');
  if (!ok(res) || !res.data) return;
  const d = res.data;
  logResult('📅', '连续签到', `${d.num || 0} 天${d.taskDescription ? '，' + d.taskDescription : ''}`);
}

// ===================== 自定义任务 =====================

async function CustomTasks() {
  const res = await httpGet(ACT + 'new_welfare/getCustomTaskList?notify=0');
  if (!ok(res) || !res.data) { logResult('📋', '自定义任务', res.msg || '查询失败'); return; }
  const tasks = [...(res.data.beforeTasks || []), ...(res.data.afterTasks || []), ...(res.data.videoTasks || [])];
  if (!tasks.length) { logResult('📋', '自定义任务', '无'); return; }
  let claimed = 0;
  for (const task of tasks) {
    // state: 1=待完成（需 App 内操作），2=可领取，3=已完成
    if (task.state === 2) {
      const claim = await httpGet(`${ACT}new_welfare/pickCustomTask?id=${task.id}&notify=0`);
      if (ok(claim)) { claimed++; console.log(`✅ 自定义任务【${task.title}】领取成功 ${task.prizeDescription || ''}`); }
      else console.log(`❌ 自定义任务【${task.title}】领取失败 [${claim.code}] ${claim.msg || ''}`);
      await sleep(500);
    }
  }
  const pending = tasks.filter((t) => t.state === 1).map((t) => t.title);
  logResult('📋', '自定义任务', `共 ${tasks.length} 个${claimed ? `，自动领取 ${claimed} 个` : ''}${pending.length ? `，待 App 内完成：${pending.join('、')}` : ''}`);
}

// ===================== 连续签到奖励 =====================

async function ContinuePrize() {
  const res = await httpGet(ACT + 'new_welfare/continue/prizeList');
  const list = (ok(res) && res.data && (res.data.list || res.data.prizeList || res.data)) || [];
  if (!Array.isArray(list) || !list.length) return;
  const claimable = list.filter((p) => p && (p.state === 2 || p.status === 2 || p.canReceive === true));
  logResult('🏆', '连续签到奖励', claimable.length ? `${claimable.length} 个可领（请在 App 内确认领取）` : '暂无可领');
}

// ===================== 个人信息 / 通知 =====================

async function PersonalInfo() {
  const res = await httpGet(COMMON + 'v7_6_6/nativepage/personal?lastMsgTime=0&lastCouponTime=0&rechargeCouponSwith=1');
  const ui = res && res.personal && res.personal.userInfo;
  if (!ui) return;
  const readTime = String(ui.readTime || '?').replace(/^阅读/, '');
  const readBook = String(ui.readBook || '?').replace(/^读过/, '').replace(/本$/, '');
  logResult('📊', '用户等级', `${ui.normalUserLevel || '?'}级 | 阅读 ${readTime} | 读过 ${readBook} 本`);
}

async function Msg() {
  const t = ($.nickName ? `【账户昵称】${$.nickName}\n` : '') + results.join('\n');
  if ($.isLoon() || $.isQuanX() || $.isSurge()) $.msg(zh_name, '', t);
  else if ($.isNode() && notify) await notify.sendNotify(zh_name, t);
  else console.log(`\n${t}`);
}

// ===================== Env API (保留原样) =====================

function Env(t, e) {
  class s {
    constructor(t) {
      this.env = t;
    }
    send(t, e = 'GET') {
      t = 'string' == typeof t ? { url: t } : t;
      let s = this.get;
      return (
          'POST' === e && (s = this.post),
              new Promise((e, a) => {
                s.call(this, t, (t, s, r) => {
                  t ? a(t) : e(s);
                });
              })
      );
    }
    get(t) {
      return this.send.call(this.env, t);
    }
    post(t) {
      return this.send.call(this.env, t, 'POST');
    }
  }
  return new (class {
    constructor(t, e) {
      (this.name = t),
          (this.http = new s(this)),
          (this.data = null),
          (this.dataFile = 'box.dat'),
          (this.logs = []),
          (this.isMute = !1),
          (this.isNeedRewrite = !1),
          (this.logSeparator = '\n'),
          (this.encoding = 'utf-8'),
          (this.startTime = new Date().getTime()),
          Object.assign(this, e),
          this.log('', `🔔${this.name}, 开始!`);
    }
    getEnv() {
      return 'undefined' != typeof $environment && $environment['surge-version']
          ? 'Surge'
          : 'undefined' != typeof $environment && $environment['stash-version']
              ? 'Stash'
              : 'undefined' != typeof module && module.exports
                  ? 'Node.js'
                  : 'undefined' != typeof $task
                      ? 'Quantumult X'
                      : 'undefined' != typeof $loon
                          ? 'Loon'
                          : 'undefined' != typeof $rocket
                              ? 'Shadowrocket'
                              : void 0;
    }
    isNode() { return 'Node.js' === this.getEnv(); }
    isQuanX() { return 'Quantumult X' === this.getEnv(); }
    isSurge() { return 'Surge' === this.getEnv(); }
    isLoon() { return 'Loon' === this.getEnv(); }
    isShadowrocket() { return 'Shadowrocket' === this.getEnv(); }
    isStash() { return 'Stash' === this.getEnv(); }
    toObj(t, e = null) { try { return JSON.parse(t); } catch { return e; } }
    toStr(t, e = null) { try { return JSON.stringify(t); } catch { return e; } }
    getjson(t, e) { let s = e; const a = this.getdata(t); if (a) try { s = JSON.parse(this.getdata(t)); } catch { } return s; }
    setjson(t, e) { try { return this.setdata(JSON.stringify(t), e); } catch { return !1; } }
    getScript(t) { return new Promise((e) => { this.get({ url: t }, (t, s, a) => e(a)); }); }
    runScript(t, e) {
      return new Promise((s) => {
        let a = this.getdata('@chavy_boxjs_userCfgs.httpapi');
        a = a ? a.replace(/\n/g, '').trim() : a;
        let r = this.getdata('@chavy_boxjs_userCfgs.httpapi_timeout');
        (r = r ? 1 * r : 20), (r = e && e.timeout ? e.timeout : r);
        const [i, o] = a.split('@'),
            n = {
              url: `http://${o}/v1/scripting/evaluate`,
              body: { script_text: t, mock_type: 'cron', timeout: r },
              headers: { 'X-Key': i, Accept: '*/*' },
              timeout: r,
            };
        this.post(n, (t, e, a) => s(a));
      }).catch((t) => this.logErr(t));
    }
    loaddata() {
      if (!this.isNode()) return {};
      {
        (this.fs = this.fs ? this.fs : require('fs')),
            (this.path = this.path ? this.path : require('path'));
        const t = this.path.resolve(this.dataFile),
            e = this.path.resolve(process.cwd(), this.dataFile),
            s = this.fs.existsSync(t),
            a = !s && this.fs.existsSync(e);
        if (!s && !a) return {};
        { const a = s ? t : e; try { return JSON.parse(this.fs.readFileSync(a)); } catch (t) { return {}; } }
      }
    }
    writedata() {
      if (this.isNode()) {
        (this.fs = this.fs ? this.fs : require('fs')),
            (this.path = this.path ? this.path : require('path'));
        const t = this.path.resolve(this.dataFile),
            e = this.path.resolve(process.cwd(), this.dataFile),
            s = this.fs.existsSync(t),
            a = !s && this.fs.existsSync(e),
            r = JSON.stringify(this.data);
        s ? this.fs.writeFileSync(t, r) : a ? this.fs.writeFileSync(e, r) : this.fs.writeFileSync(t, r);
      }
    }
    lodash_get(t, e, s) {
      const a = e.replace(/\[(\d+)\]/g, '.$1').split('.');
      let r = t;
      for (const t of a) if (((r = Object(r)[t]), void 0 === r)) return s;
      return r;
    }
    lodash_set(t, e, s) {
      return Object(t) !== t
          ? t
          : (Array.isArray(e) || (e = e.toString().match(/[^.[\]]+/g) || []),
              (e.slice(0, -1).reduce((t, s, a) => Object(t[s]) === t[s] ? t[s] : (t[s] = Math.abs(e[a + 1]) >> 0 == +e[a + 1] ? [] : {}), t)[e[e.length - 1]] = s), t);
    }
    getdata(t) {
      let e = this.getval(t);
      if (/^@/.test(t)) {
        const [, s, a] = /^@(.*?)\.(.*?)$/.exec(t),
            r = s ? this.getval(s) : '';
        if (r)
          try { const t = JSON.parse(r); e = t ? this.lodash_get(t, a, '') : e; } catch (t) { e = ''; }
      }
      return e;
    }
    setdata(t, e) {
      let s = !1;
      if (/^@/.test(e)) {
        const [, a, r] = /^@(.*?)\.(.*?)$/.exec(e),
            i = this.getval(a),
            o = a ? ('null' === i ? null : i || '{}') : '{}';
        try { const e = JSON.parse(o); this.lodash_set(e, r, t), (s = this.setval(JSON.stringify(e), a)); } catch (e) { const i = {}; this.lodash_set(i, r, t), (s = this.setval(JSON.stringify(i), a)); }
      } else s = this.setval(t, e);
      return s;
    }
    getval(t) {
      switch (this.getEnv()) {
        case 'Surge': case 'Loon': case 'Stash': case 'Shadowrocket': return $persistentStore.read(t);
        case 'Quantumult X': return $prefs.valueForKey(t);
        case 'Node.js': return (this.data = this.loaddata()), this.data[t];
        default: return (this.data && this.data[t]) || null;
      }
    }
    setval(t, e) {
      switch (this.getEnv()) {
        case 'Surge': case 'Loon': case 'Stash': case 'Shadowrocket': return $persistentStore.write(t, e);
        case 'Quantumult X': return $prefs.setValueForKey(t, e);
        case 'Node.js': return (this.data = this.loaddata()), (this.data[e] = t), this.writedata(), !0;
        default: return (this.data && this.data[e]) || null;
      }
    }
    initGotEnv(t) {
      (this.got = this.got ? this.got : require('got')),
          (this.cktough = this.cktough ? this.cktough : require('tough-cookie')),
          (this.ckjar = this.ckjar ? this.ckjar : new this.cktough.CookieJar()),
      t && ((t.headers = t.headers ? t.headers : {}),
      void 0 === t.headers.Cookie && void 0 === t.cookieJar && (t.cookieJar = this.ckjar));
    }
    get(t, e = () => { }) {
      switch (
          (t.headers && (delete t.headers['Content-Type'], delete t.headers['Content-Length'], delete t.headers['content-type'], delete t.headers['content-length']),
          t.params && (t.url += '?' + this.queryStr(t.params)),
              this.getEnv())
          ) {
        case 'Surge': case 'Loon': case 'Stash': case 'Shadowrocket':
        default:
          this.isSurge() && this.isNeedRewrite && ((t.headers = t.headers || {}), Object.assign(t.headers, { 'X-Surge-Skip-Scripting': !1 })),
              $httpClient.get(t, (t, s, a) => { !t && s && ((s.body = a), (s.statusCode = s.status ? s.status : s.statusCode), (s.status = s.statusCode)), e(t, s, a); });
          break;
        case 'Quantumult X':
          this.isNeedRewrite && ((t.opts = t.opts || {}), Object.assign(t.opts, { hints: !1 })),
              $task.fetch(t).then((t) => { const { statusCode: s, statusCode: a, headers: r, body: i, bodyBytes: o } = t; e(null, { status: s, statusCode: a, headers: r, body: i, bodyBytes: o }, i, o); }, (t) => e((t && t.error) || 'UndefinedError'));
          break;
        case 'Node.js':
          let s = require('iconv-lite');
          this.initGotEnv(t),
              this.got(t).on('redirect', (t, e) => { try { if (t.headers['set-cookie']) { const s = t.headers['set-cookie'].map(this.cktough.Cookie.parse).toString(); s && this.ckjar.setCookieSync(s, null), (e.cookieJar = this.ckjar); } } catch (t) { this.logErr(t); } }).then((t) => { const { statusCode: a, statusCode: r, headers: i, rawBody: o } = t, n = s.decode(o, this.encoding); e(null, { status: a, statusCode: r, headers: i, rawBody: o, body: n }, n); }, (t) => { const { message: a, response: r } = t; e(a, r, r && s.decode(r.rawBody, this.encoding)); });
      }
    }
    post(t, e = () => { }) {
      const s = t.method ? t.method.toLocaleLowerCase() : 'post';
      switch (
          (t.body && t.headers && !t.headers['Content-Type'] && !t.headers['content-type'] && (t.headers['content-type'] = 'application/x-www-form-urlencoded'),
          t.headers && (delete t.headers['Content-Length'], delete t.headers['content-length']),
              this.getEnv())
          ) {
        case 'Surge': case 'Loon': case 'Stash': case 'Shadowrocket':
        default:
          this.isSurge() && this.isNeedRewrite && ((t.headers = t.headers || {}), Object.assign(t.headers, { 'X-Surge-Skip-Scripting': !1 })),
              $httpClient[s](t, (t, s, a) => { !t && s && ((s.body = a), (s.statusCode = s.status ? s.status : s.statusCode), (s.status = s.statusCode)), e(t, s, a); });
          break;
        case 'Quantumult X':
          (t.method = s),
          this.isNeedRewrite && ((t.opts = t.opts || {}), Object.assign(t.opts, { hints: !1 })),
              $task.fetch(t).then((t) => { const { statusCode: s, statusCode: a, headers: r, body: i, bodyBytes: o } = t; e(null, { status: s, statusCode: a, headers: r, body: i, bodyBytes: o }, i); }, (t) => e((t && t.error) || 'UndefinedError'));
          break;
        case 'Node.js':
          let a = require('iconv-lite');
          this.initGotEnv(t);
          const { url: r, ...i } = t;
          this.got[s](r, i).then((t) => { const { statusCode: s, statusCode: r, headers: i, rawBody: o } = t, n = a.decode(o, this.encoding); e(null, { status: s, statusCode: r, headers: i, rawBody: o, body: n }, n); }, (t) => { const { message: s, response: r } = t; e(s, r, r && a.decode(r.rawBody, this.encoding)); });
      }
    }
    time(t, e = null) {
      const s = e ? new Date(e) : new Date();
      let a = { 'M+': s.getMonth() + 1, 'd+': s.getDate(), 'H+': s.getHours(), 'm+': s.getMinutes(), 's+': s.getSeconds(), 'q+': Math.floor((s.getMonth() + 3) / 3), S: s.getMilliseconds() };
      /(y+)/.test(t) && (t = t.replace(RegExp.$1, (s.getFullYear() + '').substr(4 - RegExp.$1.length)));
      for (let e in a) new RegExp('(' + e + ')').test(t) && (t = t.replace(RegExp.$1, 1 == RegExp.$1.length ? a[e] : ('00' + a[e]).substr(('' + a[e]).length)));
      return t;
    }
    queryStr(t) {
      let e = '';
      for (const s in t) { let a = t[s]; null != a && '' !== a && ('object' == typeof a && (a = JSON.stringify(a)), (e += `${s}=${a}&`)); }
      return (e = e.substring(0, e.length - 1)), e;
    }
    msg(e = t, s = '', a = '', r) {
      const i = (t) => {
        switch (typeof t) {
          case void 0: return t;
          case 'string':
            switch (this.getEnv()) {
              case 'Surge': case 'Stash': default: return { url: t };
              case 'Loon': case 'Shadowrocket': return t;
              case 'Quantumult X': return { 'open-url': t };
              case 'Node.js': return;
            }
          case 'object':
            switch (this.getEnv()) {
              case 'Surge': case 'Stash': case 'Shadowrocket': default: { let e = t.url || t.openUrl || t['open-url']; return { url: e }; }
              case 'Loon': { let e = t.openUrl || t.url || t['open-url'], s = t.mediaUrl || t['media-url']; return { openUrl: e, mediaUrl: s }; }
              case 'Quantumult X': { let e = t['open-url'] || t.url || t.openUrl, s = t['media-url'] || t.mediaUrl, a = t['update-pasteboard'] || t.updatePasteboard; return { 'open-url': e, 'media-url': s, 'update-pasteboard': a }; }
              case 'Node.js': return;
            }
          default: return;
        }
      };
      if (!this.isMute)
        switch (this.getEnv()) {
          case 'Surge': case 'Loon': case 'Stash': case 'Shadowrocket': default: $notification.post(e, s, a, i(r)); break;
          case 'Quantumult X': $notify(e, s, a, i(r)); break;
          case 'Node.js': break;
        }
      if (!this.isMuteLog) {
        let t = ['', '==============📣系统通知📣=============='];
        t.push(e), s && t.push(s), a && t.push(a), console.log(t.join('\n')), (this.logs = this.logs.concat(t));
      }
    }
    log(...t) { t.length > 0 && (this.logs = [...this.logs, ...t]), console.log(t.join(this.logSeparator)); }
    logErr(t, e) { switch (this.getEnv()) { case 'Surge': case 'Loon': case 'Stash': case 'Shadowrocket': case 'Quantumult X': default: this.log('', `❗️${this.name}, 错误!`, t); break; case 'Node.js': this.log('', `❗️${this.name}, 错误!`, t.stack); } }
    wait(t) { return new Promise((e) => setTimeout(e, t)); }
    done(t = {}) {
      const e = new Date().getTime(), s = (e - this.startTime) / 1e3;
      switch (this.log('', `🔔${this.name}, 结束! 🕛 ${s} 秒`), this.log(), this.getEnv()) {
        case 'Surge': case 'Loon': case 'Stash': case 'Shadowrocket': case 'Quantumult X': default: $done(t); break;
        case 'Node.js': process.exit(0);
      }
    }
  })(t, e);
}