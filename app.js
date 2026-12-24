import {
  DEFAULT_SONGS,
  FUN_CHALLENGES,
  GENRES,
  getGenreInfo,
  getToneLabel,
  getYouTubeKaraokeUrl,
  normalizeVietnamese,
} from './songs.js';
import { launchConfetti, sfx } from './sfx.js';

const STORAGE_KEY = 'xamle_karaoke_v2';

const AVATAR_PALETTE = [
  '#00c896',
  '#ff2e93',
  '#00b4d8',
  '#9b5de5',
  '#ff7b00',
  '#f15bb5',
  '#4361ee',
  '#e63946',
  '#06d6a0',
  '#ffbe0b',
];

const WHEEL_COLORS = [
  '#00a878',
  '#e6257c',
  '#008ec2',
  '#7b2cbf',
  '#f77f00',
  '#d90429',
  '#3a86ff',
  '#2ec4b6',
];

// Đội hình gốc XÀM LÊ kèm avatar ngộ nghĩnh
const CORE_CAST = [
  {
    key: 'quocanh',
    name: 'Quốc Anh',
    voice: 'nam',
    avatar: './avatars/quocanh.jpg',
    persona: '🎧 DJ Quẩy Hết Mình',
    color: '#00c896',
  },
  {
    key: 'le',
    name: 'Lê',
    voice: 'nu',
    avatar: './avatars/le.jpg',
    persona: '👑 Nữ Hoàng Mic Vàng',
    color: '#ff2e93',
  },
  {
    key: 'kimanh',
    name: 'Kim Anh',
    voice: 'nu',
    avatar: './avatars/kimanh.jpg',
    persona: '⭐ Idol Thả Tim',
    color: '#00b4d8',
  },
  {
    key: 'cuong',
    name: 'Cường',
    voice: 'nam',
    avatar: './avatars/cuong.jpg',
    persona: '🕺 Ông Hoàng Sân Khấu',
    color: '#9b5de5',
  },
];

function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function initials(name) {
  const parts = String(name || '?').trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function colorForIndex(i) {
  return AVATAR_PALETTE[i % AVATAR_PALETTE.length];
}

function findCoreMeta(name) {
  const norm = normalizeVietnamese(name);
  return CORE_CAST.find((c) => normalizeVietnamese(c.name) === norm) || null;
}

function avatarHtml(singer, sizeStyle = '') {
  const styleAttr = `background:${singer.color || '#ff2e93'};${sizeStyle}`;
  if (singer.avatar) {
    return `<span class="avatar-circle" style="${styleAttr}"><img src="${escapeHtml(singer.avatar)}" alt="${escapeHtml(
      singer.name
    )}" loading="eager" /></span>`;
  }
  return `<span class="avatar-circle" style="${styleAttr}">${escapeHtml(initials(singer.name))}</span>`;
}

// ==================== AVATAR IMAGE PRELOADER (FOR CANVAS WHEEL) ====================
const avatarImageCache = new Map();

function preloadAvatarImages() {
  const urls = new Set(CORE_CAST.map((c) => c.avatar));
  state.singers.forEach((s) => {
    if (s.avatar) urls.add(s.avatar);
  });
  urls.forEach((url) => {
    if (!url || avatarImageCache.has(url)) return;
    const img = new Image();
    img.onload = () => {
      avatarImageCache.set(url, img);
      if (activeTab === 'stage' && state.settings.visual === 'wheel') {
        drawWheel();
      }
    };
    img.src = url;
  });
}

// ==================== STATE ====================
function buildCoreSingers() {
  return CORE_CAST.map((c) => ({
    id: `core_${c.key}`,
    name: c.name,
    voice: c.voice,
    avatar: c.avatar,
    persona: c.persona,
    active: true,
    sungCount: 0,
    color: c.color,
  }));
}

function defaultState() {
  return {
    singers: buildCoreSingers(),
    isSampleSingers: false,
    mixWheelMigrated: true,
    customSongs: [],
    favIds: ['s001', 's009', 's091', 's261', 's472'],
    sungSongIds: [],
    nowPlaying: null,
    queue: [],
    history: [],
    settings: {
      mode: 'mix', // mix | solo | duet | group
      visual: 'wheel', // wheel | slot
      genre: 'all',
      fairPlay: true,
      noRepeat: true,
      matchTone: true,
      enableChallenge: false,
      sound: true,
    },
  };
}

let state = loadState();

// Transient UI state
let activeTab = 'stage';
let isSpinning = false;
let lockedSingers = null;
let lockedSong = null;
let currentResult = null;
let wheelAngle = 0;
let lightboxSingerId = null;

// Library filters
let libSearch = '';
let libGenre = 'all';
let libVisibleLimit = 80;
const libFlags = { hot: false, fav: false, unsung: false, duet: false };

// Assign Modal state
let assignContext = null;
let shareMode = 'room';

function hydrateSingerMeta(singer) {
  const meta = findCoreMeta(singer.name);
  if (!meta) return singer;
  return {
    ...singer,
    avatar: singer.avatar || meta.avatar,
    persona: singer.persona || meta.persona,
  };
}

function loadState() {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    const merged = {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(parsed.settings || {}) },
    };
    if (!parsed.mixWheelMigrated) {
      merged.settings.mode = 'mix';
      merged.mixWheelMigrated = true;
    }
    if (Array.isArray(merged.singers)) {
      merged.singers = merged.singers.map(hydrateSingerMeta);
    }
    return merged;
  } catch {
    return base;
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

function getAllSongs() {
  return [...state.customSongs, ...DEFAULT_SONGS];
}

function getActiveSingers() {
  return state.singers.filter((s) => s.active);
}

// ==================== URL ROOM SHARE ENCODE / DECODE ====================
function encodeBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(b64) {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function buildShareUrl(mode = 'room') {
  const base = `${window.location.origin}${window.location.pathname}`;
  if (mode === 'clean') return base;

  const payload = {
    s: state.singers.slice(0, 24).map((x) => [x.name, x.voice, x.active ? 1 : 0, x.sungCount]),
    c: state.customSongs.slice(0, 20).map((x) => [x.title, x.artist, x.genre, x.tone, x.duet ? 1 : 0]),
    q: state.queue.slice(0, 10).map((x) => [x.song.id, x.song.title, x.song.artist, x.singers.map((p) => p.name)]),
    np: state.nowPlaying
      ? [
          state.nowPlaying.song.id,
          state.nowPlaying.song.title,
          state.nowPlaying.song.artist,
          state.nowPlaying.singers.map((p) => p.name),
        ]
      : null,
  };
  const encoded = encodeBase64Url(JSON.stringify(payload));
  return `${base}#room=${encoded}`;
}

function tryImportSharedRoom() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#room=')) return false;
  try {
    const raw = decodeBase64Url(hash.slice(6));
    const data = JSON.parse(raw);
    if (Array.isArray(data.s) && data.s.length > 0) {
      state.singers = data.s.map((row, idx) => {
        const name = String(row[0] || 'Bạn').slice(0, 40);
        const core = findCoreMeta(name);
        return {
          id: core ? `core_${core.key}` : uid('sg'),
          name,
          voice: ['nam', 'nu', 'both'].includes(row[1]) ? row[1] : core?.voice || 'both',
          avatar: core?.avatar || null,
          persona: core?.persona || '',
          active: row[2] !== 0,
          sungCount: Number(row[3]) || 0,
          color: core?.color || colorForIndex(idx),
        };
      });
      state.isSampleSingers = false;
    }
    if (Array.isArray(data.c)) {
      const existingTitles = new Set(state.customSongs.map((x) => normalizeVietnamese(x.title)));
      data.c.forEach((row) => {
        const title = String(row[0] || '').trim();
        if (!title || existingTitles.has(normalizeVietnamese(title))) return;
        state.customSongs.push({
          id: uid('cs'),
          title,
          artist: String(row[1] || ''),
          genre: row[2] || 'custom',
          tone: row[3] || 'both',
          duet: Boolean(row[4]),
          hot: false,
          custom: true,
        });
      });
    }
    const allSongs = getAllSongs();
    const resolveSong = (row) =>
      allSongs.find((s) => s.id === row[0]) || {
        id: row[0] || uid('sh'),
        title: String(row[1] || 'Bài hát'),
        artist: String(row[2] || ''),
        genre: 'custom',
        tone: 'both',
        duet: false,
      };
    const resolveSingers = (names) =>
      (names || []).map((n, idx) => {
        const found = state.singers.find((s) => s.name === n);
        if (found) return found;
        const core = findCoreMeta(n);
        return {
          id: uid('ext'),
          name: String(n),
          voice: core?.voice || 'both',
          avatar: core?.avatar || null,
          persona: core?.persona || '',
          color: core?.color || colorForIndex(idx),
        };
      });

    if (Array.isArray(data.np)) {
      state.nowPlaying = {
        uid: uid('q'),
        song: resolveSong(data.np),
        singers: resolveSingers(data.np[3]),
        challenge: null,
        addedAt: Date.now(),
      };
    }
    if (Array.isArray(data.q)) {
      state.queue = data.q.map((row) => ({
        uid: uid('q'),
        song: resolveSong(row),
        singers: resolveSingers(row[3]),
        challenge: null,
        addedAt: Date.now(),
      }));
    }
    saveState();
    history.replaceState(null, '', window.location.pathname);
    return true;
  } catch {
    return false;
  }
}

// ==================== TOAST ====================
function showToast(msg, duration = 2600) {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all 0.2s ease';
    setTimeout(() => el.remove(), 220);
  }, duration);
}

// ==================== SELECTION LOGIC ====================
function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function selectSingers({ excludeIds = [], count = 1 } = {}) {
  const active = getActiveSingers();
  if (active.length === 0) return [];

  const chosen = [];
  let remaining = [...active];

  for (let i = 0; i < count; i++) {
    if (remaining.length === 0) break;
    let pool = remaining;

    if (excludeIds.length > 0 && remaining.length > 1) {
      const filtered = remaining.filter((s) => !excludeIds.includes(s.id));
      if (filtered.length > 0) pool = filtered;
    }

    if (state.settings.fairPlay) {
      const minCount = Math.min(...pool.map((s) => s.sungCount));
      pool = pool.filter((s) => s.sungCount === minCount);
    }

    const picked = pickRandom(pool);
    chosen.push(picked);
    remaining = remaining.filter((s) => s.id !== picked.id);
  }

  return chosen;
}

