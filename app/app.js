(function () {
'use strict';

/* ───────── 유틸 ───────── */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = {};
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; } }
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const pad = n => String(n).padStart(2, '0');
const fmtDate = t => { const d = new Date(t); return `${d.getFullYear()}. ${pad(d.getMonth() + 1)}. ${pad(d.getDate())}.`; };
const DOW = ['일', '월', '화', '수', '목', '금', '토'];

const ICON = {
  home: 'M12 3 2 12h3v8h5v-5h4v5h5v-8h3z',
  edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75z',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5v5.4l4 2.4-.8 1.3L11 13V7z',
  star: 'm12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z',
  help: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-2h2zm1.5-6.2-.9.9c-.6.6-.6 1-.6 1.8h-2v-.5c0-1 .3-1.6.9-2.2l1.2-1.2a1.6 1.6 0 1 0-2.7-1.1H8.5a3.5 3.5 0 1 1 6 2.3z',
  bell: 'M12 22a2.5 2.5 0 0 0 2.4-2h-4.8A2.5 2.5 0 0 0 12 22zm7-6v-5a7 7 0 0 0-5-6.7V4a2 2 0 0 0-4 0v.3A7 7 0 0 0 5 11v5l-2 2v1h18v-1z',
  gear: 'M19.14 12.94a7.07 7.07 0 0 0 .06-.94 7.07 7.07 0 0 0-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.61-.22l-2.39.96a7 7 0 0 0-1.62-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42l-.36 2.54a7 7 0 0 0-1.62.94l-2.39-.96a.5.5 0 0 0-.61.22L2.71 8.78a.5.5 0 0 0 .12.64l2.03 1.58a7.07 7.07 0 0 0 0 1.88L2.83 14.5a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .61.22l2.39-.96c.5.38 1.04.7 1.62.94l.36 2.54a.5.5 0 0 0 .5.42h3.84a.5.5 0 0 0 .5-.42l.36-2.54c.58-.24 1.12-.56 1.62-.94l2.39.96a.5.5 0 0 0 .61-.22l1.92-3.32a.5.5 0 0 0-.12-.64zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z',
  plan: 'M9 2h6a1 1 0 0 1 1 1v1h3a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3V3a1 1 0 0 1 1-1zm-1 9v2h8v-2zm0 4v2h5v-2z',
  result: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 9v6h2v-6zm4-4v10h2V8zm4 6v4h2v-4z',
  draft: 'M3 5h18a1 1 0 0 1 1 1v.5l-10 6.5L2 6.5V6a1 1 0 0 1 1-1zm19 4v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V9l10 6.5z',
  press: 'M3 10v4a1 1 0 0 0 1 1h2l5 4V5L6 9H4a1 1 0 0 0-1 1zm13.5 2a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z'
};
const svg = (n, cls) => `<svg class="${cls || 'ico'}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;

/* ───────── 문서 종류 정의 ───────── */
const TYPES = {
  plan: {
    name: '계획서', desc: '사업·행사 추진 계획', bg: '#FCE7A8', ic: '#E0A800', icon: 'plan',
    fields: [
      { k: 'title', l: '제목', t: 'text', req: 1, ph: '예) 2027년 시민참여예산 추진계획' },
      { k: 'purpose', l: '목적', t: 'area', req: 1, law: 1, ph: '○ 추진 목적을 한 줄씩 적으세요.' },
      { k: 'basis', l: '근거', t: 'area', law: 1, ph: '○ 「지방재정법」 제39조' },
      { k: 'period', l: '추진 기간', t: 'text', req: 1, half: 1, ph: '2027. 1. 4. ~ 10. 31.' },
      { k: 'place', l: '장소', t: 'text', half: 1, ph: '시청 대회의실 외' },
      { k: 'target', l: '대상', t: 'text', half: 1, ph: '시민 및 관계 부서' },
      { k: 'budget', l: '소요 예산', t: 'text', half: 1, ph: '금 80,000천원' },
      { k: 'content', l: '추진 내용', t: 'area', req: 1, ph: '□ 대제목\n○ 세부 항목\n― 세부 내용' },
      { k: 'effect', l: '기대효과', t: 'area', ph: '○ 기대되는 효과' },
      { k: 'attach', l: '붙임', t: 'area', plain: 1, ph: '붙임 1. 세부 추진 일정 1부.  끝.' }
    ]
  },
  result: {
    name: '결과보고서', desc: '추진 결과·예산 집행', bg: '#DCEFE6', ic: '#3AA37A', icon: 'result',
    fields: [
      { k: 'title', l: '제목', t: 'text', req: 1, ph: '예) 송년 시민음악회 결과보고' },
      { k: 'period', l: '추진 기간', t: 'text', req: 1, half: 1, ph: '2026. 12. 5.(금) 19:00' },
      { k: 'place', l: '장소', t: 'text', half: 1, ph: '시민문화회관' },
      { k: 'target', l: '참석 인원·대상', t: 'text', half: 1, ph: '시민 500명' },
      { k: 'host', l: '주관', t: 'text', half: 1, ph: '문화체육과' },
      { k: 'result', l: '추진 결과', t: 'area', req: 1, ph: '□ 주요 추진 실적\n○ 세부 내용' },
      { k: 'budget', l: '예산 집행', t: 'area', ph: '○ 예산액: 금 30,000천원\n○ 집행액: 금 29,500천원' },
      { k: 'outcome', l: '성과 및 시사점', t: 'area', ph: '○ 성과\n○ 개선이 필요한 점' },
      { k: 'future', l: '향후 계획', t: 'area', ph: '○ 향후 추진 계획' },
      { k: 'attach', l: '붙임', t: 'area', plain: 1, ph: '붙임 1. 행사 사진 1부.  끝.' }
    ]
  },
  draft: {
    name: '기안용 공문', desc: '기안문·시행문', bg: '#E5DDF2', ic: '#6B5A7B', icon: 'draft',
    fields: [
      { k: 'org', l: '기관명', t: 'text', half: 1, ph: '○○시' },
      { k: 'receiver', l: '수신', t: 'text', req: 1, half: 1, ph: '내부결재 또는 ○○부서장' },
      { k: 'via', l: '경유', t: 'text', ph: '(없으면 비워 두세요)' },
      { k: 'title', l: '제목', t: 'text', req: 1, ph: '예) 청사 시설 점검 협조 요청' },
      { k: 'body', l: '본문', t: 'area', req: 1, plain: 1, law: 1, ph: '1. 관련: ○○과-1234(2026. 12. 1.)\n2. 위 호와 관련하여 다음과 같이 협조를 요청합니다.\n  가. 일시: 2026. 12. 15.(화) 14:00\n  나. 장소: 시청 3층 회의실' },
      { k: 'attach', l: '붙임', t: 'area', plain: 1, ph: '붙임  1. 점검 계획 1부.  2. 점검표 1부.' },
      { k: 'sender', l: '발신 명의', t: 'text', half: 1, ph: '○○시장' },
      { k: 'contact', l: '담당자', t: 'text', half: 1, ph: '주무관 홍길동 (☎ 000-000-0000)' }
    ]
  },
  press: {
    name: '보도자료', desc: '시정 홍보·행사 알림', bg: '#FCE0E0', ic: '#E85D5D', icon: 'press',
    fields: [
      { k: 'title', l: '제목', t: 'text', req: 1, ph: '예) ○○시, 시민참여예산 제안 접수' },
      { k: 'subtitle', l: '부제', t: 'text', ph: '- 1월 4일부터 한 달간 누구나 제안 가능 -' },
      { k: 'date', l: '배포 일시', t: 'text', ph: '2026. 12. 10.(목) 즉시 배포' },
      { k: 'summary', l: '요약', t: 'area', ph: '○ 핵심 내용을 2~3줄로 요약' },
      { k: 'body', l: '주요 내용', t: 'area', req: 1, ph: '□ 사업 개요\n○ 세부 내용' },
      { k: 'dept', l: '문의 부서', t: 'text', half: 1, ph: '기획예산과' },
      { k: 'phone', l: '담당자·연락처', t: 'text', half: 1, ph: '홍길동 000-000-0000' }
    ]
  }
};
const TYPE_KEYS = Object.keys(TYPES);

/* ───────── 상태 ───────── */
let docs = LS.get('gm.docs', []);
let profile = LS.get('gm.profile', { name: '', rank: '주무관', org: '', dept: '' });
let favTpl = LS.get('gm.favTpl', ['plan', 'result', 'draft']);
let ui = LS.get('gm.ui', { collapsed: false, subOpen: true });
let customLaws = LS.get('gm.laws', []);
const saveDocs = () => LS.set('gm.docs', docs);
const saveProfile = () => LS.set('gm.profile', profile);
const saveUi = () => LS.set('gm.ui', ui);
const findDoc = id => docs.find(d => d.id === id);

function daysLeft(d) {
  if (!d.deadline) return null;
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return Math.round((new Date(d.deadline + 'T00:00:00') - t) / 86400000);
}
function statusOf(d) {
  if (d.status === 'done') return 'done';
  const n = daysLeft(d);
  return n !== null && n <= 3 ? 'due' : 'wip';
}
const STATUS = { wip: ['작성중', 'b-wip'], done: ['완료', 'b-done'], due: ['마감임박', 'b-due'] };
const badge = s => `<span class="badge ${STATUS[s][1]}">${STATUS[s][0]}</span>`;
const docTitle = d => (d.fields.title || '').trim() || '(제목 없음)';

function newDoc(type) {
  const T = TYPES[type]; const f = {};
  T.fields.forEach(x => f[x.k] = '');
  if (type === 'draft') { f.org = profile.org || ''; f.contact = [profile.rank, profile.name].filter(Boolean).join(' '); }
  if (type === 'press') { f.dept = profile.dept || ''; f.phone = profile.name || ''; }
  const d = { id: uid(), type, fields: f, status: 'wip', deadline: '', fav: false, created: Date.now(), updated: Date.now(), fresh: true };
  docs.unshift(d); saveDocs(); return d;
}

/* ───────── 알림·메뉴·모달 ───────── */
let toastTimer;
function toast(msg, kind) {
  const t = $('#toast'); t.textContent = msg; t.className = 'toast ' + (kind || 'ok'); t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 4000);
}
function closeMenu() { $('#menu').hidden = true; }
document.addEventListener('click', e => { if (!e.target.closest('#menu') && !e.target.closest('.dots')) closeMenu(); });
function openModal(html, onMount) {
  const m = $('#modal');
  m.innerHTML = `<div class="modal-bg" role="dialog" aria-modal="true"><div class="modal">${html}</div></div>`;
  m.querySelector('.modal-bg').addEventListener('mousedown', e => { if (e.target.classList.contains('modal-bg')) closeModal(); });
  const c = m.querySelector('.close'); if (c) c.onclick = closeModal;
  if (onMount) onMount(m);
}
function closeModal() { $('#modal').innerHTML = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeMenu(); } });
function copyText(t) {
  const done = () => toast('복사했습니다. 문서에 붙여넣기 하세요.');
  if (navigator.clipboard && window.isSecureContext !== false) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
  function fallback() { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('복사하지 못했습니다.', 'err'); } a.remove(); }
}

/* ───────── 문서 → 블록 (미리보기·HWPX 공통) ───────── */
const SYM = { '□': 0, '○': 1, '―': 2, '※': 1 };
const lines = t => String(t || '').split(/\r?\n/).map(s => s.replace(/\s+$/, '')).filter(s => s.trim());
function areaBlocks(text, plain) {
  return lines(text).map(raw => {
    const s = plain ? raw : raw.replace(/^(\s*)[-–—]\s+/, '$1― ');
    const m = s.match(/^(\s*)(\S)/); const lead = m ? m[1].length : 0;
    let lv = (!plain && m && Object.prototype.hasOwnProperty.call(SYM, m[2])) ? SYM[m[2]] : Math.min(3, Math.floor(lead / 2));
    return { k: 'p', lv, t: plain ? s.replace(/^\s+/, '') : s.trim() };
  });
}
function buildBlocks(d) {
  const f = d.fields, out = []; let n = 0;
  const dept = profile.dept || '';
  const sec = (title, items) => { if (!items.length) return; n++; out.push({ k: 'h', t: `${n}. ${title}` }); items.push && out.push(...items); };
  const kvp = (label, v) => v && v.trim() ? [{ k: 'p', lv: 1, t: `○ ${label}: ${v.trim()}` }] : [];
  const attach = () => { const a = areaBlocks(f.attach, true); if (a.length) { out.push({ k: 'gap' }); out.push(...a); } };
  if (d.type === 'plan') {
    if (dept) out.push({ k: 'org', t: dept });
    out.push({ k: 'title', t: f.title || '' });
    sec('목적', areaBlocks(f.purpose));
    sec('근거', areaBlocks(f.basis));
    sec('추진 개요', [...kvp('기간', f.period), ...kvp('장소', f.place), ...kvp('대상', f.target)]);
    sec('추진 내용', areaBlocks(f.content));
    sec('소요 예산', f.budget && f.budget.trim() ? [{ k: 'p', lv: 1, t: '○ ' + f.budget.trim() }] : []);
    sec('기대효과', areaBlocks(f.effect));
    attach();
  } else if (d.type === 'result') {
    if (dept) out.push({ k: 'org', t: dept });
    out.push({ k: 'title', t: f.title || '' });
    sec('추진 개요', [...kvp('기간', f.period), ...kvp('장소', f.place), ...kvp('참석·대상', f.target), ...kvp('주관', f.host)]);
    sec('추진 결과', areaBlocks(f.result));
    sec('예산 집행', areaBlocks(f.budget));
    sec('성과 및 시사점', areaBlocks(f.outcome));
    sec('향후 계획', areaBlocks(f.future));
    attach();
  } else if (d.type === 'draft') {
    out.push({ k: 'org', t: f.org || '' });
    out.push({ k: 'kv', l: '수신', t: f.receiver || '' });
    if ((f.via || '').trim()) out.push({ k: 'kv', l: '(경유)', t: f.via.trim() });
    out.push({ k: 'kv', l: '제목', t: f.title || '' });
    out.push({ k: 'gap' });
    const body = areaBlocks(f.body, true), att = areaBlocks(f.attach, true);
    const endIt = arr => { if (arr.length) { const l = arr[arr.length - 1]; if (!/끝\.\s*$/.test(l.t)) l.t += '  끝.'; } };
    if (att.length) endIt(att); else endIt(body);
    out.push(...body);
    if (att.length) { out.push({ k: 'gap' }); out.push(...att); }
    if ((f.sender || '').trim()) { out.push({ k: 'gap' }); out.push({ k: 'center', t: f.sender.trim() }); }
    if ((f.contact || '').trim()) { out.push({ k: 'gap' }); out.push({ k: 'right', t: '담당: ' + f.contact.trim() }); }
  } else if (d.type === 'press') {
    out.push({ k: 'org', t: '보도자료' });
    if ((f.date || '').trim()) out.push({ k: 'right', t: '배포 일시: ' + f.date.trim() });
    out.push({ k: 'title', t: f.title || '' });
    if ((f.subtitle || '').trim()) out.push({ k: 'sub', t: f.subtitle.trim() });
    const sm = areaBlocks(f.summary);
    if (sm.length) { out.push({ k: 'h', t: '요약' }); out.push(...sm); }
    const bd = areaBlocks(f.body);
    if (bd.length) { out.push({ k: 'h', t: '주요 내용' }); out.push(...bd); }
    const c = [f.dept, f.phone].filter(x => x && x.trim()).join(' · ');
    if (c) { out.push({ k: 'gap' }); out.push({ k: 'kv', l: '문의', t: c }); }
  }
  return out;
}
function blocksHtml(bl) {
  if (!bl.some(b => b.t || b.k === 'gap')) return '<p class="p-empty">왼쪽 입력폼을 채우면 이곳에 공문서 서식으로 표시됩니다.</p>';
  return bl.map(b => {
    switch (b.k) {
      case 'org': return b.t ? `<div class="p-org">${esc(b.t)}</div>` : '';
      case 'title': return `<div class="p-title">${esc(b.t) || '<span class="p-empty">(제목)</span>'}</div>`;
      case 'sub': return `<div class="p-sub">${esc(b.t)}</div>`;
      case 'h': return `<div class="p-h">${esc(b.t)}</div>`;
      case 'p': return `<div class="p-p l${b.lv}">${esc(b.t)}</div>`;
      case 'kv': return `<div class="p-kv"><b>${esc(b.l)}</b>${esc(b.t)}</div>`;
      case 'right': return `<div class="p-right">${esc(b.t)}</div>`;
      case 'center': return `<div class="p-center">${esc(b.t)}</div>`;
      default: return '<div class="p-gap"></div>';
    }
  }).join('');
}

/* ───────── 공통 조각 ───────── */
const typeChip = t => `<span class="chip" style="background:${TYPES[t].bg}">${TYPES[t].name}</span>`;
function docRows(list) {
  if (!list.length) return '';
  return list.map(d => `<tr data-id="${d.id}"><td><span class="dc"><i style="background:${TYPES[d.type].ic}"></i>${esc(docTitle(d))}${d.fav ? ' <span style="color:#E0A800">★</span>' : ''}</span></td>
    <td>${typeChip(d.type)}</td><td>${badge(statusOf(d))}</td><td>${fmtDate(d.updated)}</td>
    <td style="width:56px"><button class="dots" data-id="${d.id}" aria-label="문서 메뉴">⋯</button></td></tr>`).join('');
}
function docTable(list, emptyHtml) {
  if (!list.length) return `<div class="tbl-wrap"><div class="empty">${emptyHtml}</div></div>`;
  return `<div class="tbl-wrap"><table><thead><tr><th>문서명</th><th>종류</th><th>상태</th><th>최종 수정일</th><th></th></tr></thead><tbody>${docRows(list)}</tbody></table></div>`;
}
function bindDocTable(root) {
  $$('tbody tr', root).forEach(tr => tr.addEventListener('click', e => { if (e.target.closest('.dots')) return; go('doc/' + tr.dataset.id); }));
  $$('.dots', root).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); openDocMenu(b, b.dataset.id); }));
}
function openDocMenu(btn, id) {
  const d = findDoc(id); if (!d) return;
  const m = $('#menu'); const r = btn.getBoundingClientRect();
  m.innerHTML = `<button data-a="open">열기</button><button data-a="copy">복사본 만들기</button><button data-a="fav">${d.fav ? '즐겨찾기 해제' : '즐겨찾기'}</button><button data-a="del" class="del">삭제</button>`;
  m.style.top = Math.min(r.bottom + 4, window.innerHeight - 190) + 'px'; m.style.left = Math.max(8, r.right - 160) + 'px'; m.hidden = false;
  m.onclick = e => {
    const a = e.target.dataset.a; if (!a) return; closeMenu();
    if (a === 'open') go('doc/' + id);
    if (a === 'copy') { const c = JSON.parse(JSON.stringify(d)); c.id = uid(); c.fields.title = (d.fields.title || '') + ' (복사본)'; c.status = 'wip'; c.fav = false; c.created = c.updated = Date.now(); docs.unshift(c); saveDocs(); toast('복사본을 만들었습니다.'); render(); }
    if (a === 'fav') { d.fav = !d.fav; saveDocs(); render(); }
    if (a === 'del') { if (confirm('이 문서를 삭제할까요?\n삭제하면 되돌릴 수 없습니다.\n\n' + docTitle(d))) { docs = docs.filter(x => x.id !== id); saveDocs(); toast('삭제했습니다.'); if (curRoute.page === 'doc') go('home'); else render(); } }
  };
}
function lawList() {
  return (window.LAWS || []).concat(customLaws);
}
function lawSearch(q) {
  q = (q || '').trim().toLowerCase(); if (!q) return lawList().slice(0, 4);
  const toks = q.split(/\s+/);
  return lawList().filter(l => { const hay = (l.law + ' ' + l.no + ' ' + l.title + ' ' + (l.kw || '')).toLowerCase(); return toks.every(t => hay.includes(t)); });
}
const lawText = l => `「${l.law}」 ${l.no}(${l.title})`;
const lawLink = q => 'https://www.law.go.kr/lsSc.do?query=' + encodeURIComponent(q || '');

/* ───────── 라우터 ───────── */
let curRoute = { page: 'home' };
function go(h) { if (location.hash === '#/' + h) render(); else location.hash = '#/' + h; }
function parseRoute() {
  const h = location.hash.replace(/^#\/?/, '') || 'home'; const [page, arg] = h.split('/');
  return { page, arg };
}
window.addEventListener('hashchange', render);
let wasNarrow = window.innerWidth < 980;
window.addEventListener('resize', () => { const n = window.innerWidth < 980; if (n !== wasNarrow) { wasNarrow = n; renderSide(); } });

let openDocId = null;
function render() {
  closeMenu();
  curRoute = parseRoute();
  // 아무것도 입력하지 않고 떠난 새 문서는 목록에 남기지 않는다
  if (openDocId && !(curRoute.page === 'doc' && curRoute.arg === openDocId)) {
    const od = findDoc(openDocId); if (od && od.fresh) { docs = docs.filter(x => x !== od); saveDocs(); }
  }
  openDocId = null;
  if (curRoute.page === 'new' && TYPES[curRoute.arg]) { const d = newDoc(curRoute.arg); history.replaceState(null, '', '#/doc/' + d.id); curRoute = { page: 'doc', arg: d.id }; }
  if (curRoute.page === 'doc') openDocId = curRoute.arg;
  renderSide();
  const main = $('#main'), right = $('#right');
  right.innerHTML = ''; main.scrollTop = 0;
  const p = curRoute.page;
  if (p === 'doc') renderEditor(curRoute.arg);
  else if (p === 'recent') renderRecent();
  else if (p === 'favorites') renderFav();
  else if (p === 'help') renderHelp();
  else if (p === 'settings') renderSettings();
  else renderHome();
}

/* ───────── 사이드바 ───────── */
function renderSide() {
  const p = curRoute.page; const cur = p === 'doc' && findDoc(curRoute.arg) ? findDoc(curRoute.arg).type : '';
  const on = k => p === k ? ' on' : '';
  const name = profile.name || '사용자';
  const favs = favTpl.filter(k => TYPES[k]);
  const col = ui.collapsed || window.innerWidth < 980;
  $('#side').className = 'side' + (col ? ' collapsed' : '');
  $('#side').innerHTML = `
    <button class="collapse" id="collapse" aria-label="사이드바 접기/펼치기" title="접기/펼치기">${ui.collapsed ? '▶' : '◀'}</button>
    <a class="prof" href="#/home" title="홈으로 이동" aria-label="프로필 — 홈으로 이동">
      <div class="ava" aria-hidden="true">${esc(name.charAt(0))}</div>
      <div class="uname">${esc(name)}${profile.rank && profile.name ? ' ' + esc(profile.rank) : ''}</div>
      <div class="udept">${esc([profile.org, profile.dept].filter(Boolean).join(' · ') || '설정에서 소속을 입력하세요')}</div></a>
    <nav class="nav" aria-label="주 메뉴">
      <a href="#/home" class="${on('home').trim()}" title="홈">${svg('home')}<span class="lbl">홈</span></a>
      <a href="#" id="writeToggle" class="${p === 'doc' || p === 'new' ? 'on' : ''}" title="문서작성">${svg('edit')}<span class="lbl">문서작성</span></a>
      ${ui.subOpen ? TYPE_KEYS.map(k => `<a href="#/new/${k}" class="sub${cur === k ? ' on' : ''}">· ${TYPES[k].name}</a>`).join('') : ''}
      <a href="#/recent" class="${on('recent').trim()}" title="최근문서">${svg('clock')}<span class="lbl">최근문서</span></a>
      <a href="#/favorites" class="${on('favorites').trim()}" title="즐겨찾기">${svg('star')}<span class="lbl">즐겨찾기</span></a>
      <a href="#/help" class="${on('help').trim()}" title="도움말">${svg('help')}<span class="lbl">도움말</span></a>
    </nav>
    <div class="fav"><h4>즐겨찾는 서식</h4>${favs.length ? favs.map(k => `<button data-t="${k}">${TYPES[k].name}</button>`).join('') : '<div class="none">즐겨찾기 메뉴에서 서식을 고정하세요</div>'}</div>
    <div class="side-foot"><a href="#/settings" title="설정">${svg('gear')}<span class="lbl">설정</span></a></div>`;
  $('#collapse').onclick = () => { ui.collapsed = !ui.collapsed; saveUi(); renderSide(); };
  $('#writeToggle').onclick = e => { e.preventDefault(); if (ui.collapsed) { ui.collapsed = false; ui.subOpen = true; } else ui.subOpen = !ui.subOpen; saveUi(); renderSide(); };
  $$('.fav button').forEach(b => b.onclick = () => go('new/' + b.dataset.t));
}

/* ───────── 홈 ───────── */
function renderHome() {
  const now = new Date();
  const open = docs.filter(d => d.status !== 'done');
  const due = docs.filter(d => d.status !== 'done' && d.deadline && daysLeft(d) !== null && daysLeft(d) <= 7);
  const last = open.slice().sort((a, b) => b.updated - a.updated)[0];
  const greet = (profile.name ? `${profile.name} ${profile.rank || '주무관'}님, ` : '') + '안녕하세요!';
  const bannerMsg = due.length ? `이번 주 마감 문서 ${due.length}건이 있습니다` : (open.length ? `작성 중인 문서가 ${open.length}건 있습니다` : '새 문서를 시작해 볼까요?');
  const bannerSub = open.length ? '이어서 작성하거나 새 문서를 시작하세요.' : '아래 카드에서 문서 종류를 고르면 바로 작성할 수 있어요.';
  const recent = docs.slice().sort((a, b) => b.updated - a.updated).slice(0, 6);
  $('#main').innerHTML = `
    <div class="top"><div><h1>${esc(greet)}</h1><div class="date">${now.getFullYear()}. ${pad(now.getMonth() + 1)}. ${pad(now.getDate())}. ${DOW[now.getDay()]}요일</div></div>
      <button class="iconbtn" id="bell" aria-label="알림" title="마감 알림">${svg('bell')}</button></div>
    <div class="docs">${TYPE_KEYS.map(k => `<button class="card" data-t="${k}" style="background:${TYPES[k].bg}"><div class="ic"><svg viewBox="0 0 24 24" fill="${TYPES[k].ic}" aria-hidden="true"><path d="${ICON[TYPES[k].icon]}"/></svg></div><b>${TYPES[k].name}</b><small>${TYPES[k].desc}</small></button>`).join('')}</div>
    <div class="banner"><div><b>${esc(bannerMsg)}</b><p>${bannerSub}</p><button class="btn d" id="cont">${last ? '이어서 작성하기' : '계획서 새로 쓰기'}</button></div>
      <svg width="130" height="90" viewBox="0 0 130 90" aria-hidden="true" style="flex:none"><rect x="30" y="14" width="64" height="72" rx="8" fill="#fff" transform="rotate(-6 62 50)"/><rect x="40" y="10" width="64" height="72" rx="8" fill="#FCE0E0"/><rect x="50" y="24" width="40" height="6" rx="3" fill="#F47F7F"/><rect x="50" y="38" width="30" height="6" rx="3" fill="#DDAAAA"/><circle cx="96" cy="66" r="18" fill="#F9CD5F"/><path d="m87 66 6 6 11-12" stroke="#52435F" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    <h2>최근·진행 중 문서 <a href="#/recent">더 보기 ›</a></h2>
    <div id="tbl">${docTable(recent, '아직 작성한 문서가 없습니다.<br>위 카드를 눌러 첫 문서를 만들어 보세요.<br><button class="btn sm" id="sample">예시 문서 3건 넣어보기</button>')}</div>`;
  $$('.card[data-t]').forEach(c => c.onclick = () => go('new/' + c.dataset.t));
  $('#cont').onclick = () => last ? go('doc/' + last.id) : go('new/plan');
  $('#bell').onclick = () => { const m = due.length ? due.map(d => `· ${docTitle(d)} (${daysLeft(d) < 0 ? Math.abs(daysLeft(d)) + '일 지남' : daysLeft(d) === 0 ? '오늘 마감' : 'D-' + daysLeft(d)})`).join('\n') : '7일 안에 마감되는 문서가 없습니다.'; alert('마감 알림\n\n' + m); };
  bindDocTable($('#tbl')); const sp = $('#sample'); if (sp) sp.onclick = addSamples;

  // 오른쪽 패널: 법령 검색 + 진행 현황
  const mon = docs.filter(d => { const t = new Date(d.created); return t.getFullYear() === now.getFullYear() && t.getMonth() === now.getMonth(); });
  const doneN = mon.filter(d => d.status === 'done').length, dueN = mon.filter(d => statusOf(d) === 'due').length, wipN = mon.filter(d => statusOf(d) === 'wip').length;
  const pct = mon.length ? Math.round(doneN / mon.length * 100) : 0;
  $('#right').innerHTML = `<h3>업무 도우미</h3>
    <div class="wcard"><h4 class="law-h">법령·조례 근거 검색</h4>
      <div class="search" role="search"><input id="lq" placeholder="예) 보조금, 개인정보" aria-label="법령 검색어"><button id="lgo">검색</button></div>
      <div id="lres"></div>
      <div class="lawnote">※ 시작용 예시 목록입니다. 사용 전 <a id="lweb" href="#" target="_blank" rel="noopener">국가법령정보센터</a>에서 현행 조문을 확인하세요.</div></div>
    <div class="wcard"><h4>이번 달 진행 현황</h4>
      <div class="row"><span>작성 완료율</span><span>${pct}%</span></div><div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
      <div class="stats"><span class="badge b-wip">작성중 ${wipN}</span><span class="badge b-done">완료 ${doneN}</span><span class="badge b-due">임박 ${dueN}</span></div></div>`;
  const drawLaws = () => {
    const q = $('#lq').value; const r = lawSearch(q);
    $('#lres').innerHTML = r.length ? r.slice(0, 5).map((l, i) => `<div class="res"><div><b>${esc(l.law)} ${esc(l.no)}</b><span>${esc(l.title)}</span></div><button class="ins" data-i="${i}">복사</button></div>`).join('') : `<div class="res"><span>검색 결과가 없습니다. 아래 링크에서 직접 찾아보세요.</span></div>`;
    $('#lweb').href = lawLink(q);
    $$('#lres .ins').forEach(b => b.onclick = () => copyText(lawText(r[+b.dataset.i])));
  };
  $('#lgo').onclick = drawLaws; $('#lq').addEventListener('input', drawLaws); $('#lq').addEventListener('keydown', e => { if (e.key === 'Enter') drawLaws(); });
  drawLaws();
}
function addSamples() {
  const mk = (type, fields, status, dl) => { const d = newDoc(type); Object.assign(d.fields, fields); d.status = status; d.deadline = dl; d.fresh = false; d.updated = Date.now() - Math.random() * 3e5; return d; };
  const plus = n => { const t = new Date(); t.setDate(t.getDate() + n); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; };
  mk('plan', { title: '2027년 시민참여예산 추진계획', purpose: '○ 시민이 직접 예산 편성 과정에 참여하는 제도를 운영하여 재정 민주주의를 실현하고자 함.', basis: '○ 「지방재정법」 제39조(예산 편성 과정 등에의 주민 참여)', period: '2027. 1. 4. ~ 10. 31.', place: '시청 대회의실 외', budget: '금 80,000천원', content: '□ 시민참여예산위원회 구성·운영\n○ 위원 50명 공개 모집 및 위촉\n― 분과별 월 1회 정기회의' }, 'wip', plus(2));
  mk('result', { title: '송년 시민음악회 결과보고', period: '2026. 12. 5.(금) 19:00', place: '시민문화회관', target: '시민 500명', host: '문화체육과', result: '□ 송년 시민음악회 개최\n○ 참석 인원 500명(목표 대비 125%)', budget: '○ 예산액: 금 30,000천원\n○ 집행액: 금 29,500천원' }, 'wip', plus(10));
  mk('draft', { org: '○○시', receiver: '내부결재', title: '청사 시설 점검 협조 요청', body: '1. 관련: 총무과-1234(2026. 12. 1.)\n2. 위 호와 관련하여 청사 시설 점검에 협조를 요청합니다.\n  가. 일시: 2026. 12. 15.(화) 14:00\n  나. 장소: 시청 3층 회의실', attach: '붙임  1. 점검 계획 1부.', sender: '○○시장' }, 'done', '');
  toast('예시 문서 3건을 넣었습니다. (예시 내용은 언제든 삭제할 수 있어요)'); render();
}

/* ───────── 작성 화면 ───────── */
let saveTimer; let lastTA = null;
function renderEditor(id) {
  const d = findDoc(id); if (!d) { toast('문서를 찾을 수 없습니다.', 'err'); go('home'); return; }
  const T = TYPES[d.type];
  const others = docs.filter(x => x.status !== 'done' || x.id === d.id).sort((p, q) => q.updated - p.updated);
  $('#main').innerHTML = `<div class="editor">
    <div class="ehead-top"><label class="switch">작성중인 문서
      <select id="switchDoc" aria-label="작성중인 다른 문서로 전환">${others.map(x => `<option value="${x.id}"${x.id === d.id ? ' selected' : ''}>[${TYPES[x.type].name}] ${esc(docTitle(x))}</option>`).join('')}</select></label></div>
    <div class="ehead"><div><div class="crumb">문서작성 › ${T.name}</div><h1><span id="htitle"></span><span id="hbadge"></span></h1></div>
      <div class="btns"><label class="dl">마감일 <input type="date" id="dl" value="${esc(d.deadline || '')}"></label>
        <button class="btn danger" id="bdel">삭제</button><button class="btn" id="bsave">임시저장</button><button class="btn" id="bdone"></button><button class="btn p" id="bexp">HWPX 내보내기</button></div></div>
    <div class="cols"><div class="form" id="form">${T.fields.map(f => fieldHtml(f, d.fields[f.k] || '')).join('')}</div>
      <div class="prev"><div class="paper" id="paper"></div></div></div></div>`;
  const upd = () => {
    $('#htitle').textContent = docTitle(d);
    const so = $('#switchDoc option:checked'); if (so) so.textContent = `[${T.name}] ${docTitle(d)}`; $('#hbadge').innerHTML = badge(statusOf(d));
    $('#bdone').textContent = d.status === 'done' ? '작성중으로 되돌리기' : '작성 완료';
    $('#paper').innerHTML = blocksHtml(buildBlocks(d));
  };
  const persist = () => { d.fresh = false; d.updated = Date.now(); clearTimeout(saveTimer); saveTimer = setTimeout(saveDocs, 250); };
  upd();
  $$('#form [data-k]').forEach(el => {
    const grow = () => { if (el.tagName === 'TEXTAREA') { el.style.height = 'auto'; el.style.height = Math.max(84, el.scrollHeight) + 'px'; } };
    el.addEventListener('input', () => { d.fields[el.dataset.k] = el.value; el.closest('.f').classList.remove('bad'); grow(); persist(); upd(); });
    if (el.tagName === 'TEXTAREA') {
      grow(); el.addEventListener('focus', () => { lastTA = el; });
      el.addEventListener('keydown', e => {   // Enter 시 앞 기호 자동 이어쓰기 (개조식 입력 편의)
        if (e.key !== 'Enter' || e.isComposing || el.dataset.plain) return;
        const v = el.value, pos = el.selectionStart, ls = v.lastIndexOf('\n', pos - 1) + 1, cur = v.slice(ls, pos);
        const m = cur.match(/^(\s*)([□○―※])\s/);
        if (m && cur.trim().length > 1) { e.preventDefault(); const ins = '\n' + m[1] + m[2] + ' '; el.setRangeText(ins, pos, el.selectionEnd, 'end'); el.dispatchEvent(new Event('input', { bubbles: true })); }
      });
    }
  });
  $$('#form .tool button').forEach(b => b.addEventListener('click', () => {
    const ta = b.closest('.ta').querySelector('textarea'); ta.focus();
    const v = ta.value, pos = ta.selectionStart, ls = v.lastIndexOf('\n', pos - 1) + 1; let le = v.indexOf('\n', pos); if (le < 0) le = v.length;
    const line = v.slice(ls, le).replace(/^(\s*)[□○―※-]\s?/, '$1');
    const sym = b.dataset.s; ta.setRangeText(sym + ' ' + line.replace(/^\s+/, ''), ls, le, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true }));
  }));
  $$('#form .law').forEach(b => b.addEventListener('click', () => openLawModal(b.dataset.law)));
  $('#switchDoc').addEventListener('change', e => { saveDocs(); go('doc/' + e.target.value); });
  $('#dl').addEventListener('change', e => { d.deadline = e.target.value; persist(); upd(); });
  $('#bdel').onclick = () => {
    const hasText = T.fields.some(f => (d.fields[f.k] || '').trim());
    if (confirm('이 문서를 삭제할까요?\n삭제하면 되돌릴 수 없습니다.\n\n' + docTitle(d))) { clearTimeout(saveTimer); docs = docs.filter(x => x.id !== d.id); saveDocs(); openDocId = null; toast('삭제했습니다.'); go('home'); }
  };
  $('#bsave').onclick = () => { d.fresh = false; d.updated = Date.now(); saveDocs(); toast('저장했습니다. (이 컴퓨터의 브라우저에 저장됨)'); };
  $('#bdone').onclick = () => { d.status = d.status === 'done' ? 'wip' : 'done'; d.fresh = false; d.updated = Date.now(); saveDocs(); upd(); toast(d.status === 'done' ? '작성 완료로 표시했습니다.' : '작성중으로 되돌렸습니다.'); };
  $('#bexp').onclick = async () => {
    const miss = T.fields.filter(f => f.req && !(d.fields[f.k] || '').trim());
    $$('#form .f').forEach(x => x.classList.remove('bad'));
    if (miss.length) { miss.forEach(f => $(`#form [data-f="${f.k}"]`).classList.add('bad')); toast('필수 항목을 입력해 주세요: ' + miss.map(f => f.l).join(', '), 'err'); const el = $(`#form [data-f="${miss[0].k}"]`); el.scrollIntoView({ block: 'center' }); return; }
    try {
      saveDocs();
      const blob = await window.buildHwpx(buildBlocks(d), docTitle(d));
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = docTitle(d).replace(/[\\/:*?"<>|]/g, '_').slice(0, 60) + '.hwpx';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('한글(HWPX) 파일을 내려받았습니다. 한글 프로그램에서 열어 확인하세요.');
    } catch (e) { console.error(e); toast('내보내기에 실패했습니다: ' + e.message, 'err'); }
  };
}
function fieldHtml(f, v) {
  const lbl = `<label>${esc(f.l)}${f.req ? '<em aria-label="필수">*</em>' : ''}${f.law ? `<button type="button" class="law" data-law="${f.k}">⚖ 법령 근거 삽입</button>` : ''}</label>`;
  let ctl;
  if (f.t === 'area') {
    const tool = f.plain ? '' : `<div class="tool">${[['□', '대제목'], ['○', '항목'], ['―', '세부'], ['※', '참고']].map(s => `<button type="button" data-s="${s[0]}">${s[0]} ${s[1]}</button>`).join('')}</div>`;
    ctl = `<div class="ta">${tool}<textarea data-k="${f.k}" ${f.plain ? 'data-plain="1"' : ''} rows="3" placeholder="${esc(f.ph || '')}">${esc(v)}</textarea></div>`;
  } else ctl = `<input class="in" data-k="${f.k}" value="${esc(v)}" placeholder="${esc(f.ph || '')}">`;
  return `<div class="f${f.half ? ' half' : ''}" data-f="${f.k}">${lbl}${ctl}<div class="err">필수 항목입니다.</div></div>`;
}
function openLawModal(targetKey) {
  openModal(`<h3>법령·조례 근거 삽입 <button class="close" aria-label="닫기">✕</button></h3>
    <div class="search"><input id="mq" placeholder="검색어 (예: 보조금, 계약, 개인정보)" aria-label="법령 검색어" autofocus><button id="mgo">검색</button></div>
    <div id="mres"></div>
    <div class="lawnote">※ 시작용 예시 목록입니다. 삽입 전 <a id="mweb" href="#" target="_blank" rel="noopener">국가법령정보센터</a>에서 현행 조문을 확인하세요. 소속 시청 조례는 설정에서 추가할 수 있습니다.</div>`, m => {
    const draw = () => {
      const q = $('#mq', m).value; const r = lawSearch(q);
      $('#mres', m).innerHTML = r.length ? r.map((l, i) => `<div class="res"><div><b>${esc(l.law)} ${esc(l.no)}</b><span>${esc(l.title)}</span></div><button class="ins" data-i="${i}">삽입</button></div>`).join('') : '<div class="res"><span>검색 결과가 없습니다.</span></div>';
      $('#mweb', m).href = lawLink(q);
      $$('.ins', m).forEach(b => b.onclick = () => {
        const ta = $(`#form [data-k="${targetKey}"]`) || lastTA; const t = lawText(r[+b.dataset.i]);
        if (ta) { const plain = ta.dataset.plain; const add = (plain ? '' : '○ ') + t; ta.value = ta.value.replace(/\s+$/, '') + (ta.value.trim() ? '\n' : '') + add; ta.dispatchEvent(new Event('input', { bubbles: true })); toast('근거를 삽입했습니다.'); closeModal(); } else copyText(t);
      });
    };
    $('#mgo', m).onclick = draw; $('#mq', m).addEventListener('input', draw); $('#mq', m).addEventListener('keydown', e => { if (e.key === 'Enter') draw(); });
    draw(); setTimeout(() => $('#mq', m).focus(), 30);
  });
}

