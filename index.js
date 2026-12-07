const { Client } = require('discord.js-selfbot-v13');
const express = require('express');
const app = express();
app.use(express.json());

// Render সার্ভার সচল রাখার জন্য এক্সপ্রেস পোর্ট
const port = process.env.PORT || 8080;
const startedAt = Date.now();

// Render Environment থেকে ৭টি টোকেন নেওয়া হচ্ছে
const TOKENS = [
  process.env.DISCORD_TOKEN,   // ১ম আইডির টোকেন
  process.env.DISCORD_TOKEN_2, // ২য় আইডির টোকেন
  process.env.DISCORD_TOKEN_3, // ৩য় আইডির টোকেন
  process.env.DISCORD_TOKEN_4, // ৪র্থ আইডির টোকেন
  process.env.DISCORD_TOKEN_5, // ৫ম আইডির টোকেন
  process.env.DISCORD_TOKEN_6, // ৬ষ্ঠ আইডির টোকেন
  process.env.DISCORD_TOKEN_7  // ৭ম আইডির টোকেন
].filter(Boolean);

const VC_ID = process.env.VC_ID || process.env.CHANNEL_ID;

// স্ট্যাটাস ট্র্যাকিং (ড্যাশবোর্ডের জন্য)
const states = TOKENS.map((_, i) => ({
  id: i + 1,
  tag: null,
  avatar: null,
  status: 'starting', // starting | online | in-vc | error | offline
  error: null,
  loginAt: null,
  vcSince: null
}));

// হোম রুট
app.get('/', (req, res) => {
  res.send(`${TOKENS.length} টি অ্যাকাউন্ট চালু আছে। স্ট্যাটাস দেখতে /dashboard এ যান।`);
});

// স্ট্যাটাস এপিআই
app.get('/status', (req, res) => {
  const inVc = states.filter(s => s.status === 'in-vc').length;
  res.json({
    service: 'Vc-active--3',
    vcId: VC_ID,
    uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
    startedAt: new Date(startedAt).toISOString(),
    totalAccounts: TOKENS.length,
    inVc: inVc,
    accounts: states
  });
});