function getCandidateSongs({
  mode = state.settings.mode,
  genre = state.settings.genre,
  targetSingers = [],
  excludeSongId = null,
} = {}) {
  let pool = getAllSongs();

  if (genre === 'custom') {
    pool = pool.filter((s) => s.custom || s.genre === 'custom');
  } else if (genre !== 'all') {
    pool = pool.filter((s) => s.genre === genre);
  }

  if (pool.length === 0) {
    return { pool: getAllSongs(), note: 'Thể loại này chưa có bài — chọn từ toàn bộ kho!' };
  }

  let note = '';

  if (state.settings.noRepeat) {
    const blocked = new Set(state.sungSongIds);
    if (state.nowPlaying) blocked.add(state.nowPlaying.song.id);
    state.queue.forEach((q) => blocked.add(q.song.id));

    const fresh = pool.filter((s) => !blocked.has(s.id));
    if (fresh.length > 0) {
      pool = fresh;
    } else {
      note = 'Đã hát hết bài nhóm này — mở lại toàn bộ bài trong thể loại!';
    }
  }

  if (mode === 'duet') {
    const duets = pool.filter((s) => s.duet);
    if (duets.length > 0) pool = duets;
  }

  if (mode === 'group') {
    const party = pool.filter((s) => s.duet || s.genre === 'quay' || s.genre === 'songca' || s.hot);
    if (party.length > 0) pool = party;
  }

  if (state.settings.matchTone && mode === 'solo' && targetSingers.length === 1) {
    const v = targetSingers[0].voice;
    if (v === 'nam' || v === 'nu') {
      const matched = pool.filter((s) => s.tone === v || s.tone === 'both');
      if (matched.length > 0) pool = matched;
    }
  }

  if (excludeSongId && pool.length > 1) {
    const withoutPrev = pool.filter((s) => s.id !== excludeSongId);
    if (withoutPrev.length > 0) pool = withoutPrev;
  }

  return { pool, note };
}

// ==================== WHEEL SLICES BUILDER & CANVAS RENDERER ====================
function getWheelSlices() {
  const active = getActiveSingers();
  const mode = state.settings.mode;
  if (mode === 'group' || active.length === 0) return [];

  const soloSlices = active.map((s, idx) => ({
    kind: 'solo',
    id: s.id,
    name: s.name,
    singer: s,
    color: s.color || WHEEL_COLORS[idx % WHEEL_COLORS.length],
  }));

  if (mode !== 'mix') return soloSlices;

  // In 'mix' mode: interleave special "Song ca" & "Tập thể" slices symmetrically on the wheel!
  const slices = [...soloSlices];
  const groupSlice = {
    kind: 'group',
    id: '__group__',
    name: 'Tập thể',
    sub: 'Cả bàn!',
    emoji: '🔥',
    color: '#d9046c',
    colorEnd: '#7b2cbf',
  };

  if (active.length >= 2) {
    const duetSlice = {
      kind: 'duet',
      id: '__duet__',
      name: 'Song ca',
      sub: '2 người',
      emoji: '👫',
      color: '#ff8800',
      colorEnd: '#e63946',
    };
    const midIdx = Math.ceil(slices.length / 2);
    slices.splice(midIdx, 0, duetSlice);
  }
  slices.push(groupSlice);
  return slices;
}