/* ───────── 최근문서·즐겨찾기·도움말·설정 ───────── */
function renderRecent() {
  $('#main').innerHTML = `<div class="top"><div><h1>최근문서</h1><div class="date">작성한 모든 문서를 최근 수정 순으로 보여줍니다.</div></div></div>
    <div class="tools"><input class="in" id="rq" placeholder="문서 제목 검색" aria-label="문서 제목 검색"><select class="in" id="rt" aria-label="문서 종류"><option value="">모든 종류</option>${TYPE_KEYS.map(k => `<option value="${k}">${TYPES[k].name}</option>`).join('')}</select>
    <select class="in" id="rs" aria-label="상태"><option value="">모든 상태</option><option value="wip">작성중</option><option value="due">마감임박</option><option value="done">완료</option></select></div><div id="tbl"></div>`;
  const draw = () => {
    const q = $('#rq').value.trim().toLowerCase(), t = $('#rt').value, s = $('#rs').value;
    const list = docs.filter(d => (!q || docTitle(d).toLowerCase().includes(q)) && (!t || d.type === t) && (!s || statusOf(d) === s)).sort((a, b) => b.updated - a.updated);
    $('#tbl').innerHTML = docTable(list, docs.length ? '조건에 맞는 문서가 없습니다.' : '아직 작성한 문서가 없습니다.'); bindDocTable($('#tbl'));
  };
  ['input', 'change'].forEach(ev => $$('#rq,#rt,#rs').forEach(el => el.addEventListener(ev, draw))); draw();
}
function renderFav() {
  const list = docs.filter(d => d.fav).sort((a, b) => b.updated - a.updated);
  $('#main').innerHTML = `<div class="top"><div><h1>즐겨찾기</h1><div class="date">자주 쓰는 서식과 문서를 모아 봅니다.</div></div></div>
    <h2>즐겨찾는 서식 <span style="font-size:14px;color:var(--tx2);font-weight:400">★을 누르면 사이드바 하단에 바로가기로 고정됩니다.</span></h2>
    <div class="docs">${TYPE_KEYS.map(k => `<div class="card" style="background:${TYPES[k].bg}"><button class="star ${favTpl.includes(k) ? 'on' : ''}" data-s="${k}" aria-label="${TYPES[k].name} 즐겨찾기" aria-pressed="${favTpl.includes(k)}">★</button><div class="ic"><svg viewBox="0 0 24 24" fill="${TYPES[k].ic}" aria-hidden="true"><path d="${ICON[TYPES[k].icon]}"/></svg></div><b>${TYPES[k].name}</b><small>${TYPES[k].desc}</small><button class="btn sm" data-n="${k}" style="margin-top:10px;background:#fff">새로 쓰기</button></div>`).join('')}</div>
    <h2>즐겨찾는 문서</h2><div id="tbl">${docTable(list, '즐겨찾기한 문서가 없습니다.<br>문서 목록의 ⋯ 메뉴에서 ‘즐겨찾기’를 누르세요.')}</div>`;
  $$('.star').forEach(b => b.onclick = () => { const k = b.dataset.s; favTpl = favTpl.includes(k) ? favTpl.filter(x => x !== k) : favTpl.concat(k); LS.set('gm.favTpl', favTpl); render(); });
  $$('[data-n]').forEach(b => b.onclick = () => go('new/' + b.dataset.n));
  bindDocTable($('#tbl'));
}
function renderHelp() {
  $('#main').innerHTML = `<div class="top"><div><h1>도움말</h1><div class="date">처음 쓰는 분을 위한 사용 안내</div></div></div>
  <div class="help">
    <h3>1. 이렇게 사용하세요</h3>
    <ol><li><b>홈</b>에서 문서 종류 카드(계획서·결과보고서·기안용 공문·보도자료)를 누릅니다.</li>
      <li>왼쪽 입력폼을 위에서부터 채우면 오른쪽 미리보기에 공문서 서식으로 바로 반영됩니다.</li>
      <li>필요하면 <b>⚖ 법령 근거 삽입</b>으로 근거 조문을 넣습니다.</li>
      <li><b>HWPX 내보내기</b>를 누르면 한글 파일이 내려받아집니다. 한글에서 열어 최종 수정·결재 올리기를 하세요.</li></ol>
    <h3>2. 개조식 기호</h3>
    <div class="box"><p><b>□</b> 대제목 &nbsp; <b>○</b> 항목 &nbsp; <b>―</b> 세부 내용 &nbsp; <b>※</b> 참고<br>입력창 위의 기호 버튼을 누르거나 직접 입력하세요. 기호 줄에서 Enter를 누르면 같은 기호가 이어집니다. (맨 앞에 '-'를 쓰면 ―로 바뀝니다.)</p></div>
    <h3>3. 기안용 공문 작성 팁</h3>
    <ul><li>본문은 <b>1.</b>, <b>가.</b> 순으로 적고, 하위 항목은 앞에 공백 2칸씩 넣으면 들여쓰기가 됩니다.</li>
      <li>마지막 줄 뒤에 ‘끝.’ 표시가 자동으로 붙습니다. (붙임이 있으면 붙임 마지막 줄 뒤에 붙습니다.)</li></ul>
    <h3>4. 저장과 백업</h3>
    <ul><li>작성 내용은 입력 즉시 <b>이 컴퓨터의 이 브라우저</b>에 자동 저장됩니다. 다른 컴퓨터·브라우저에서는 보이지 않습니다.</li>
      <li>중요한 문서는 HWPX로 내보내 보관하고, <b>설정</b>에서 전체 백업 파일을 정기적으로 받아 두세요.</li>
      <li>브라우저 사용 기록·사이트 데이터를 삭제하면 저장된 문서가 지워질 수 있습니다.</li></ul>
    <h3>5. 알아두세요</h3>
    <ul><li>법령 목록은 시작용 예시입니다. 반드시 현행 조문을 확인한 뒤 사용하세요.</li>
      <li>HWPX는 기본 서식(함초롬바탕 15pt)으로 만들어집니다. 쪽 번호·결재란·직인 등은 한글에서 추가하세요.</li>
      <li>개인정보(주민등록번호 등)는 문서에 넣지 않는 것을 권장합니다.</li></ul>
  </div>`;
}
function renderSettings() {
  $('#main').innerHTML = `<div class="top"><div><h1>설정</h1><div class="date">입력한 소속 정보는 문서 서식에 자동으로 들어갑니다.</div></div></div>
  <div class="setgrid">
    <div class="f"><label>이름</label><input class="in" id="s-name" value="${esc(profile.name)}" placeholder="홍길동"></div>
    <div class="f"><label>직위</label><input class="in" id="s-rank" value="${esc(profile.rank)}" placeholder="주무관"></div>
    <div class="f"><label>기관명</label><input class="in" id="s-org" value="${esc(profile.org)}" placeholder="○○시"></div>
    <div class="f"><label>소속 부서</label><input class="in" id="s-dept" value="${esc(profile.dept)}" placeholder="기획예산과"></div>
    <div class="f wide"><label>우리 시 조례 추가 <span style="font-weight:400;color:var(--tx2)">(한 줄에 하나: 법령명 | 조항 | 조문 제목)</span></label>
      <div class="ta"><textarea id="s-laws" rows="4" placeholder="○○시 보조금 관리 조례 | 제5조 | 보조금의 교부 신청">${esc(customLaws.map(l => [l.law, l.no, l.title].join(' | ')).join('\n'))}</textarea></div></div>
    <div class="wide"><button class="btn p" id="s-save">저장</button></div>
    <div class="wide"><h2 style="margin-top:18px">데이터 관리</h2>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="s-exp">전체 백업 내려받기</button><button class="btn" id="s-imp">백업 불러오기</button><button class="btn danger" id="s-clr">모든 문서 삭제</button></div>
      <input type="file" id="s-file" accept="application/json,.json" hidden>
      <p class="lawnote" style="margin-top:10px">문서는 이 브라우저에만 저장됩니다. 컴퓨터를 바꾸거나 브라우저 데이터를 지우기 전에 백업하세요.</p></div></div>`;
  $('#s-save').onclick = () => {
    profile = { name: $('#s-name').value.trim(), rank: $('#s-rank').value.trim(), org: $('#s-org').value.trim(), dept: $('#s-dept').value.trim() }; saveProfile();
    customLaws = $('#s-laws').value.split(/\r?\n/).map(s => s.split('|').map(x => x.trim())).filter(a => a[0] && a[1]).map(a => ({ law: a[0], no: a[1], title: a[2] || '', kw: '' })); LS.set('gm.laws', customLaws);
    toast('설정을 저장했습니다.'); renderSide();
  };
  $('#s-exp').onclick = () => { const b = new Blob([JSON.stringify({ docs, profile, favTpl, customLaws }, null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); const t = new Date(); a.download = `공문서앱_백업_${t.getFullYear()}${pad(t.getMonth() + 1)}${pad(t.getDate())}.json`; document.body.appendChild(a); a.click(); a.remove(); };
  $('#s-imp').onclick = () => $('#s-file').click();
  $('#s-file').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const j = JSON.parse(r.result); if (!Array.isArray(j.docs)) throw new Error('형식이 올바르지 않습니다.'); const have = new Set(docs.map(d => d.id)); const add = j.docs.filter(d => d && d.id && TYPES[d.type] && d.fields && !have.has(d.id)); docs = add.concat(docs); saveDocs(); toast(`문서 ${add.length}건을 불러왔습니다.`); } catch (err) { toast('불러오지 못했습니다: ' + err.message, 'err'); } }; r.readAsText(f); };
  $('#s-clr').onclick = () => { if (confirm('저장된 모든 문서를 삭제할까요?\n되돌릴 수 없습니다.\n(필요하면 먼저 백업하세요)')) { docs = []; saveDocs(); toast('모든 문서를 삭제했습니다.'); } };
}

render();
})();