// ড্যাশবোর্ড HTML কোড (আপনার দেওয়া আগের কোডের মতোই)
const dashboardHTML = `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>VC Dashboard</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #18191c; color: #f2f3f5; font-family: 'Segoe UI', system-ui, sans-serif; min-height: 100vh; padding: 24px 16px 40px; }
  .wrap { max-width: 860px; margin: 0 auto; }
  header { display: flex; align-items: center; gap: 14px; margin-bottom: 6px; }
  .logo { width: 52px; height: 52px; border-radius: 16px; background: linear-gradient(135deg, #5865f2, #8b5cf6); display: flex; align-items: center; justify-content: center; font-size: 26px; box-shadow: 0 4px 18px rgba(88,101,242,.45); }
  h1 { font-size: 24px; font-weight: 800; }
  .sub { color: #b5bac1; font-size: 14px; margin-top: 2px; }
  .live { margin-left: auto; display: flex; align-items: center; gap: 7px; background: #232428; border: 1px solid #2e2f33; padding: 8px 14px; border-radius: 999px; font-size: 13px; font-weight: 600; }
  .dot { width: 9px; height: 9px; border-radius: 50%; background: #3ba55d; box-shadow: 0 0 0 0 rgba(59,165,93,.6); animation: pulse 1.8s infinite; }
  @keyframes pulse { 70% { box-shadow: 0 0 0 8px rgba(59,165,93,0); } 100% { box-shadow: 0 0 0 0 rgba(59,165,93,0); } }
  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 20px 0; }
  .stat { background: #232428; border: 1px solid #2e2f33; border-radius: 14px; padding: 16px 14px; text-align: center; }
  .stat .num { font-size: 28px; font-weight: 800; line-height: 1.1; }
  .stat .lbl { color: #b5bac1; font-size: 12.5px; margin-top: 5px; }
  .stat .num.green { color: #3ba55d; } .stat .num.blurple { color: #8b9dff; } .stat .num.red { color: #ed4245; }
  h2 { font-size: 16px; margin: 6px 0 12px; color: #dbdee1; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px; }
  .card { background: #232428; border: 1px solid #2e2f33; border-radius: 14px; padding: 16px; }
  .card.in-vc { border-color: rgba(59,165,93,.55); }
  .card.error { border-color: rgba(237,66,69,.55); }
  .top { display: flex; align-items: center; gap: 11px; }
  .avatar { width: 44px; height: 44px; border-radius: 50%; background: #5865f2; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 800; flex-shrink: 0; overflow: hidden; }
  .avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .avatar.green { background: #3ba55d; } .avatar.red { background: #ed4245; } .avatar.gray { background: #4e5058; }
  .name { font-weight: 700; font-size: 15px; word-break: break-all; }
  .idno { color: #b5bac1; font-size: 12px; margin-top: 2px; }
  .pill { display: inline-block; margin-top: 12px; padding: 5px 11px; border-radius: 999px; font-size: 12.5px; font-weight: 700; }
  .pill.in-vc { background: rgba(59,165,93,.16); color: #3ba55d; }
  .pill.online { background: rgba(250,166,26,.14); color: #faa61a; }
  .pill.starting { background: rgba(78,80,88,.4); color: #b5bac1; }
  .pill.error { background: rgba(237,66,69,.14); color: #ed4245; }
  .pill.offline { background: rgba(237,66,69,.14); color: #ed4245; }
  .meta { margin-top: 11px; font-size: 12.5px; color: #b5bac1; line-height: 1.7; }
  .meta b { color: #dbdee1; font-weight: 600; }
  .err { margin-top: 8px; font-size: 12px; color: #ed4245; word-break: break-word; }
  .empty { background: #232428; border: 1px dashed #4e5058; border-radius: 14px; padding: 28px; text-align: center; color: #b5bac1; }
  footer { margin-top: 22px; text-align: center; color: #80848e; font-size: 12.5px; line-height: 1.8; }
  @media (max-width: 560px) { .stats { grid-template-columns: repeat(2, 1fr); } h1 { font-size: 20px; } }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div class="logo">👑</div>
    <div>
      <h1>কাস্টম ভয়েস কন্ট্রোলার</h1>
      <div class="sub">Vc-active--3 এর ২৪ ঘণ্টা ভিসি স্ট্যাটাস <span id="uptime"></span></div>
    </div>
    <div class="live"><span class="dot"></span> LIVE</div>
  </header>
  <div class="stats">
    <div class="stat"><div class="num blurple" id="stTotal"></div><div class="lbl">মোট আইডি</div></div>
    <div class="stat"><div class="num green" id="stVc"></div><div class="lbl">VC-তে আছে</div></div>
    <div class="stat"><div class="num" id="stOnline"></div><div class="lbl">অনলাইনে</div></div>
    <div class="stat"><div class="num red" id="stErr"></div><div class="lbl">সমস্যা</div></div>
  </div>
  <h2>👥 অ্যাকাউন্ট স্ট্যাটাস</h2>
  <div class="grid" id="grid"><div class="empty">লোড হচ্ছে...</div></div>
  <footer>
    <div id="updated"></div>
    <div>Auto-refresh প্রতি ৫ সেকেন্ডে</div>
  </footer>
</div>
<script>
function fmtTime(iso) { if (!iso) return 'N/A'; var d = new Date(iso); return d.toLocaleString('bn-BD', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
function fmtDur(sec) { if (sec == null) return 'N/A'; var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60; if (h > 0) return h + 'h ' + m + 'm'; if (m > 0) return m + 'm ' + s + 's'; return s + 's'; }
function pillText(st) { if (st === 'in-vc') return '✅ VC-তে আছে'; if (st === 'online') return '🟡 অনলাইনে'; if (st === 'error') return '❌ সমস্যা'; if (st === 'offline') return '❌ অফলাইন'; return '⏳ শুরু হচ্ছে'; }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function render(data) {
  document.getElementById('stTotal').textContent = data.totalAccounts;
  document.getElementById('stVc').textContent = data.inVc;
  document.getElementById('stOnline').textContent = data.accounts.filter(function (a) { return a.status === 'online' || a.status === 'in-vc'; }).length;
  document.getElementById('stErr').textContent = data.accounts.filter(function (a) { return a.status === 'error' || a.status === 'offline'; }).length;
  document.getElementById('uptime').textContent = 'আপটাইম ' + fmtDur(data.uptimeSeconds);
  var grid = document.getElementById('grid');
  if (!data.accounts.length) { grid.innerHTML = '<div class="empty">কোনো টোকেন নেই। Render এ Environment Variable সেট করুন।</div>'; return; }
  var html = '';
  data.accounts.forEach(function (a) {
    var avCls = a.status === 'in-vc' ? 'avatar green' : (a.status === 'error' || a.status === 'offline' ? 'avatar red' : (a.status === 'online' ? 'avatar' : 'avatar gray'));
    var initial = a.tag ? esc(a.tag.charAt(0).toUpperCase()) : ('#' + a.id);
    var avInner = a.avatar ? '<img src="' + esc(a.avatar) + '" alt="">' : initial;
    var vcFor = a.vcSince ? fmtDur(Math.floor((Date.now() - new Date(a.vcSince).getTime()) / 1000)) : 'N/A';
    html += '<div class="card ' + a.status + '">'
      + '<div class="top"><div class="' + avCls + '">' + avInner + '</div>'
      + '<div><div class="name">' + esc(a.tag || 'ID ' + a.id) + '</div><div class="idno">অ্যাকাউন্ট #' + a.id + '</div></div></div>'
      + '<span class="pill ' + a.status + '">' + pillText(a.status) + '</span>'
      + '<div class="meta">লগইন: <b>' + (a.loginAt ? fmtTime(new Date(a.loginAt).toISOString()) : 'N/A') + '</b><br>VC-তে আছে: <b>' + vcFor + '</b></div>'
      + (a.error ? '<div class="err">⚠️ ' + esc(a.error) + '</div>' : '')
      + '</div>';
  });
  grid.innerHTML = html;
  document.getElementById('updated').textContent = 'সর্বশেষ আপডেট: ' + new Date().toLocaleTimeString('bn-BD');
}
function load() { fetch('/status', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(render).catch(function () { document.getElementById('grid').innerHTML = '<div class="empty">সার্ভার থেকে ডেটা আনতে সমস্যা হচ্ছে।</div>'; }); }
load();
setInterval(load, 5000);
</script>
</body>
</html>`;