function drawWheel() {
  const canvas = document.getElementById('wheel-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const displaySize = canvas.clientWidth || 310;
  const targetPx = Math.round(displaySize * dpr);

  if (canvas.width !== targetPx || canvas.height !== targetPx) {
    canvas.width = targetPx;
    canvas.height = targetPx;
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  const cx = displaySize / 2;
  const cy = displaySize / 2;
  const radius = displaySize / 2 - 6;

  ctx.clearRect(0, 0, displaySize, displaySize);

  const active = getActiveSingers();
  const mode = state.settings.mode;

  if (mode === 'group') {
    const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, radius);
    grad.addColorStop(0, '#ff2e93');
    grad.addColorStop(0.55, '#7209b7');
    grad.addColorStop(1, '#00b4d8');
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.font = '900 17px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🔥 CẢ NHÓM XÀM LÊ HÁT!', cx, cy - 54);
    ctx.font = '600 13px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.fillText('Nhấn QUAY để chọn bài quẩy', cx, cy + 58);
    ctx.restore();
    return;
  }

  if (active.length === 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#181833';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.stroke();

    ctx.fillStyle = '#8b92b5';
    ctx.font = '700 14px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Thêm thành viên để quay!', cx, cy - 54);
    ctx.restore();
    return;
  }

  const slices = getWheelSlices();
  const n = slices.length;
  const slice = (Math.PI * 2) / n;

  for (let i = 0; i < n; i++) {
    const start = wheelAngle + i * slice;
    const end = start + slice;
    const mid = start + slice / 2;
    const item = slices[i];
    const isLockedThis =
      lockedSingers && item.kind === 'solo' && lockedSingers.some((ls) => ls.id === item.singer.id);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();

    if (item.colorEnd) {
      const spGrad = ctx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, radius);
      spGrad.addColorStop(0, item.color);
      spGrad.addColorStop(1, item.colorEnd);
      ctx.fillStyle = spGrad;
    } else {
      ctx.fillStyle = item.color;
    }
    ctx.fill();

    // Subtle radial sheen
    const sheen = ctx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, radius);
    sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.2)');
    ctx.fillStyle = sheen;
    ctx.fill();

    if (lockedSingers && !isLockedThis) {
      ctx.fillStyle = 'rgba(8, 8, 18, 0.62)';
      ctx.fill();
    }

    ctx.lineWidth = item.kind !== 'solo' ? 3 : 2.2;
    ctx.strokeStyle = item.kind !== 'solo' ? 'rgba(255, 209, 102, 0.85)' : 'rgba(10, 10, 24, 0.72)';
    ctx.stroke();

    if (item.kind !== 'solo') {
      // Special Party Slice: Song ca / Tập thể
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(mid + Math.PI / 2);

      const badgeDist = radius * (n <= 6 ? 0.56 : 0.58);
      const maxChordHalf = badgeDist * Math.sin(slice / 2) * 0.78;
      const badgeR = Math.max(15, Math.min(radius * (n <= 6 ? 0.185 : 0.145), maxChordHalf));

      // Bold gold-trimmed title near outer rim
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff5cc';
      const fontSize = n <= 6 ? 13 : n <= 8 ? 11.5 : 10;
      ctx.font = `900 ${fontSize}px "Be Vietnam Pro", sans-serif`;
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 5;
      ctx.fillText(item.name.toUpperCase(), 0, -(radius * 0.855));
      ctx.shadowBlur = 0;

      // Glowing circular medallion with emoji
      ctx.beginPath();
      ctx.arc(0, -badgeDist, badgeR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(12, 10, 28, 0.52)';
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = '#ffd166';
      ctx.stroke();

      ctx.font = `${Math.round(badgeR * 1.05)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
      ctx.fillText(item.emoji, 0, -badgeDist + 1);

      if (n <= 6) {
        ctx.font = '800 9.5px "Be Vietnam Pro", sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.fillText(item.sub, 0, -(badgeDist - badgeR - 9));
      }

      ctx.restore();
      continue;
    }

    const singer = item.singer;
    const img = singer.avatar ? avatarImageCache.get(singer.avatar) : null;

    if (img && n <= 10) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(mid + Math.PI / 2);

      const imgDist = radius * (n <= 4 ? 0.54 : 0.57);
      const maxChordHalf = imgDist * Math.sin(slice / 2) * 0.8;
      const imgR = Math.max(15, Math.min(radius * (n <= 4 ? 0.23 : n <= 6 ? 0.195 : 0.155), maxChordHalf));

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      const fontSize = n <= 4 ? 14 : n <= 6 ? 12.5 : 10.5;
      ctx.font = `900 ${fontSize}px "Be Vietnam Pro", sans-serif`;
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 5;
      const maxChars = n <= 6 ? 11 : 9;
      const label = singer.name.length > maxChars ? singer.name.slice(0, maxChars - 1) + '…' : singer.name;
      ctx.fillText(label, 0, -(radius * 0.855));
      ctx.shadowBlur = 0;

      ctx.save();
      ctx.beginPath();
      ctx.arc(0, -imgDist, imgR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, -imgR, -imgDist - imgR, imgR * 2, imgR * 2);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(0, -imgDist, imgR, 0, Math.PI * 2);
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 6;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(mid);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      const fontSize = n > 10 ? 11 : n > 7 ? 12 : 14;
      ctx.font = `800 ${fontSize}px "Be Vietnam Pro", sans-serif`;
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 4;

      const maxChars = n > 9 ? 10 : 12;
      const label = singer.name.length > maxChars ? singer.name.slice(0, maxChars - 1) + '…' : singer.name;
      ctx.fillText(label, radius - 16, 0);
      ctx.restore();
    }
  }

  // Outer glowing rim & pegs
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.stroke();

  for (let i = 0; i < n; i++) {
    const a = wheelAngle + i * slice;
    const px = cx + Math.cos(a) * (radius - 2);
    const py = cy + Math.sin(a) * (radius - 2);
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166';
    ctx.fill();
  }

  ctx.restore();
}

function getSliceIndexAtPointer(angle, count) {
  if (count <= 0) return -1;
  const twoPi = Math.PI * 2;
  const slice = twoPi / count;
  const rel = (((-Math.PI / 2 - angle) % twoPi) + twoPi) % twoPi;
  return Math.floor(rel / slice) % count;
}

// ==================== SPIN ANIMATION ENGINE ====================
function startSpin({ reroll = 'both' } = {}) {
  if (isSpinning) return;

  const mode = state.settings.mode;
  const active = getActiveSingers();

  if (mode !== 'group') {
    const need = mode === 'duet' ? 2 : 1;
    if (active.length < need && !lockedSingers) {
      showToast(
        need === 2
          ? 'Chế độ Song ca cần ít nhất 2 thành viên đang tham gia!'
          : 'Hãy thêm ít nhất 1 thành viên ở mục Hội Bạn nhé!'
      );
      switchTab('singers');
      return;
    }
  }

  if (reroll === 'song' && lockedSong) {
    lockedSong = null;
    renderStageControls();
  }
  if (reroll === 'singer' && lockedSingers) {
    lockedSingers = null;
    renderStageControls();
  }

  // 1. Decide target singers, resolvedMode ('solo' | 'duet' | 'group') & target wheel slice!
  const wheelSlices = getWheelSlices();
  let resolvedMode = mode === 'mix' ? 'solo' : mode;
  let targetWheelSliceIdx = 0;
  let chosenSingers = [];

  const spinSinger =
    mode !== 'group' &&
    reroll !== 'song' &&
    !(lockedSingers && reroll !== 'singer');

  const groupEntry = [
    { id: 'group', name: 'Cả đội XÀM LÊ 🔥', voice: 'both', color: '#ff2e93', persona: '🎤 Tập thể cùng hát!' },
  ];

  if (mode === 'group') {
    resolvedMode = 'group';
    chosenSingers = groupEntry;
  } else if (!spinSinger) {
    if (reroll === 'song' && currentResult && currentResult.singers.length > 0) {
      chosenSingers = currentResult.singers;
      resolvedMode = currentResult.mode || (chosenSingers.length === 2 ? 'duet' : 'solo');
    } else if (lockedSingers) {
      chosenSingers = lockedSingers;
      resolvedMode = lockedSingers.length >= 2 ? 'duet' : 'solo';
    } else {
      chosenSingers = selectSingers({ count: mode === 'duet' ? 2 : 1 });
      resolvedMode = mode === 'duet' ? 'duet' : 'solo';
    }
  } else if (mode === 'mix' && wheelSlices.length > 0) {
    const prevSliceId =
      reroll === 'singer' && currentResult
        ? currentResult.mode === 'group'
          ? '__group__'
          : currentResult.mode === 'duet'
            ? '__duet__'
            : currentResult.singers[0]?.id
        : null;

    let slicePool = wheelSlices;
    if (prevSliceId && wheelSlices.length > 1) {
      const alt = wheelSlices.filter((sl) => sl.id !== prevSliceId);
      if (alt.length > 0) slicePool = alt;
    }

    const rolled = pickRandom(slicePool);
    if (rolled.kind === 'group') {
      resolvedMode = 'group';
      chosenSingers = groupEntry;
      targetWheelSliceIdx = wheelSlices.findIndex((sl) => sl.kind === 'group');
    } else if (rolled.kind === 'duet') {
      resolvedMode = 'duet';
      const prevIds = reroll === 'singer' && currentResult ? currentResult.singers.map((s) => s.id) : [];
      chosenSingers = selectSingers({ excludeIds: prevIds, count: 2 });
      targetWheelSliceIdx = wheelSlices.findIndex((sl) => sl.kind === 'duet');
    } else {
      resolvedMode = 'solo';
      const prevIds =
        reroll === 'singer' && currentResult && currentResult.mode === 'solo'
          ? currentResult.singers.map((s) => s.id)
          : [];
      chosenSingers = selectSingers({ excludeIds: prevIds, count: 1 });
      targetWheelSliceIdx = Math.max(
        0,
        wheelSlices.findIndex((sl) => sl.kind === 'solo' && sl.id === chosenSingers[0].id)
      );
    }
  } else {
    resolvedMode = mode === 'duet' ? 'duet' : 'solo';
    const prevIds =
      reroll === 'singer' && currentResult ? currentResult.singers.map((s) => s.id) : [];
    chosenSingers = selectSingers({
      excludeIds: prevIds,
      count: resolvedMode === 'duet' ? 2 : 1,
    });
    targetWheelSliceIdx = Math.max(
      0,
      wheelSlices.findIndex((sl) => sl.kind === 'solo' && sl.id === chosenSingers[0].id)
    );
  }

  // 2. Decide target song (matches resolvedMode so Song ca -> duet songs, Tập thể -> party songs!)
  const spinSong = reroll !== 'singer' && !(lockedSong && reroll !== 'song');
  let chosenSong = null;
  let candidatePool = getAllSongs();
  let poolNote = '';

  if (!spinSong) {
    if (reroll === 'singer' && currentResult) {
      chosenSong = currentResult.song;
    } else if (lockedSong) {
      chosenSong = lockedSong;
    }
  }

  if (!chosenSong) {
    const prevSongId = currentResult ? currentResult.song.id : null;
    const res = getCandidateSongs({
      mode: resolvedMode,
      genre: state.settings.genre,
      targetSingers: chosenSingers,
      excludeSongId: prevSongId,
    });
    candidatePool = res.pool;
    poolNote = res.note;
    chosenSong = pickRandom(candidatePool);
  }

  const chosenChallenge = state.settings.enableChallenge ? pickRandom(FUN_CHALLENGES) : null;

  // 3. Animate!
  isSpinning = true;
  sfx.ensureCtx();
  updateSpinButtonsUI();

  const useWheel = state.settings.visual === 'wheel' && mode !== 'group';
  const duration = reroll === 'both' ? 2900 : 1850;
  const startTime = performance.now();

  const pointerEl = document.getElementById('wheel-pointer');
  const wheelSongBox = document.getElementById('wheel-song-box');
  const slotSingerBox = document.getElementById('slot-singer-box');
  const slotSongBox = document.getElementById('slot-song-box');

  wheelSongBox.classList.remove('landed');
  slotSingerBox.classList.remove('landed');
  slotSongBox.classList.remove('landed');
  if (spinSong) {
    wheelSongBox.classList.add('spinning');
    slotSongBox.classList.add('spinning');
  }
  if (spinSinger) {
    slotSingerBox.classList.add('spinning');
  }

  const sliceCount = wheelSlices.length;
  const startWheelAngle = wheelAngle;
  let targetWheelAngle = wheelAngle;
  if (useWheel && spinSinger && sliceCount > 0) {
    const twoPi = Math.PI * 2;
    const slice = twoPi / sliceCount;
    const jitter = (Math.random() - 0.5) * 0.42;
    const desiredMod =
      (((-Math.PI / 2 - (targetWheelSliceIdx + 0.5 + jitter) * slice) % twoPi) + twoPi) % twoPi;
    const curMod = ((startWheelAngle % twoPi) + twoPi) % twoPi;
    let delta = desiredMod - curMod;
    if (delta <= 0.05) delta += twoPi;
    const fullTurns = (reroll === 'both' ? 5 : 3) * twoPi;
    targetWheelAngle = startWheelAngle + fullTurns + delta;
  }

  let lastWheelIdx = getSliceIndexAtPointer(wheelAngle, sliceCount);
  let lastReelStep = -1;

  function animate(now) {
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / duration);
    const eased = 1 - Math.pow(1 - t, 3.8);

    if (useWheel && spinSinger) {
      wheelAngle = startWheelAngle + (targetWheelAngle - startWheelAngle) * eased;
      drawWheel();
      const idx = getSliceIndexAtPointer(wheelAngle, sliceCount);
      if (idx !== lastWheelIdx) {
        lastWheelIdx = idx;
        sfx.playTick(540 + (1 - t) * 280);
        pointerEl.classList.add('tick');
        setTimeout(() => pointerEl.classList.remove('tick'), 65);
      }
    }

    const totalSteps = reroll === 'both' ? 28 : 16;
    const step = Math.floor(eased * totalSteps);
    if (step !== lastReelStep && t < 1) {
      lastReelStep = step;
      if (!useWheel || !spinSinger) {
        sfx.playTick(520 + (1 - t) * 260);
      }
      if (spinSong) {
        renderSongReels(pickRandom(candidatePool));
      }
      if (spinSinger && !useWheel && active.length > 0) {
        if (mode === 'mix') {
          const previewSl = pickRandom(wheelSlices);
          if (previewSl.kind === 'group') {
            renderSingerSlotReel(groupEntry);
          } else if (previewSl.kind === 'duet' && active.length >= 2) {
            renderSingerSlotReel([pickRandom(active), pickRandom(active)]);
          } else {
            renderSingerSlotReel([previewSl.singer || pickRandom(active)]);
          }
        } else {
          const previewSingers =
            mode === 'duet' && active.length >= 2
              ? [pickRandom(active), pickRandom(active)]
              : [pickRandom(active)];
          renderSingerSlotReel(previewSingers);
        }
      }
    }

    if (t < 1) {
      requestAnimationFrame(animate);
    } else {
      if (useWheel && spinSinger) {
        wheelAngle = targetWheelAngle;
        drawWheel();
      }
      isSpinning = false;
      wheelSongBox.classList.remove('spinning');
      slotSingerBox.classList.remove('spinning');
      slotSongBox.classList.remove('spinning');
      wheelSongBox.classList.add('landed');
      slotSingerBox.classList.add('landed');
      slotSongBox.classList.add('landed');

      currentResult = {
        singers: chosenSingers,
        song: chosenSong,
        challenge: chosenChallenge,
        mode: resolvedMode,
        addedToQueue: false,
      };

      renderSongReels(chosenSong);
      renderSingerSlotReel(chosenSingers);
      renderResultCard();
      updateSpinButtonsUI();

      sfx.playFanfare();
      launchConfetti(72);
      if (poolNote) showToast(poolNote, 3200);

      if (window.innerWidth <= 760) {
        setTimeout(() => {
          document.getElementById('result-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 120);
      }
    }
  }

  requestAnimationFrame(animate);
}

// ==================== RENDER STAGE ELEMENTS ====================
function renderCastStrip() {
  const strip = document.getElementById('stage-cast-strip');
  if (!strip) return;
  if (state.singers.length === 0) {
    strip.classList.add('hidden');
    return;
  }
  strip.classList.remove('hidden');
  strip.style.gridTemplateColumns = `repeat(${Math.min(state.singers.length, 4)}, minmax(0, 1fr))`;

  strip.innerHTML = state.singers
    .slice(0, 8)
    .map((s) => {
      const isLocked = lockedSingers && lockedSingers.some((ls) => ls.id === s.id);
      return `
      <button class="cast-pill ${s.active ? '' : 'paused'} ${isLocked ? 'locked' : ''}" data-cast-id="${s.id}" title="Bấm xem ảnh hoặc quay bài cho ${escapeHtml(
        s.name
      )}">
        <div class="cast-avatar-ring">
          ${avatarHtml(s)}
          <span class="cast-count-badge">${s.sungCount}</span>
        </div>
        <div class="cast-name">${escapeHtml(s.name)}</div>
        ${s.persona ? `<div class="cast-title">${escapeHtml(s.persona)}</div>` : ''}
      </button>`;
    })
    .join('');
}

function renderSongReels(song) {
  const html = song
    ? `<div class="reel-main-title">${escapeHtml(song.title)}</div>
       <div class="reel-sub-title">${escapeHtml(song.artist || 'Karaoke Beat')}</div>`
    : `<div class="reel-placeholder">Nhấn <strong>QUAY NGAY</strong> để gọi tên ca sĩ XÀM LÊ!</div>`;

  const meta = song
    ? (() => {
        const g = getGenreInfo(song.genre);
        return `
          <span class="tag">${g.emoji} ${escapeHtml(g.label)}</span>
          <span class="tag tag-tone">🎙️ ${getToneLabel(song.tone)}</span>
          ${song.duet ? '<span class="tag tag-duet">👫 Song ca</span>' : ''}
        `;
      })()
    : '';

  document.getElementById('wheel-song-display').innerHTML = html;
  document.getElementById('wheel-song-meta').innerHTML = meta;
  document.getElementById('slot-song-display').innerHTML = html;
  document.getElementById('slot-song-meta').innerHTML = meta;
}

function renderSingerSlotReel(singers) {
  const disp = document.getElementById('slot-singer-display');
  const meta = document.getElementById('slot-singer-meta');
  if (!singers || singers.length === 0) {
    disp.innerHTML = `<div class="reel-placeholder">Ai sẽ lên mic?</div>`;
    meta.innerHTML = '';
    return;
  }

  const cardsHtml = singers
    .map(
      (s) => `
      <div style="display:flex;flex-direction:column;align-items:center;">
        <div class="slot-avatar-wrap">${avatarHtml(s)}</div>
        <div class="reel-main-title" style="font-size:1.18rem;">${escapeHtml(s.name)}</div>
        ${s.persona ? `<div style="font-size:0.74rem;color:var(--gold);font-weight:700;">${escapeHtml(s.persona)}</div>` : ''}
      </div>`
    )
    .join('<span style="color:var(--gold);font-weight:900;font-size:1.2rem;margin:0 8px;">&amp;</span>');

  disp.innerHTML = `<div style="display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:6px;">${cardsHtml}</div>`;
  const counts = singers
    .filter((s) => s.id !== 'group')
    .map((s) => `<span class="tag">🎤 ${escapeHtml(s.name)}: ${s.sungCount || 0} bài</span>`)
    .join('');
  meta.innerHTML = counts;
}

function renderResultCard() {
  const card = document.getElementById('result-card');
  if (!currentResult) {
    card.classList.add('hidden');
    return;
  }

  card.classList.remove('hidden');
  card.style.animation = 'none';
  void card.offsetWidth;
  card.style.animation = '';

  const { singers, song, challenge, addedToQueue, mode: resMode } = currentResult;
  const g = getGenreInfo(song.genre);

  const badgeEl = card.querySelector('.result-badge');
  badgeEl.classList.remove('badge-duet', 'badge-group');
  if (resMode === 'group') {
    badgeEl.textContent = '🔥 KÈO TẬP THỂ — CẢ BÀN QUẨY LÊN!';
    badgeEl.classList.add('badge-group');
  } else if (resMode === 'duet') {
    badgeEl.textContent = '👫 KÈO SONG CA ĐẶC BIỆT!';
    badgeEl.classList.add('badge-duet');
  } else {
    badgeEl.textContent = '🎉 TỚI LƯỢT LÊN MIC!';
  }

  if (resMode === 'group') {
    const activeAll = getActiveSingers();
    document.getElementById('result-singers').innerHTML = `
      <div class="result-group-cluster">
        <div class="result-group-avatars">
          ${activeAll.map((s) => avatarHtml(s)).join('')}
        </div>
        <div class="result-singer-name">🔥 Cả đội XÀM LÊ cùng hát!</div>
        <div class="result-singer-persona">${escapeHtml(activeAll.map((s) => s.name).join(' · '))}</div>
      </div>`;
  } else {
    document.getElementById('result-singers').innerHTML = singers
      .map(
        (s) => `
      <div class="result-singer-card">
        <div class="result-avatar-halo" data-zoom-singer="${escapeHtml(s.id)}">
          ${avatarHtml(s)}
        </div>
        <div class="result-singer-name">${escapeHtml(s.name)}</div>
        ${s.persona ? `<div class="result-singer-persona">${escapeHtml(s.persona)}</div>` : ''}
      </div>`
      )
      .join(resMode === 'duet' ? '<span style="font-size:1.5rem;font-weight:900;color:var(--gold);align-self:center;">&amp;</span>' : '');
  }

  document.getElementById('result-song-title').textContent = song.title;
  document.getElementById('result-song-artist').textContent = song.artist || 'Karaoke';
  document.getElementById('result-tags').innerHTML = `
    <span class="tag">${g.emoji} ${escapeHtml(g.label)}</span>
    <span class="tag tag-tone">🎙️ ${getToneLabel(song.tone)}</span>
    ${song.hot ? '<span class="tag tag-hot">🔥 Hit Quốc Dân</span>' : ''}
    ${song.duet ? '<span class="tag tag-duet">👫 Song ca</span>' : ''}
  `;

  const chBox = document.getElementById('result-challenge');
  if (challenge) {
    chBox.classList.remove('hidden');
    document.getElementById('result-challenge-text').textContent = challenge;
  } else {
    chBox.classList.add('hidden');
  }

  document.getElementById('btn-yt-beat').href = getYouTubeKaraokeUrl(song);

  const addBtn = document.getElementById('btn-add-queue');
  if (addedToQueue) {
    addBtn.textContent = '✅ Đã lên hàng chờ!';
    addBtn.disabled = true;
    addBtn.style.opacity = '0.7';
  } else {
    addBtn.textContent = state.nowPlaying ? '➕ Thêm vào Hàng Chờ' : '🎤 Lên Mic Ngay!';
    addBtn.disabled = false;
    addBtn.style.opacity = '1';
  }

  document.getElementById('btn-reroll-singer').classList.toggle('hidden', state.settings.mode === 'group');
}

function updateSpinButtonsUI() {
  const btn = document.getElementById('btn-spin');
  const label = document.getElementById('btn-spin-label');
  const centerBtn = document.getElementById('btn-wheel-center');
  btn.disabled = isSpinning;
  centerBtn.disabled = isSpinning;

  if (isSpinning) {
    label.textContent = 'ĐANG QUAY XÀM LÊ...';
  } else if (lockedSingers && !lockedSong) {
    label.textContent = `QUAY BÀI CHO ${lockedSingers.map((s) => s.name).join(' & ').toUpperCase()}!`;
  } else if (lockedSong && !lockedSingers && state.settings.mode !== 'group') {
    label.textContent = 'QUAY NGƯỜI HÁT BÀI NÀY!';
  } else if (state.settings.mode === 'group') {
    label.textContent = 'QUAY BÀI TẬP THỂ CẢ NHÓM HÁT!';
  } else if (state.settings.mode === 'duet') {
    label.textContent = 'QUAY CẶP SONG CA & BÀI HÁT!';
  } else if (state.settings.mode === 'mix') {
    label.textContent = 'QUAY VÒNG MAY MẮN XÀM LÊ!';
  } else {
    label.textContent = 'QUAY CHỌN NGAY!';
  }
}

function renderStageControls() {
  document.querySelectorAll('[data-mode]').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === state.settings.mode);
  });

  document.querySelectorAll('[data-visual]').forEach((b) => {
    b.classList.toggle('active', b.dataset.visual === state.settings.visual);
  });

  const showWheel = state.settings.visual === 'wheel' && state.settings.mode !== 'group';
  document.getElementById('view-wheel').classList.toggle('hidden', !showWheel);
  document.getElementById('view-slot').classList.toggle('hidden', showWheel);

  const genreStrip = document.getElementById('stage-genre-strip');
  genreStrip.innerHTML = GENRES.map(
    (g) =>
      `<button class="genre-chip ${state.settings.genre === g.id ? 'active' : ''}" data-stage-genre="${g.id}">
        ${g.emoji} ${escapeHtml(g.label)}
      </button>`
  ).join('');

  document.getElementById('opt-fairplay').classList.toggle('active', state.settings.fairPlay);
  document.getElementById('opt-norepeat').classList.toggle('active', state.settings.noRepeat);
  document.getElementById('opt-matchtone').classList.toggle('active', state.settings.matchTone);
  document.getElementById('opt-challenge').classList.toggle('active', state.settings.enableChallenge);

  const lockSingerWheel = document.getElementById('btn-lock-singer-wheel');
  const lockSingerSlot = document.getElementById('btn-lock-singer-slot');
  const lockSongWheel = document.getElementById('btn-lock-song-wheel');
  const lockSongSlot = document.getElementById('btn-lock-song-slot');

  if (lockedSingers) {
    const names = lockedSingers.map((s) => s.name).join(' & ');
    lockSingerWheel.textContent = `🔒 Đã khóa: ${names} (Bấm mở)`;
    lockSingerWheel.classList.add('locked');
    lockSingerSlot.textContent = '🔒';
    lockSingerSlot.classList.add('locked');
    document.getElementById('slot-singer-box').classList.add('locked');
    renderSingerSlotReel(lockedSingers);
  } else {
    lockSingerWheel.textContent = '🔓 Chọn cố định người hát';
    lockSingerWheel.classList.remove('locked');
    lockSingerSlot.textContent = '🔓';
    lockSingerSlot.classList.remove('locked');
    document.getElementById('slot-singer-box').classList.remove('locked');
  }

  if (lockedSong) {
    lockSongWheel.textContent = '🔒';
    lockSongWheel.classList.add('locked');
    lockSongSlot.textContent = '🔒';
    lockSongSlot.classList.add('locked');
    document.getElementById('wheel-song-box').classList.add('locked');
    document.getElementById('slot-song-box').classList.add('locked');
    renderSongReels(lockedSong);
  } else {
    lockSongWheel.textContent = '🔓';
    lockSongWheel.classList.remove('locked');
    lockSongSlot.textContent = '🔓';
    lockSongSlot.classList.remove('locked');
    document.getElementById('wheel-song-box').classList.remove('locked');
    document.getElementById('slot-song-box').classList.remove('locked');
  }

  renderCastStrip();

  const active = getActiveSingers();
  const warn = document.getElementById('stage-singer-warning');
  const warnText = document.getElementById('stage-warning-text');
  if (state.settings.mode !== 'group' && active.length === 0) {
    warn.classList.remove('hidden');
    warnText.textContent = 'Chưa có thành viên nào đang tham gia!';
  } else if (state.settings.mode === 'duet' && active.length < 2) {
    warn.classList.remove('hidden');
    warnText.textContent = 'Chế độ Song ca cần ít nhất 2 thành viên đang tham gia.';
  } else {
    warn.classList.add('hidden');
  }

  const { pool } = getCandidateSongs({ mode: state.settings.mode, genre: state.settings.genre });
  const mixTag = state.settings.mode === 'mix' ? ' + 👫 Song ca + 🔥 Tập thể' : '';
  document.getElementById('stage-pool-summary').textContent =
    `👥 ${active.length} ca sĩ${mixTag} · 🎵 ${pool.length} bài phù hợp`;

  const npBar = document.getElementById('stage-now-playing');
  if (state.nowPlaying) {
    npBar.classList.remove('hidden');
    const names = state.nowPlaying.singers.map((s) => s.name).join(' & ');
    document.getElementById('stage-np-text').textContent = `${names} — ${state.nowPlaying.song.title}`;
    document.getElementById('stage-np-yt').href = getYouTubeKaraokeUrl(state.nowPlaying.song);
  } else {
    npBar.classList.add('hidden');
  }

  updateSpinButtonsUI();
  if (showWheel) {
    requestAnimationFrame(drawWheel);
  }
}

// ==================== RENDER TAB 2: SINGERS ====================
function renderSingersTab() {
  const active = getActiveSingers();
  document.getElementById('singers-summary').textContent = `${active.length}/${state.singers.length} đang tham gia`;

  const list = document.getElementById('singers-list');
  if (state.singers.length === 0) {
    list.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">Chưa có thành viên nào. Bấm <strong>✨ Đội hình gốc</strong> hoặc nhập tên ở trên nhé! 🎤</div>`;
    return;
  }

  list.innerHTML = state.singers
    .map((s) => {
      const voiceText = s.voice === 'nam' ? '♂️ Nam' : s.voice === 'nu' ? '♀️ Nữ' : '⚧ Chung';
      return `
      <div class="singer-card ${s.active ? '' : 'paused'}" data-singer-id="${s.id}">
        <div class="singer-card-top">
          <button class="singer-avatar-btn" data-action="zoom-avatar" title="Bấm phóng to ảnh ngộ nghĩnh">
            ${avatarHtml(s)}
          </button>
          <div class="singer-card-info">
            <div class="singer-name">${escapeHtml(s.name)}</div>
            ${s.persona ? `<div class="singer-persona-line">${escapeHtml(s.persona)}</div>` : ''}
            <div class="singer-meta">
              <button class="voice-chip" data-action="cycle-voice" title="Bấm để đổi giọng Nam/Nữ">${voiceText}</button>
              <span>🎤 Đã hát: <strong>${s.sungCount}</strong></span>
            </div>
          </div>
          <button class="row-ico-btn" data-action="delete-singer" title="Xóa thành viên">✕</button>
        </div>
        <div class="singer-card-actions">
          <button class="btn-spin-for" data-action="spin-for-singer">🎯 Quay bài cho ${escapeHtml(s.name)}</button>
          <button class="btn-toggle-active ${s.active ? '' : 'paused'}" data-action="toggle-active">
            ${s.active ? '✅ Đang chơi' : '⏸️ Tạm nghỉ'}
          </button>
        </div>
      </div>`;
    })
    .join('');
}

