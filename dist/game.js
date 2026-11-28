import { LIMIT, restore, advance, insidePen } from './orders.js';
const $ = s => document.querySelector(s);
const KEY = 'coop-company-orders-v2';
const friends = [{ name: 'Ellen', color: '#fff2ba', accent: '#a28bbd' }, { name: '老李', color: '#f3c7a4', accent: '#a9bd8a' }, { name: '袁', color: '#f4eefb', accent: '#d698ae' }];
const memories = ['故事从「你好」开始。','有人陪，普通的一天也闪闪发亮。','聊不完的话，下次接着聊。','一起笑过的事，想起来还会笑。','各自忙碌，也一直惦记。','距离很远，朋友很近。','见面第一句：你怎么一点没变！','老朋友，自带快乐滤镜。','把小事讲给懂你的人听。','十年不短，我们继续。','今天的玉米，要分成三份。','再忙，也给重逢留个位置。','南京起飞，带着一兜想念。','西雅图碰头，快乐先加倍。','多伦多出发，奔赴同一片阳光。','洛杉矶的小院，等到你们啦。','三个人，一起叽叽喳喳。','下次旅行，也要一起。','举起翅膀，准备合照！','二十年，还是我们仨。'];
let state = restore(null);
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (saved) state = restore(saved);
  else {
    // Keep the previous game's preferences; its egg totals are a different activity.
    const old = JSON.parse(localStorage.getItem('coop-company-v1') || 'null');
    if (old) state = restore({ sound: old.sound, scene: old.scene });
  }
} catch { /* Saving is optional. */ }
function save() { try { localStorage.setItem(KEY,JSON.stringify(state)); } catch {} }
function chickenSVG(f, i=0) { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 140" aria-hidden="true"><ellipse cx="75" cy="125" rx="43" ry="8" fill="#65754c" opacity=".13"/><path d="M59 114v12m-6 0h13m25-12v12m-6 0h13" stroke="#c48b52" stroke-width="4" stroke-linecap="round"/><path d="M37 77Q8 51 24 49Q41 46 47 67" fill="${f.color}" stroke="#cfbca0" stroke-width="1.5"/><path d="M61 35Q49 18 60 15Q70 11 74 29Q78 8 87 15Q96 22 85 36" fill="#d98f94"/><path d="M32 84Q31 37 74 33Q117 30 123 79Q130 118 79 120Q35 121 32 84" fill="${f.color}" stroke="#a58b72" stroke-opacity=".3" stroke-width="1.5"/><path d="M48 80Q33 105 64 105Q77 99 69 85" fill="${f.accent}" opacity=".55"/><ellipse cx="68" cy="62" rx="3" ry="5" fill="#5c4b49"/><ellipse cx="98" cy="62" rx="3" ry="5" fill="#5c4b49"/><path d="m76 72 9 8 9-8-9-4Z" fill="#e4a44d"/><ellipse cx="58" cy="75" rx="8" ry="5" fill="#e2a29c" opacity=".55"/><ellipse cx="109" cy="75" rx="8" ry="5" fill="#e2a29c" opacity=".55"/><path d="M${i === 1 ? '52 40q-15-12-17 0q2 10 17 4q14 11 17 0q-3-10-17-4' : '102 39q-15-12-17 0q2 10 17 4q14 11 17 0q-3-10-17-4'}" fill="${f.accent}"/></svg>`; }
let audio;
function chirp(egg = false) { if(!state.sound) return; try { const Audio = window.AudioContext || window.webkitAudioContext; if(!Audio) return; audio ||= new Audio(); if(audio.state === 'suspended') audio.resume().catch(()=>{}); const now = audio.currentTime; const o = audio.createOscillator(), g = audio.createGain(); o.type='sine'; o.frequency.setValueAtTime(egg ? 780 : 520,now); o.frequency.exponentialRampToValueAtTime(egg ? 1200 : 900,now+.08); g.gain.setValueAtTime(.0001,now); g.gain.exponentialRampToValueAtTime(.09,now+.015); g.gain.exponentialRampToValueAtTime(.0001,now+.2); o.connect(g).connect(audio.destination); o.start(now); o.stop(now+.22); o.onended=()=>{o.disconnect();g.disconnect();}; } catch {} }
const chick = document.createElement('button');
chick.className = 'order-chicken';
chick.id = 'current-chicken';
chick.setAttribute('aria-describedby', 'hint');
$('#flock').append(chick);
$('#tray').innerHTML = '<span class="egg-slot"></span>'.repeat(LIMIT);
$('#photo-chicks').innerHTML = friends.map(chickenSVG).join('');
let departing = false, departureTimer, drag = null, suppressClickUntil = 0;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function tell(message) { $('#announcement').textContent = message; }
function pop(message) {
  const label = $('#float'); label.textContent = message;
  label.classList.remove('show'); void label.offsetWidth; label.classList.add('show');
  tell(message);
}
function render() {
  const complete = state.count === LIMIT;
  const owner = friends[Math.min(state.count, LIMIT - 1) % 3];
  $('#count').textContent = `${state.count} / ${LIMIT}`;
  $('#total').textContent = state.total;
  $('#percent').textContent = `${state.count * 5}%`;
  $('#progress').style.width = `${state.count * 5}%`;
  $('.progress-track').setAttribute('aria-valuenow', state.count);
  [...$('#tray').children].forEach((e, i) => e.classList.toggle('filled', i < state.count));
  $('#memory').textContent = complete ? memories[19] : `第 ${state.count + 1} 单：${memories[state.count]}`;
  $('#chick-number').textContent = complete ? '20 只小鸡，都被温柔照顾啦' : `第 ${state.count + 1} / 20 只 · ${owner.name} 的小鸡`;
  $('#album').hidden = !complete;
  $('#sound').textContent = state.sound ? '音效 开' : '音效 关';
  $('#sound').setAttribute('aria-pressed', state.sound);
  $('#sound').setAttribute('aria-label', state.sound ? '关闭音效' : '开启音效');
  $('#stage').classList.toggle('sunset', state.scene === 'sunset');
  document.querySelectorAll('.scene').forEach(b => {
    b.classList.toggle('active', b.dataset.scene === state.scene);
    b.setAttribute('aria-pressed', b.dataset.scene === state.scene);
  });
  const current = { outside: 0, hungry: 1, fed: 2, complete: 3 }[state.phase];
  ['pen', 'feed', 'pet'].forEach((name, i) => {
    $('#step-' + name).classList.toggle('current', i === current && !departing);
    $('#step-' + name).classList.toggle('done', i < current);
  });
  $('#carry').disabled = departing || state.phase !== 'outside';
  $('#feed').disabled = departing || state.phase !== 'hungry';
  $('#pet').disabled = departing || state.phase !== 'fed';
  $('#pen').classList.toggle('fed', state.phase === 'fed' && !departing);
  $('#pen-label').textContent = departing ? '这一单，满满的爱 ♡' : { outside: '把小鸡拖到这里', hungry: '小肚子饿啦，来点玉米', fed: '吃饱啦，摸摸头就好', complete: '友谊订单全部完成 ♡' }[state.phase];
  $('#hint').textContent = departing ? '咯咯哒！出去玩啦，下一只准备好' : { outside: '按住小鸡，拖进中间的围栏', hungry: '把玉米拖进围栏，或轻点「喂玉米」', fed: '点点小鸡的头，送它一份温柔', complete: '20 份友谊，换一个大大的拥抱' }[state.phase];
  if (departing) return;
  chick.hidden = complete;
  chick.innerHTML = `${chickenSVG(owner, state.count % 3)}<span class="action">${state.phase === 'outside' ? '拖我进围栏' : state.phase === 'hungry' ? '想吃玉米～' : '摸摸我的头 ♡'}</span>`;
  chick.classList.toggle('in-pen', state.phase !== 'outside');
  chick.classList.toggle('from-right', state.count % 2 === 1);
  chick.setAttribute('aria-label', `第 ${state.count + 1} 只小鸡，${state.phase === 'outside' ? '拖进围栏' : state.phase === 'hungry' ? '等待喂玉米' : '摸摸头'}`);
}
function doAction(action, keyboard = false) {
  if (departing || !advance(state, action)) return;
  save(); chirp(action === 'pet');
  if (action === 'pet') {
    // Lock synchronously before any animation or subsequent input can count twice.
    departing = true;
    chick.classList.add('departing');
    render(); pop(`友谊订单 +1 · ${state.count} / 20 ♡`);
    departureTimer = setTimeout(() => {
      departing = false; chick.classList.remove('departing'); render();
      if (state.count === LIMIT) $('#complete-dialog').showModal();
      else if (keyboard) $('#carry').focus({ preventScroll: true });
    }, reducedMotion.matches ? 100 : 850);
  } else {
    render(); pop(action === 'pen' ? '进来坐坐，别客气～' : '玉米真香！现在摸摸头 ♡');
    if (keyboard) $(action === 'pen' ? '#feed' : '#pet').focus({ preventScroll: true });
  }
}
function cancelDrag() {
  if (!drag) return;
  const { el, pointerId, ghost } = drag; drag = null;
  if (el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId);
  ghost?.remove(); el.classList.remove('dragging');
  el.style.removeProperty('--drag-x'); el.style.removeProperty('--drag-y');
  $('#pen').classList.remove('ready');
}
function draggable(el, kind) {
  el.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || departing || drag ||
        state.phase !== (kind === 'chicken' ? 'outside' : 'hungry')) return;
    const rect = el.getBoundingClientRect();
    drag = { el, kind, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
      centerX: rect.left + rect.width / 2, centerY: rect.top + rect.height / 2, moved: false };
    el.setPointerCapture(event.pointerId);
  });
  el.addEventListener('pointermove', event => {
    if (!drag || drag.el !== el || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX, dy = event.clientY - drag.startY;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    if (!drag.moved) return;
    el.classList.add('dragging');
    if (kind === 'chicken') {
      el.style.setProperty('--drag-x', `${dx}px`); el.style.setProperty('--drag-y', `${dy}px`);
    } else {
      if (!drag.ghost) { drag.ghost = document.createElement('span'); drag.ghost.className = 'corn-ghost'; drag.ghost.textContent = '🌽'; drag.ghost.setAttribute('aria-hidden', 'true'); document.body.append(drag.ghost); }
      drag.ghost.style.left = `${event.clientX}px`; drag.ghost.style.top = `${event.clientY}px`;
    }
    const x = kind === 'chicken' ? drag.centerX + dx : event.clientX;
    const y = kind === 'chicken' ? drag.centerY + dy : event.clientY;
    $('#pen').classList.toggle('ready', insidePen(x, y, $('#pen').getBoundingClientRect()));
  });
  el.addEventListener('pointerup', event => {
    if (!drag || drag.el !== el || drag.pointerId !== event.pointerId) return;
    const moved = drag.moved;
    const x = kind === 'chicken' ? drag.centerX + event.clientX - drag.startX : event.clientX;
    const y = kind === 'chicken' ? drag.centerY + event.clientY - drag.startY : event.clientY;
    const accepted = moved && insidePen(x, y, $('#pen').getBoundingClientRect());
    cancelDrag();
    if (moved) suppressClickUntil = performance.now() + 350;
    if (accepted) doAction(kind === 'chicken' ? 'pen' : 'feed');
    else if (moved) pop('没关系，再往围栏里放一点～');
  });
  for (const event of ['pointercancel', 'lostpointercapture']) el.addEventListener(event, () => { if (drag?.el === el) cancelDrag(); });
}
draggable(chick, 'chicken'); draggable($('#feed'), 'corn');
chick.addEventListener('click', event => {
  if (performance.now() < suppressClickUntil || departing) return;
  if (state.phase === 'fed') doAction('pet', event.detail === 0);
  else if (state.phase === 'outside') {
    if (event.detail === 0) doAction('pen', true);
    else pop('按住我，拖到中间的围栏里～');
  } else tell('先喂一口玉米，再摸摸头。');
});
$('#carry').onclick = e => doAction('pen', e.detail === 0);
$('#feed').onclick = e => { if (performance.now() >= suppressClickUntil) doAction('feed', e.detail === 0); };
$('#pet').onclick = e => doAction('pet', e.detail === 0);
function reset() {
  cancelDrag(); clearTimeout(departureTimer); departing = false; chick.classList.remove('departing');
  state.count = 0; state.phase = 'outside';
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  $('#float').classList.remove('show'); save(); render(); chick.focus({ preventScroll: true });
  tell('新一局开始，把第一只小鸡拖进围栏。');
}
$('#sound').onclick = () => { state.sound = !state.sound; save(); render(); chirp(); };
$('#help').onclick = () => { cancelDrag(); $('#help-dialog').showModal(); };
$('#help-close').onclick = () => $('#help-dialog').close();
$('#reset').onclick = () => { cancelDrag(); if (state.count > 0 || state.phase !== 'outside') $('#reset-dialog').showModal(); else reset(); };
$('#confirm-reset').onclick = reset; $('#cancel-reset').onclick = () => $('#reset-dialog').close();
$('#next-round').onclick = reset;
$('#enjoy').onclick = () => { $('#complete-dialog').close(); $('#album').focus(); };
$('#album').onclick = () => $('#complete-dialog').showModal();
for (const b of document.querySelectorAll('.scene')) b.onclick = () => { cancelDrag(); state.scene = b.dataset.scene; save(); render(); };
window.addEventListener('blur', cancelDrag);
window.addEventListener('resize', cancelDrag);
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelDrag(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') cancelDrag(); });
$('#download').onclick=async()=>{ const button=$('#download');button.disabled=true;try{ const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=1200;const ctx=canvas.getContext('2d');ctx.fillStyle='#eee9f8';ctx.fillRect(0,0,1200,1200);ctx.fillStyle='#fffdf8';ctx.fillRect(65,65,1070,1070);ctx.fillStyle='#e0e7cc';ctx.fillRect(100,100,1000,740);ctx.fillStyle='#fff3bc';ctx.beginPath();ctx.arc(925,240,82,0,Math.PI*2);ctx.fill();ctx.textAlign='center';ctx.fillStyle='#66714f';ctx.font='26px sans-serif';ctx.fillText('LOS ANGELES · TOGETHER AGAIN',600,200);ctx.font='bold 64px sans-serif';ctx.fillText('20 YEARS OF US',600,310);
  await Promise.all(friends.map(async(f,i)=>{const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(chickenSVG(f,i));await img.decode();ctx.drawImage(img,155+i*300,380,290,290);}));ctx.fillStyle='#574663';ctx.font='bold 38px sans-serif';['Ellen','老李','袁'].forEach((n,i)=>ctx.fillText(n,300+i*300,720));ctx.font='bold 48px sans-serif';ctx.fillText('二十年，还是我们仨。',600,930);ctx.font='28px sans-serif';ctx.fillText('飞再远，也飞不散。',600,1000);ctx.font='22px sans-serif';ctx.fillStyle='#85738e';ctx.fillText('南京 / 西雅图 / 多伦多 · 相聚洛杉矶',600,1070);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('PNG unavailable');const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Ellen-老李-袁-二十周年.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);$('#download-status').textContent='图片已生成；若手机打开了图片，可长按保存。';}catch{$('#download-status').textContent='图片保存暂不可用，可以先截图留念。';}finally{button.disabled=false;}};
render();