app.get('/dashboard', (req, res) => {
  res.send(dashboardHTML);
});

app.listen(port, () => console.log(`Server running on port ${port}`));

// এরর হ্যান্ডলিং
process.on('unhandledRejection', (err) => console.error('Unhandled rejection:', err && err.message ? err.message : err));
process.on('uncaughtException', (err) => console.error('Uncaught exception:', err && err.message ? err.message : err));

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// প্রতিটি টোকেনের জন্য ক্লায়েন্ট রান করা
TOKENS.forEach((token, index) => {
  const startClient = async () => {
    try {
      const client = new Client({
        checkUpdate: false,
        syncStatus: false,
        // মেমরি বাঁচানোর জন্য ক্যাশ ডিজেবল করা
        messageCacheMaxSize: 0, 
        messageCacheLifetime: 0,
        messageSweepInterval: 0,
        // Anti-detection (ডিসকর্ড ডেস্কটপ ক্লায়েন্ট হিসেবে দেখাবে)
        ws: { properties: { os: 'Windows', browser: 'Discord Client', release_channel: 'stable' } }
      });

      client.on('error', (err) => {
        console.error(`[ID ${index + 1}] কানেকশন এরর:`, err.message);
        if (states[index].status !== 'in-vc') { states[index].status = 'error'; states[index].error = err.message; }
      });

      const connectToVC = async () => {
        try {
          const channel = await client.channels.fetch(VC_ID);
          if (channel) {
            await client.voice.joinChannel(channel, {
              selfMute: false, // আনমিউট
              selfDeaf: false, // Undeaf
              selfVideo: false // ক্যামেরা অফ
            });
            console.log(`[ID ${index + 1}] ${client.user.tag} ভিসি-তে জয়েন করেছে।`);
            
            states[index].status = 'in-vc';
            states[index].vcSince = new Date().toISOString();
            states[index].error = null;

            // 🚨 স্প্যাম (setSpeaking) বাদ দেওয়া হয়েছে অ্যাকাউন্ট সুরক্ষার জন্য
          }
        } catch (err) {
          console.error(`[ID ${index + 1}] ভিসি জয়েন এরর:`, err.message);
          if (states[index].status !== 'in-vc') { states[index].status = 'error'; states[index].error = err.message; }
          setTimeout(connectToVC, 15000); 
        }
      };

      client.on('ready', async () => {
        console.log(`[ID ${index + 1}] ${client.user.tag} লগইন সফল!`);
        states[index].tag = client.user.tag;
        states[index].avatar = client.user.displayAvatarURL({ format: 'png', size: 128 });
        states[index].status = 'online';
        states[index].loginAt = new Date().toISOString();
        states[index].error = null;
        await delay(3000); 
        await connectToVC();
      });

      // 🚨 shardDisconnect এ ম্যানুয়াল login বাদ (লাইব্রেরি নিজেই সামলাবে)

      // ৭টি অ্যাকাউন্টের জন্য ৮ সেকেন্ড + র‍্যান্ডম গ্যাপ (রেট-লিমিট এড়াতে)
      setTimeout(() => {
        client.login(token).catch(err => {
          console.error(`[ID ${index + 1}] লগইন ব্যর্থ!`);
          states[index].status = 'error';
          states[index].error = 'লগইন ব্যর্থ হয়েছে (টোকেন চেক করুন)';
        });
      }, index * 8000 + Math.floor(Math.random() * 4000));

    } catch (err) {
      console.error(`[ID ${index + 1}] সেটআপ এরর:`, err.message);
      states[index].status = 'error';
      states[index].error = err.message;
    }
  };

  startClient();
});