// ==================== RENDER TAB 3: SONGS LIBRARY ====================
function renderSongsTab() {
  const genreStrip = document.getElementById('library-genre-strip');
  genreStrip.innerHTML = GENRES.map(
    (g) =>
      `<button class="genre-chip ${libGenre === g.id ? 'active' : ''}" data-lib-genre="${g.id}">
        ${g.emoji} ${escapeHtml(g.label)}
      </button>`
  ).join('');

  document.querySelectorAll('[data-libfilter]').forEach((b) => {
    b.classList.toggle('active', Boolean(libFlags[b.dataset.libfilter]));
  });

  const qNorm = normalizeVietnamese(libSearch);
  const favSet = new Set(state.favIds);
  const sungSet = new Set(state.sungSongIds);

  const filtered = getAllSongs().filter((song) => {
    if (libGenre === 'custom' && !(song.custom || song.genre === 'custom')) return false;
    if (libGenre !== 'all' && libGenre !== 'custom' && song.genre !== libGenre) return false;
    if (libFlags.hot && !song.hot) return false;
    if (libFlags.fav && !favSet.has(song.id)) return false;
    if (libFlags.unsung && sungSet.has(song.id)) return false;
    if (libFlags.duet && !song.duet) return false;

    if (qNorm) {
      const hay = song._norm || normalizeVietnamese(`${song.title} ${song.artist}`);
      if (!hay.includes(qNorm)) return false;
    }
    return true;
  });

  document.getElementById('songs-count-label').textContent = `Hiển thị ${filtered.length} / ${getAllSongs().length} bài hát`;
  document.getElementById('btn-reset-sung').classList.toggle('hidden', state.sungSongIds.length === 0);

  const list = document.getElementById('songs-list');
  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty-state">Không tìm thấy bài nào khớp bộ lọc. Bạn có thể bấm <strong>➕ Thêm bài</strong> ở góc trên!</div>`;
    return;
  }

  const visible = filtered.slice(0, libVisibleLimit);
  const remaining = filtered.length - visible.length;

  list.innerHTML =
    visible
      .map((song) => {
        const g = getGenreInfo(song.genre);
        const isFav = favSet.has(song.id);
        const isSung = sungSet.has(song.id);
        return `
      <div class="song-row ${isSung ? 'sung' : ''}" data-song-id="${song.id}">
        <div class="song-row-info">
          <div class="song-row-title">
            <span>${escapeHtml(song.title)}</span>
            ${song.hot ? '<span class="tag tag-hot">🔥</span>' : ''}
            ${song.duet ? '<span class="tag tag-duet">👫</span>' : ''}
            ${song.custom ? '<span class="tag">⭐ Tự thêm</span>' : ''}
            ${isSung ? '<span class="tag tag-sung">✅ Đã hát</span>' : ''}
          </div>
          <div class="song-row-sub">
            <span>${escapeHtml(song.artist || 'Karaoke')}</span>
            <span>·</span>
            <span>${g.emoji} ${escapeHtml(g.label)}</span>
            <span>·</span>
            <span>${getToneLabel(song.tone)}</span>
          </div>
        </div>
        <div class="song-row-actions">
          <button class="row-ico-btn ${isFav ? 'fav-on' : ''}" data-sact="fav" title="Yêu thích">${isFav ? '❤️' : '🤍'}</button>
          <button class="row-ico-btn spin-singer-btn" data-sact="spin-singer" title="Random người hát bài này!">🎲</button>
          <button class="row-ico-btn" data-sact="assign" title="Chọn người hát & vào hàng chờ">👤</button>
          <a class="row-ico-btn" href="${getYouTubeKaraokeUrl(song)}" target="_blank" rel="noopener" title="Mở Beat trên YouTube">▶️</a>
          ${song.custom ? '<button class="row-ico-btn" data-sact="delete" title="Xóa bài tự thêm">🗑️</button>' : ''}
        </div>
      </div>`;
      })
      .join('') +
    (remaining > 0
      ? `<button class="btn-outline btn-full" id="btn-load-more-songs" style="margin-top:8px;">⬇️ Xem thêm ${Math.min(
          80,
          remaining
        )} bài nữa (còn ${remaining} bài)</button>`
      : '');
}

// ==================== RENDER TAB 4: QUEUE & HISTORY ====================
function renderQueueTab() {
  const npEl = document.getElementById('queue-now-playing');
  if (!state.nowPlaying) {
    npEl.innerHTML = `<div class="empty-state">Chưa có ai đang cầm mic. Qua tab <strong>🎰 Quay Chọn</strong> để gọi tên ca sĩ XÀM LÊ nhé!</div>`;
  } else {
    const np = state.nowPlaying;
    npEl.innerHTML = `
      <div class="now-playing-card">
        <div class="np-card-singers">
          ${np.singers
            .map(
              (s) =>
                `<span class="singer-spotlight-pill" style="padding:5px 14px 5px 6px;font-size:0.95rem;">
                  ${avatarHtml(s, 'width:34px;height:34px;font-size:0.78rem;')}
                  <span>${escapeHtml(s.name)}</span>
                </span>`
            )
            .join('')}
        </div>
        <h3 class="np-card-title">${escapeHtml(np.song.title)}</h3>
        <p class="np-card-artist">${escapeHtml(np.song.artist || 'Karaoke Beat')}</p>
        ${
          np.challenge
            ? `<div class="challenge-box" style="margin:0 0 12px;text-align:left;"><span class="challenge-label">🎲 Thử thách:</span> ${escapeHtml(
                np.challenge
              )}</div>`
            : ''
        }
        <div class="np-card-actions">
          <a class="btn-primary" href="${getYouTubeKaraokeUrl(np.song)}" target="_blank" rel="noopener">▶️ Mở Beat YouTube</a>
          <button class="btn-outline" id="btn-q-done">✅ Hát xong → Bài tiếp</button>
          <button class="btn-danger-ghost" id="btn-q-skip">⏭️ Bỏ qua</button>
        </div>
      </div>
    `;
  }

  document.getElementById('queue-upnext-count').textContent = state.queue.length;
  document.getElementById('btn-clear-queue').classList.toggle('hidden', state.queue.length === 0);

  const qList = document.getElementById('queue-list');
  if (state.queue.length === 0) {
    qList.innerHTML = `<div class="empty-state">Hàng chờ đang trống.</div>`;
  } else {
    qList.innerHTML = state.queue
      .map(
        (item, idx) => `
      <div class="queue-item" data-quid="${item.uid}">
        <div class="queue-num">#${idx + 1}</div>
        <div class="queue-item-body">
          <div class="queue-item-song">${escapeHtml(item.song.title)} <span style="color:var(--text-dim);font-weight:500;">— ${escapeHtml(
          item.song.artist || ''
        )}</span></div>
          <div class="queue-item-singer" style="display:flex;align-items:center;gap:6px;margin-top:4px;">
            ${item.singers.map((s) => avatarHtml(s, 'width:22px;height:22px;font-size:0.6rem;border-width:1px;')).join('')}
            <span>${escapeHtml(item.singers.map((s) => s.name).join(' & '))}</span>
          </div>
        </div>
        <div class="queue-item-actions">
          <button class="row-ico-btn" data-qact="play" title="Lên mic ngay">▶</button>
          <button class="row-ico-btn" data-qact="up" title="Đẩy lên" ${idx === 0 ? 'disabled style="opacity:0.35"' : ''}>↑</button>
          <button class="row-ico-btn" data-qact="swap" title="Đổi người hát">👤</button>
          <button class="row-ico-btn" data-qact="remove" title="Xóa">✕</button>
        </div>
      </div>`
      )
      .join('');
  }

  const lb = document.getElementById('leaderboard-strip');
  const sorted = [...state.singers].filter((s) => s.sungCount > 0).sort((a, b) => b.sungCount - a.sungCount);
  if (sorted.length === 0) {
    lb.innerHTML = '';
  } else {
    const medals = ['🥇', '🥈', '🥉'];
    lb.innerHTML = sorted
      .map(
        (s, i) => `
      <div class="lb-pill">
        <span>${medals[i] || '🎤'}</span>
        ${avatarHtml(s, 'width:24px;height:24px;font-size:0.62rem;border-width:1.5px;')}
        <span>${escapeHtml(s.name)}</span>
        <span style="color:var(--gold);">${s.sungCount} bài</span>
      </div>`
      )
      .join('');
  }

  document.getElementById('history-count').textContent = state.history.length;
  document.getElementById('btn-clear-history').classList.toggle('hidden', state.history.length === 0);

  const hList = document.getElementById('history-list');
  if (state.history.length === 0) {
    hList.innerHTML = `<div class="empty-state">Chưa có bài nào hoàn thành tối nay.</div>`;
  } else {
    hList.innerHTML = state.history
      .map((item) => {
        const timeStr = new Date(item.finishedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        return `
        <div class="queue-item" style="opacity:0.86;">
          <div class="queue-num" style="font-size:0.7rem;color:var(--text-dim);">${timeStr}</div>
          <div class="queue-item-body">
            <div class="queue-item-song">${escapeHtml(item.song.title)}</div>
            <div class="queue-item-singer" style="color:var(--green);display:flex;align-items:center;gap:6px;margin-top:3px;">
              ${item.singers.map((s) => avatarHtml(s, 'width:20px;height:20px;font-size:0.58rem;border-width:1px;')).join('')}
              <span>✅ ${escapeHtml(item.singers.map((s) => s.name).join(' & '))}</span>
            </div>
          </div>
          <a class="row-ico-btn" href="${getYouTubeKaraokeUrl(item.song)}" target="_blank" rel="noopener" title="Mở Beat">▶️</a>
        </div>`;
      })
      .join('');
  }
}

// ==================== BADGES & GLOBAL RENDER ====================
function updateBadges() {
  const activeCount = getActiveSingers().length;
  const songsCount = getAllSongs().length;
  const qCount = state.queue.length + (state.nowPlaying ? 1 : 0);

  document.getElementById('badge-singers-desk').textContent = activeCount;
  document.getElementById('badge-singers-mob').textContent = activeCount;
  document.getElementById('badge-songs-desk').textContent = songsCount;
  document.getElementById('badge-songs-mob').textContent = songsCount;
  document.getElementById('badge-queue-desk').textContent = qCount;
  document.getElementById('badge-queue-mob').textContent = qCount;

  const soundBtn = document.getElementById('btn-sound');
  soundBtn.textContent = state.settings.sound ? '🔊' : '🔇';
  soundBtn.classList.toggle('muted-state', !state.settings.sound);
  sfx.enabled = state.settings.sound;
}

function renderAll() {
  preloadAvatarImages();
  updateBadges();
  renderStageControls();
  renderResultCard();
  renderSingersTab();
  renderSongsTab();
  renderQueueTab();
}

function switchTab(tabName) {
  activeTab = tabName;
  document.querySelectorAll('.tab-panel').forEach((p) => {
    p.classList.toggle('active', p.id === `tab-${tabName}`);
  });
  document.querySelectorAll('[data-tab]').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tabName);
  });
  if (tabName === 'stage') {
    renderStageControls();
  }
}

// ==================== QUEUE OPERATIONS ====================
function addToQueue({ song, singers, challenge = null }, startIfIdle = true) {
  const entry = {
    uid: uid('q'),
    song,
    singers,
    challenge,
    addedAt: Date.now(),
  };

  if (startIfIdle && !state.nowPlaying) {
    state.nowPlaying = entry;
    showToast(`🎤 Lên mic ngay: ${singers.map((s) => s.name).join(' & ')} — ${song.title}!`);
  } else {
    state.queue.push(entry);
    showToast(`➕ Đã thêm vào hàng chờ (#${state.queue.length}): ${song.title}`);
  }

  singers.forEach((p) => {
    const found = state.singers.find((s) => s.id === p.id);
    if (found) found.sungCount += 1;
  });

  if (!state.sungSongIds.includes(song.id)) {
    state.sungSongIds.push(song.id);
  }

  sfx.playPop();
  saveState();
  renderAll();
}

function finishNowPlaying(recordHistory = true) {
  if (!state.nowPlaying) return;
  const done = state.nowPlaying;
  if (recordHistory) {
    state.history.unshift({
      uid: done.uid,
      song: done.song,
      singers: done.singers,
      finishedAt: Date.now(),
    });
  }
  state.nowPlaying = state.queue.shift() || null;
  sfx.playPop();
  saveState();
  renderAll();
  if (state.nowPlaying) {
    showToast(`🎤 Tiếp theo: ${state.nowPlaying.singers.map((s) => s.name).join(' & ')} — ${state.nowPlaying.song.title}`);
  } else {
    showToast('✅ Đã xong bài! Quay tiếp lượt mới thôi nào!');
  }
}

// ==================== MODALS ====================
function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function openAvatarLightbox(singerId) {
  const singer = state.singers.find((s) => s.id === singerId);
  if (!singer || !singer.avatar) return;
  lightboxSingerId = singer.id;
  document.getElementById('modal-avatar-name').textContent = `🎤 ${singer.name}`;
  document.getElementById('modal-avatar-img').src = singer.avatar;
  document.getElementById('modal-avatar-img').alt = singer.name;
  document.getElementById('modal-avatar-persona').textContent = singer.persona || 'Ca sĩ XÀM LÊ';
  const voiceStr = singer.voice === 'nam' ? 'Giọng Nam' : singer.voice === 'nu' ? 'Giọng Nữ' : 'Mọi giọng';
  document.getElementById('modal-avatar-stats').textContent = `${voiceStr} · Đã hát ${singer.sungCount} bài tối nay`;
  openModal('modal-avatar');
}

function openAssignModal(context) {
  assignContext = { ...context, selectedIds: new Set(context.initialIds || []) };
  const titleEl = document.getElementById('modal-assign-title');
  const previewEl = document.getElementById('assign-song-preview');
  const helpEl = document.getElementById('assign-help-text');

  if (context.type === 'lock-singer') {
    titleEl.textContent = '🔒 Chọn Cố Định Người Hát';
    previewEl.classList.add('hidden');
    helpEl.textContent = 'Chọn 1 hoặc 2 người để khóa lại, sau đó chỉ cần quay bài hát cho họ:';
  } else {
    titleEl.textContent = context.type === 'change-queue-singer' ? '👤 Đổi Người Hát' : '👤 Chỉ Định Người Hát';
    previewEl.classList.remove('hidden');
    previewEl.innerHTML = `🎵 <strong>${escapeHtml(context.song.title)}</strong> <span style="color:var(--text-dim);">— ${escapeHtml(
      context.song.artist || ''
    )}</span>`;
    helpEl.textContent = 'Chọn 1 người (đơn ca) hoặc 2 người (song ca):';
  }

  renderAssignChips();
  openModal('modal-assign');
}

function renderAssignChips() {
  const container = document.getElementById('assign-singer-chips');
  const active = getActiveSingers();
  if (active.length === 0) {
    container.innerHTML = `<div class="muted">Chưa có thành viên nào. Hãy thêm bạn ở tab Hội Bạn trước nhé!</div>`;
    return;
  }

  container.innerHTML = active
    .map(
      (s) => `
    <button type="button" class="assign-chip ${assignContext.selectedIds.has(s.id) ? 'selected' : ''}" data-aid="${s.id}">
      ${avatarHtml(s)}
      <span>${escapeHtml(s.name)} <span style="opacity:0.65;font-size:0.75rem;">(${s.sungCount})</span></span>
    </button>`
    )
    .join('');
}

function openShareModal() {
  updateShareQr();
  const nativeBtn = document.getElementById('btn-native-share');
  nativeBtn.classList.toggle('hidden', !navigator.share);
  openModal('modal-share');
}

function updateShareQr() {
  const url = buildShareUrl(shareMode);
  document.getElementById('share-url-input').value = url;

  const qrBox = document.getElementById('qr-container');
  try {
    if (typeof window.qrcode === 'function') {
      const qr = window.qrcode(0, 'L');
      qr.addData(url);
      qr.make();
      qrBox.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 0, scalable: true });
    } else {
      qrBox.innerHTML = `<div style="color:#111;font-size:0.8rem;text-align:center;">Copy link bên dưới để gửi cho bạn bè!</div>`;
    }
  } catch {
    const cleanUrl = buildShareUrl('clean');
    document.getElementById('share-url-input').value = cleanUrl;
    if (typeof window.qrcode === 'function') {
      const qr = window.qrcode(0, 'L');
      qr.addData(cleanUrl);
      qr.make();
      qrBox.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 0, scalable: true });
    }
  }
}

async function copyText(text, okMsg = 'Đã copy!') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(okMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(okMsg);
  }
}

// ==================== EVENT LISTENERS ====================
function bindEvents() {
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.getElementById('btn-sound').addEventListener('click', () => {
    state.settings.sound = !state.settings.sound;
    saveState();
    updateBadges();
    showToast(state.settings.sound ? '🔊 Đã bật âm thanh hiệu ứng' : '🔇 Đã tắt âm thanh');
  });

  document.getElementById('btn-share').addEventListener('click', openShareModal);

  const toggleTv = () => {
    const on = document.body.classList.toggle('tv-mode');
    document.getElementById('btn-exit-tv').classList.toggle('hidden', !on);
    switchTab('stage');
    setTimeout(drawWheel, 60);
  };
  document.getElementById('btn-tv-mode').addEventListener('click', toggleTv);
  document.getElementById('btn-exit-tv').addEventListener('click', toggleTv);

  // Cast strip click -> open funny avatar lightbox (or quick spin!)
  document.getElementById('stage-cast-strip').addEventListener('click', (e) => {
    const pill = e.target.closest('[data-cast-id]');
    if (!pill || isSpinning) return;
    const singer = state.singers.find((s) => s.id === pill.dataset.castId);
    if (!singer) return;
    if (singer.avatar) {
      openAvatarLightbox(singer.id);
    } else {
      state.settings.mode = 'solo';
      lockedSingers = [singer];
      lockedSong = null;
      renderStageControls();
      showToast(`🔒 Đã khóa người hát: ${singer.name}`);
    }
  });

  // Lightbox spin-for-this-person button
  document.getElementById('btn-lightbox-spin').addEventListener('click', () => {
    const singer = state.singers.find((s) => s.id === lightboxSingerId);
    closeModal('modal-avatar');
    if (!singer) return;
    if (!singer.active) singer.active = true;
    state.settings.mode = 'solo';
    lockedSingers = [singer];
    lockedSong = null;
    saveState();
    switchTab('stage');
    renderStageControls();
    setTimeout(() => startSpin({ reroll: 'both' }), 150);
  });

  // Result avatar click -> zoom lightbox
  document.getElementById('result-singers').addEventListener('click', (e) => {
    const halo = e.target.closest('[data-zoom-singer]');
    if (!halo) return;
    openAvatarLightbox(halo.dataset.zoomSinger);
  });

  document.querySelectorAll('[data-mode]').forEach((b) => {
    b.addEventListener('click', () => {
      if (isSpinning) return;
      state.settings.mode = b.dataset.mode;
      if (state.settings.mode === 'group') lockedSingers = null;
      saveState();
      renderStageControls();
    });
  });

  document.querySelectorAll('[data-visual]').forEach((b) => {
    b.addEventListener('click', () => {
      if (isSpinning) return;
      state.settings.visual = b.dataset.visual;
      saveState();
      renderStageControls();
    });
  });

  document.getElementById('stage-genre-strip').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-stage-genre]');
    if (!btn || isSpinning) return;
    state.settings.genre = btn.dataset.stageGenre;
    saveState();
    renderStageControls();
  });

  const bindOpt = (id, key) => {
    document.getElementById(id).addEventListener('click', () => {
      state.settings[key] = !state.settings[key];
      saveState();
      renderStageControls();
    });
  };
  bindOpt('opt-fairplay', 'fairPlay');
  bindOpt('opt-norepeat', 'noRepeat');
  bindOpt('opt-matchtone', 'matchTone');
  bindOpt('opt-challenge', 'enableChallenge');

  document.getElementById('btn-goto-singers').addEventListener('click', () => switchTab('singers'));
  document.getElementById('stage-np-done').addEventListener('click', () => finishNowPlaying(true));

  const handleLockSinger = () => {
    if (isSpinning) return;
    if (lockedSingers) {
      lockedSingers = null;
      renderStageControls();
      showToast('🔓 Đã mở khóa người hát');
    } else {
      openAssignModal({ type: 'lock-singer' });
    }
  };
  document.getElementById('btn-lock-singer-wheel').addEventListener('click', handleLockSinger);
  document.getElementById('btn-lock-singer-slot').addEventListener('click', handleLockSinger);

  const handleLockSong = () => {
    if (isSpinning) return;
    if (lockedSong) {
      lockedSong = null;
      renderStageControls();
      showToast('🔓 Đã mở khóa bài hát');
    } else if (currentResult && currentResult.song) {
      lockedSong = currentResult.song;
      renderStageControls();
      showToast(`🔒 Đã khóa bài: ${lockedSong.title}`);
    } else {
      showToast('💡 Vào tab Kho Bài rồi bấm 🎲 trên bài bất kỳ để khóa bài đó nhé!');
      switchTab('songs');
    }
  };
  document.getElementById('btn-lock-song-wheel').addEventListener('click', handleLockSong);
  document.getElementById('btn-lock-song-slot').addEventListener('click', handleLockSong);

  document.getElementById('btn-spin').addEventListener('click', () => startSpin({ reroll: 'both' }));
  document.getElementById('btn-wheel-center').addEventListener('click', () => startSpin({ reroll: 'both' }));

  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || activeTab !== 'stage' || isSpinning) return;
    const tag = document.activeElement?.tagName;
    if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(tag)) return;
    const anyModalOpen = [...document.querySelectorAll('.modal-backdrop')].some(
      (m) => !m.classList.contains('hidden')
    );
    if (anyModalOpen) return;
    e.preventDefault();
    startSpin({ reroll: 'both' });
  });

  document.getElementById('btn-add-queue').addEventListener('click', () => {
    if (!currentResult || currentResult.addedToQueue) return;
    currentResult.addedToQueue = true;
    addToQueue({
      song: currentResult.song,
      singers: currentResult.singers,
      challenge: currentResult.challenge,
    });
  });

  document.getElementById('btn-reroll-song').addEventListener('click', () => startSpin({ reroll: 'song' }));
  document.getElementById('btn-reroll-singer').addEventListener('click', () => startSpin({ reroll: 'singer' }));
  document.getElementById('btn-copy-song').addEventListener('click', () => {
    if (!currentResult) return;
    const { song, singers } = currentResult;
    const who = singers.map((s) => s.name).join(' & ');
    copyText(`${song.title} ${song.artist ? '- ' + song.artist : ''} karaoke (${who})`, '📋 Đã copy tên bài hát!');
  });

  // ==================== SINGERS TAB EVENTS ====================
  document.getElementById('btn-restore-xamle').addEventListener('click', () => {
    state.singers = buildCoreSingers();
    lockedSingers = null;
    saveState();
    renderAll();
    sfx.playPop();
    showToast('✨ Đã khôi phục 4 thành viên XÀM LÊ!');
  });

  document.getElementById('form-add-singer').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('input-singer-name');
    const voice = document.getElementById('select-singer-voice').value;
    const rawNames = input.value
      .split(/[,;\n]+/)
      .map((x) => x.trim())
      .filter(Boolean);

    if (rawNames.length === 0) return;

    let added = 0;
    rawNames.forEach((name) => {
      if (state.singers.some((s) => normalizeVietnamese(s.name) === normalizeVietnamese(name))) return;
      const core = findCoreMeta(name);
      state.singers.push({
        id: core ? `core_${core.key}` : uid('sg'),
        name: name.slice(0, 32),
        voice: core ? core.voice : voice,
        avatar: core?.avatar || null,
        persona: core?.persona || '',
        active: true,
        sungCount: 0,
        color: core?.color || colorForIndex(state.singers.length),
      });
      added++;
    });

    input.value = '';
    saveState();
    renderAll();
    if (added > 0) {
      sfx.playPop();
      showToast(`✅ Đã thêm ${added} thành viên!`);
    } else {
      showToast('Tên này đã có trong danh sách rồi!');
    }
  });

  document.getElementById('btn-clear-sample').addEventListener('click', () => {
    state.singers = [];
    lockedSingers = null;
    saveState();
    renderAll();
  });

  document.getElementById('btn-reset-counts').addEventListener('click', () => {
    state.singers.forEach((s) => (s.sungCount = 0));
    saveState();
    renderAll();
    showToast('🔄 Đã đưa số lượt hát của mọi người về 0!');
  });

  document.getElementById('btn-clear-singers').addEventListener('click', () => {
    if (state.singers.length === 0) return;
    state.singers = [];
    lockedSingers = null;
    saveState();
    renderAll();
    showToast('🗑️ Đã xóa danh sách — bấm ✨ Đội hình gốc để khôi phục XÀM LÊ');
  });

  document.getElementById('singers-list').addEventListener('click', (e) => {
    const card = e.target.closest('.singer-card');
    if (!card) return;
    const id = card.dataset.singerId;
    const singer = state.singers.find((s) => s.id === id);
    if (!singer) return;

    const actBtn = e.target.closest('[data-action]');
    if (!actBtn) return;
    const action = actBtn.dataset.action;

    if (action === 'zoom-avatar') {
      if (singer.avatar) openAvatarLightbox(singer.id);
    } else if (action === 'cycle-voice') {
      const order = ['both', 'nam', 'nu'];
      singer.voice = order[(order.indexOf(singer.voice) + 1) % order.length];
      saveState();
      renderAll();
    } else if (action === 'toggle-active') {
      singer.active = !singer.active;
      if (!singer.active && lockedSingers?.some((ls) => ls.id === id)) {
        lockedSingers = null;
      }
      saveState();
      renderAll();
    } else if (action === 'delete-singer') {
      state.singers = state.singers.filter((s) => s.id !== id);
      if (lockedSingers?.some((ls) => ls.id === id)) lockedSingers = null;
      saveState();
      renderAll();
    } else if (action === 'spin-for-singer') {
      if (!singer.active) singer.active = true;
      state.settings.mode = 'solo';
      lockedSingers = [singer];
      lockedSong = null;
      saveState();
      switchTab('stage');
      renderStageControls();
      setTimeout(() => startSpin({ reroll: 'both' }), 150);
    }
  });

  // ==================== SONGS TAB EVENTS ====================
  const searchInput = document.getElementById('input-song-search');
  const clearSearchBtn = document.getElementById('btn-clear-search');
  searchInput.addEventListener('input', () => {
    libSearch = searchInput.value;
    libVisibleLimit = 80;
    clearSearchBtn.classList.toggle('hidden', !libSearch);
    renderSongsTab();
  });

  clearSearchBtn.addEventListener('click', () => {
    libSearch = '';
    libVisibleLimit = 80;
    searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    renderSongsTab();
  });

  document.getElementById('library-genre-strip').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lib-genre]');
    if (!btn) return;
    libGenre = btn.dataset.libGenre;
    libVisibleLimit = 80;
    renderSongsTab();
  });

  document.querySelectorAll('[data-libfilter]').forEach((b) => {
    b.addEventListener('click', () => {
      const key = b.dataset.libfilter;
      libFlags[key] = !libFlags[key];
      libVisibleLimit = 80;
      renderSongsTab();
    });
  });

  document.getElementById('btn-reset-sung').addEventListener('click', () => {
    state.sungSongIds = [];
    saveState();
    renderAll();
    showToast('🔄 Đã mở lại toàn bộ bài hát để có thể quay lại!');
  });

  document.getElementById('songs-list').addEventListener('click', (e) => {
    if (e.target.id === 'btn-load-more-songs') {
      libVisibleLimit += 80;
      renderSongsTab();
      return;
    }
    const row = e.target.closest('.song-row');
    if (!row) return;
    const btn = e.target.closest('[data-sact]');
    if (!btn) return;

    const song = getAllSongs().find((s) => s.id === row.dataset.songId);
    if (!song) return;
    const act = btn.dataset.sact;

    if (act === 'fav') {
      if (state.favIds.includes(song.id)) {
        state.favIds = state.favIds.filter((id) => id !== song.id);
      } else {
        state.favIds.push(song.id);
      }
      saveState();
      renderSongsTab();
    } else if (act === 'spin-singer') {
      lockedSong = song;
      lockedSingers = null;
      if (song.duet && getActiveSingers().length >= 2) {
        state.settings.mode = 'duet';
      } else if (state.settings.mode === 'group') {
        state.settings.mode = 'solo';
      }
      saveState();
      switchTab('stage');
      renderStageControls();
      setTimeout(() => startSpin({ reroll: 'both' }), 150);
    } else if (act === 'assign') {
      openAssignModal({ type: 'queue-song', song });
    } else if (act === 'delete') {
      state.customSongs = state.customSongs.filter((s) => s.id !== song.id);
      if (lockedSong?.id === song.id) lockedSong = null;
      saveState();
      renderAll();
      showToast(`🗑️ Đã xóa bài "${song.title}"`);
    }
  });

  document.getElementById('btn-open-add-song').addEventListener('click', () => openModal('modal-add-song'));

  document.querySelectorAll('[data-addmode]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-addmode]').forEach((x) => x.classList.toggle('active', x === b));
      const isBulk = b.dataset.addmode === 'bulk';
      document.getElementById('form-add-song-single').classList.toggle('hidden', isBulk);
      document.getElementById('form-add-song-bulk').classList.toggle('hidden', !isBulk);
    });
  });

  document.getElementById('form-add-song-single').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('new-song-title').value.trim();
    if (!title) return;
    const artist = document.getElementById('new-song-artist').value.trim();
    const genre = document.getElementById('new-song-genre').value;
    const tone = document.getElementById('new-song-tone').value;
    const duet = document.getElementById('new-song-duet').checked;

    state.customSongs.unshift({
      id: uid('cs'),
      title,
      artist,
      genre,
      tone,
      duet,
      hot: false,
      custom: true,
    });
    e.target.reset();
    saveState();
    closeModal('modal-add-song');
    renderAll();
    sfx.playPop();
    showToast(`⭐ Đã thêm bài "${title}" vào kho!`);
  });

  document.getElementById('form-add-song-bulk').addEventListener('submit', (e) => {
    e.preventDefault();
    const ta = document.getElementById('bulk-songs-input');
    const lines = ta.value
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    let count = 0;
    lines.forEach((line) => {
      const parts = line.split(/\s+[-–—]\s+/);
      const title = (parts[0] || '').trim();
      const artist = (parts.slice(1).join(' - ') || '').trim();
      if (!title) return;
      state.customSongs.unshift({
        id: uid('cs'),
        title,
        artist,
        genre: 'custom',
        tone: 'both',
        duet: false,
        hot: false,
        custom: true,
      });
      count++;
    });

    ta.value = '';
    saveState();
    closeModal('modal-add-song');
    renderAll();
    sfx.playPop();
    showToast(`⭐ Đã thêm nhanh ${count} bài hát mới!`);
  });

  // ==================== QUEUE TAB EVENTS ====================
  document.getElementById('queue-now-playing').addEventListener('click', (e) => {
    if (e.target.id === 'btn-q-done') finishNowPlaying(true);
    if (e.target.id === 'btn-q-skip') finishNowPlaying(false);
  });

  document.getElementById('queue-list').addEventListener('click', (e) => {
    const row = e.target.closest('.queue-item');
    const btn = e.target.closest('[data-qact]');
    if (!row || !btn) return;
    const qid = row.dataset.quid;
    const idx = state.queue.findIndex((x) => x.uid === qid);
    if (idx === -1) return;
    const act = btn.dataset.qact;

    if (act === 'remove') {
      state.queue.splice(idx, 1);
      saveState();
      renderAll();
    } else if (act === 'up' && idx > 0) {
      [state.queue[idx - 1], state.queue[idx]] = [state.queue[idx], state.queue[idx - 1]];
      saveState();
      renderAll();
    } else if (act === 'play') {
      const [picked] = state.queue.splice(idx, 1);
      if (state.nowPlaying) {
        state.queue.unshift(state.nowPlaying);
      }
      state.nowPlaying = picked;
      saveState();
      renderAll();
      showToast(`🎤 Đưa lên mic: ${picked.song.title}`);
    } else if (act === 'swap') {
      const item = state.queue[idx];
      openAssignModal({
        type: 'change-queue-singer',
        song: item.song,
        queueUid: item.uid,
        initialIds: item.singers.map((s) => s.id),
      });
    }
  });

  document.getElementById('btn-clear-queue').addEventListener('click', () => {
    state.queue = [];
    saveState();
    renderAll();
    showToast('🗑️ Đã xóa hàng chờ');
  });

  document.getElementById('btn-clear-history').addEventListener('click', () => {
    state.history = [];
    saveState();
    renderAll();
    showToast('🗑️ Đã xóa lịch sử');
  });

  document.getElementById('btn-copy-lineup').addEventListener('click', () => {
    const lines = ['🎤 LỊCH HÁT KARAOKE XÀM LÊ TỐI NAY:'];
    if (state.nowPlaying) {
      lines.push(
        `🔴 Đang hát: ${state.nowPlaying.singers.map((s) => s.name).join(' & ')} — ${state.nowPlaying.song.title}${
          state.nowPlaying.song.artist ? ` (${state.nowPlaying.song.artist})` : ''
        }`
      );
    }
    state.queue.forEach((q, i) => {
      lines.push(
        `${i + 1}. ${q.singers.map((s) => s.name).join(' & ')} — ${q.song.title}${
          q.song.artist ? ` (${q.song.artist})` : ''
        }`
      );
    });
    if (lines.length === 1) {
      showToast('Chưa có bài nào trong hàng chờ để copy!');
      return;
    }
    copyText(lines.join('\n'), '📋 Đã copy lịch hát XÀM LÊ — dán lên Zalo ngay!');
  });

  // ==================== ASSIGN MODAL EVENTS ====================
  document.getElementById('assign-singer-chips').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-aid]');
    if (!chip || !assignContext) return;
    const id = chip.dataset.aid;
    if (assignContext.selectedIds.has(id)) {
      assignContext.selectedIds.delete(id);
    } else {
      if (assignContext.selectedIds.size >= 2) {
        const first = assignContext.selectedIds.values().next().value;
        assignContext.selectedIds.delete(first);
      }
      assignContext.selectedIds.add(id);
    }
    renderAssignChips();
  });

  document.getElementById('btn-assign-random').addEventListener('click', () => {
    if (!assignContext) return;
    const count = assignContext.song?.duet && getActiveSingers().length >= 2 ? 2 : 1;
    const picked = selectSingers({ count });
    assignContext.selectedIds = new Set(picked.map((s) => s.id));
    renderAssignChips();
  });

  document.getElementById('btn-assign-confirm').addEventListener('click', () => {
    if (!assignContext) return;
    const chosen = state.singers.filter((s) => assignContext.selectedIds.has(s.id));
    if (chosen.length === 0) {
      showToast('Hãy chọn ít nhất 1 người hát!');
      return;
    }

    if (assignContext.type === 'lock-singer') {
      lockedSingers = chosen;
      if (chosen.length === 2) state.settings.mode = 'duet';
      else if (state.settings.mode === 'group') state.settings.mode = 'solo';
      closeModal('modal-assign');
      renderStageControls();
      showToast(`🔒 Đã khóa người hát: ${chosen.map((s) => s.name).join(' & ')}`);
    } else if (assignContext.type === 'queue-song') {
      closeModal('modal-assign');
      addToQueue({ song: assignContext.song, singers: chosen });
    } else if (assignContext.type === 'change-queue-singer') {
      const q = state.queue.find((x) => x.uid === assignContext.queueUid);
      if (q) {
        q.singers = chosen;
        saveState();
        renderAll();
      }
      closeModal('modal-assign');
      showToast(`✅ Đã đổi người hát thành: ${chosen.map((s) => s.name).join(' & ')}`);
    }
  });

  // ==================== SHARE MODAL EVENTS ====================
  document.querySelectorAll('[data-sharemode]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-sharemode]').forEach((x) => x.classList.toggle('active', x === b));
      shareMode = b.dataset.sharemode;
      updateShareQr();
    });
  });

  document.getElementById('btn-copy-share-url').addEventListener('click', () => {
    copyText(document.getElementById('share-url-input').value, '🔗 Đã copy link XÀM LÊ!');
  });

  document.getElementById('btn-native-share').addEventListener('click', async () => {
    const url = document.getElementById('share-url-input').value;
    try {
      await navigator.share({
        title: 'XÀM LÊ 🎤 Chọn Bài & Gọi Tên Karaoke',
        text: 'Vào vòng quay XÀM LÊ chọn bài và chỉ định người hát nè!',
        url,
      });
    } catch {
      // user cancelled
    }
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll('.modal-backdrop').forEach((bg) => {
    bg.addEventListener('click', (e) => {
      if (e.target === bg) bg.classList.add('hidden');
    });
  });

  window.addEventListener('resize', () => {
    if (activeTab === 'stage' && state.settings.visual === 'wheel') {
      drawWheel();
    }
  });
}

// ==================== INIT ====================
const imported = tryImportSharedRoom();
bindEvents();
renderAll();
if (imported) {
  showToast('🎉 Đã mở phòng Karaoke XÀM LÊ được chia sẻ!', 3500);
}
