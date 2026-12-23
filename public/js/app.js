window.RT = (function () {
  const STORAGE_KEY = 'ruang_tumbuh_golden_age_v2';
  const LEGACY_KEY = 'ruang_tumbuh_golden_age_v1';
  const API_URL = '/api/state';
  const IS_CLOUD_ENV = window.location.protocol === 'http:' || window.location.protocol === 'https:';

  const NAV_ITEMS = [
    { key: 'home', href: 'index.html', label: 'Beranda', mobLabel: 'Beranda', icon: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>' },
    { key: 'curriculum', href: 'kurikulum.html', label: 'Kurikulum', mobLabel: 'Kurikulum', icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
    { key: 'activities', href: 'aktivitas.html', label: 'Aktivitas', mobLabel: 'Aktivitas', icon: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>' },
    { key: 'checklist', href: 'ceklist.html', label: 'Ceklist', mobLabel: 'Ceklist', icon: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' },
    { key: 'food', href: 'makan.html', label: 'Makan & Alergi', mobLabel: 'Makan', icon: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>' },
    { key: 'journal', href: 'jurnal.html', label: 'Jurnal', mobLabel: 'Jurnal', icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M8 5l1.5-2h5L16 5"/>' }
  ];

  function getTodayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getDefaultBirthdate() {
    const d = new Date();
    d.setMonth(d.getMonth() - 17);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function uid(prefix = 'id') {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDateID(iso) {
    if (!iso) return '-';
    const parts = iso.split('-');
    if (parts.length !== 3) return iso;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1] || parts[1]} ${parts[0]}`;
  }

  function calcAgeInfo(birthIso) {
    if (!birthIso) return { months: 17, text: '17 Bulan' };
    const now = new Date();
    const [y, m, d] = birthIso.split('-').map(Number);
    const birth = new Date(y, m - 1, d);
    let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
    let days = now.getDate() - birth.getDate();
    if (days < 0) {
      months -= 1;
      days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    if (months < 0) return { months: 0, text: '0 Bulan' };
    if (months >= 24) {
      const years = Math.floor(months / 12);
      const rem = months % 12;
      return { months, text: rem > 0 ? `${years} Tahun, ${rem} Bulan` : `${years} Tahun` };
    }
    return { months, text: days > 0 ? `${months} Bulan, ${days} Hari` : `${months} Bulan` };
  }

  function getAgeGroupId(months) {
    if (months < 24) return '15-24m';
    if (months < 36) return '2-3y';
    if (months < 48) return '3-4y';
    if (months < 60) return '4-5y';
    return '5-6y';
  }

  function getAgeGroupMeta(id) {
    return window.RT_DATA.AGE_GROUPS.find(g => g.id === id) || window.RT_DATA.AGE_GROUPS[0];
  }

  function approachTagClass(name) {
    if (name === 'Montessori') return 'tag-montessori';
    if (name === 'Reggio Emilia') return 'tag-reggio';
    if (name === 'Waldorf') return 'tag-waldorf';
    if (name === 'RIE') return 'tag-rie';
    return 'tag-daily';
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function buildDefaultState() {
    const today = getTodayISO();
    const D = window.RT_DATA;
    return {
      profile: {
        name: 'Si Kecil',
        birthdate: getDefaultBirthdate(),
        note: 'Setiap hari adalah petualangan penuh cinta. Mari dampingi tumbuh kembangnya dari 15 bulan hingga 6 tahun dengan irama hangat Montessori, Reggio Emilia, Waldorf, dan RIE.'
      },
      allergens: clone(D.DEFAULT_ALLERGENS),
      curriculumNotes: clone(D.DEFAULT_CURRICULUM_NOTES),
      dailyActivities: clone(D.DEFAULT_DAILY_ACTIVITIES),
      dailyChecks: {},
      weeklyActivities: clone(D.DEFAULT_WEEKLY_ACTIVITIES),
      milestones: clone(D.DEFAULT_MILESTONES),
      milestoneChecks: {},
      foodLogs: clone(D.DEFAULT_FOOD_LOGS).map(f => ({ ...f, date: f.date || today })),
      journalEntries: clone(D.DEFAULT_JOURNAL_ENTRIES).map(j => ({ ...j, date: j.date || today }))
    };
  }

  function normalizeCloudState(raw) {
    const def = buildDefaultState();
    return {
      profile: { ...def.profile, ...(raw.profile || {}) },
      allergens: Array.isArray(raw.allergens) ? raw.allergens : [],
      curriculumNotes: Array.isArray(raw.curriculumNotes) ? raw.curriculumNotes : [],
      dailyActivities: Array.isArray(raw.dailyActivities) ? raw.dailyActivities : [],
      dailyChecks: raw.dailyChecks && typeof raw.dailyChecks === 'object' ? raw.dailyChecks : {},
      weeklyActivities: Array.isArray(raw.weeklyActivities) ? raw.weeklyActivities : [],
      milestones: Array.isArray(raw.milestones) ? raw.milestones : [],
      milestoneChecks: raw.milestoneChecks && typeof raw.milestoneChecks === 'object' ? raw.milestoneChecks : {},
      foodLogs: Array.isArray(raw.foodLogs) ? raw.foodLogs : [],
      journalEntries: Array.isArray(raw.journalEntries) ? raw.journalEntries : []
    };
  }

  function mergeMissingDefaults(stateObj) {
    const def = buildDefaultState();
    const merged = {
      ...def,
      ...stateObj,
      profile: { ...def.profile, ...(stateObj.profile || {}) }
    };
    merged.dailyActivities = (merged.dailyActivities || []).map(a => ({
      ...a,
      ageGroup: a.ageGroup || (a.approach === 'Rutinitas' ? 'all' : '15-24m')
    }));
    merged.weeklyActivities = (merged.weeklyActivities || []).map(w => ({
      ...w,
      ageGroup: w.ageGroup || '15-24m'
    }));
    merged.milestones = (merged.milestones || []).map(m => ({
      ...m,
      ageGroup: m.ageGroup || '15-24m'
    }));

    const msIds = new Set(merged.milestones.map(m => m.id));
    def.milestones.forEach(dm => { if (dm.ageGroup !== '15-24m' && !msIds.has(dm.id)) merged.milestones.push(dm); });
    const wkIds = new Set(merged.weeklyActivities.map(w => w.id));
    def.weeklyActivities.forEach(dw => { if (dw.ageGroup !== '15-24m' && !wkIds.has(dw.id)) merged.weeklyActivities.push(dw); });
    const dlIds = new Set(merged.dailyActivities.map(d => d.id));
    def.dailyActivities.forEach(dd => { if (dd.ageGroup !== '15-24m' && dd.ageGroup !== 'all' && !dlIds.has(dd.id)) merged.dailyActivities.push(dd); });
    return merged;
  }

  function loadLocalState() {
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEY);
      if (rawV2) return normalizeCloudState(JSON.parse(rawV2));
      const rawV1 = localStorage.getItem(LEGACY_KEY);
      if (rawV1) {
        const migrated = mergeMissingDefaults(JSON.parse(rawV1));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
      return buildDefaultState();
    } catch {
      return buildDefaultState();
    }
  }

  function writeLocalCache(s) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      return true;
    } catch {
      return false;
    }
  }

  // ---------- Cloud Sync Engine (Cloudflare D1) ----------
  let state = loadLocalState();
  let lastSynced = null;
  let dirtyBeforeInitialSync = false;
  let syncTimer = null;
  let syncChain = Promise.resolve();

  function setSyncStatus(mode, text) {
    const el = document.getElementById('syncStatus');
    if (!el) return;
    el.className = 'sync-pill ' + mode;
    el.textContent = text;
  }

  function listToMap(arr, normalizeCore) {
    const map = {};
    (arr || []).forEach(item => {
      if (!item || !item.id) return;
      map[item.id] = JSON.stringify(normalizeCore(item));
    });
    return map;
  }

  function buildSnapshot(s) {
    const dailyChecks = {};
    for (const [date, items] of Object.entries(s.dailyChecks || {})) {
      for (const [actId, done] of Object.entries(items || {})) {
        if (done) dailyChecks[JSON.stringify([date, actId])] = true;
      }
    }
    const milestoneChecks = {};
    for (const [mId, rec] of Object.entries(s.milestoneChecks || {})) {
      if (!rec) continue;
      milestoneChecks[mId] = JSON.stringify({
        done: Boolean(rec.done),
        date: rec.date || '',
        note: rec.note || ''
      });
    }
    return {
      profile: JSON.stringify(s.profile || {}),
      allergens: listToMap(s.allergens, a => ({ id: a.id, name: a.name || '', note: a.note || '' })),
      curriculumNotes: listToMap(s.curriculumNotes, n => ({ id: n.id, tag: n.tag || 'Umum', text: n.text || '' })),
      dailyActivities: listToMap(s.dailyActivities, a => ({ id: a.id, ageGroup: a.ageGroup || 'all', time: a.time || '', approach: a.approach || 'Rutinitas', title: a.title || '', desc: a.desc || '' })),
      weeklyActivities: listToMap(s.weeklyActivities, w => ({ id: w.id, ageGroup: w.ageGroup || '15-24m', day: w.day || 'Senin', approach: w.approach || 'Montessori', title: w.title || '', desc: w.desc || '', done: Boolean(w.done) })),
      milestones: listToMap(s.milestones, m => ({ id: m.id, ageGroup: m.ageGroup || '15-24m', domain: m.domain || 'Kognitif', age: m.age || '', text: m.text || '' })),
      foodLogs: listToMap(s.foodLogs, f => ({ id: f.id, date: f.date || '', time: f.time || 'Sarapan', category: f.category || '', menu: f.menu || '', appetite: f.appetite || 'Biasa', status: f.status || 'Aman', notes: f.notes || '', isNew: Boolean(f.isNew) })),
      journalEntries: listToMap(s.journalEntries, j => ({ id: j.id, date: j.date || '', tag: j.tag || 'Momen Harian', title: j.title || '', story: j.story || '', quote: j.quote || '', photo: j.photo || '' })),
      dailyChecks,
      milestoneChecks
    };
  }

  function diffList(prevMap, nextArr, normalizeCore) {
    const upserts = [];
    const seen = new Set();
    (nextArr || []).forEach((item, idx) => {
      if (!item || !item.id) return;
      seen.add(item.id);
      const core = normalizeCore(item);
      if (prevMap[item.id] !== JSON.stringify(core)) {
        upserts.push({ ...core, sortOrder: idx });
      }
    });
    const deletes = Object.keys(prevMap).filter(id => !seen.has(id));
    return (upserts.length || deletes.length) ? { upserts, deletes } : null;
  }

  function computePatchPayload(prevSnap, currState) {
    const payload = {};
    const currProfStr = JSON.stringify(currState.profile || {});
    if (prevSnap.profile !== currProfStr) payload.profile = currState.profile;

    const aDiff = diffList(prevSnap.allergens, currState.allergens, a => ({ id: a.id, name: a.name || '', note: a.note || '' }));
    if (aDiff) payload.allergens = aDiff;

    const cDiff = diffList(prevSnap.curriculumNotes, currState.curriculumNotes, n => ({ id: n.id, tag: n.tag || 'Umum', text: n.text || '' }));
    if (cDiff) payload.curriculumNotes = cDiff;

    const dDiff = diffList(prevSnap.dailyActivities, currState.dailyActivities, a => ({ id: a.id, ageGroup: a.ageGroup || 'all', time: a.time || '', approach: a.approach || 'Rutinitas', title: a.title || '', desc: a.desc || '' }));
    if (dDiff) payload.dailyActivities = dDiff;

    const wDiff = diffList(prevSnap.weeklyActivities, currState.weeklyActivities, w => ({ id: w.id, ageGroup: w.ageGroup || '15-24m', day: w.day || 'Senin', approach: w.approach || 'Montessori', title: w.title || '', desc: w.desc || '', done: Boolean(w.done) }));
    if (wDiff) payload.weeklyActivities = wDiff;

    const mDiff = diffList(prevSnap.milestones, currState.milestones, m => ({ id: m.id, ageGroup: m.ageGroup || '15-24m', domain: m.domain || 'Kognitif', age: m.age || '', text: m.text || '' }));
    if (mDiff) payload.milestones = mDiff;

    const fDiff = diffList(prevSnap.foodLogs, currState.foodLogs, f => ({ id: f.id, date: f.date || '', time: f.time || 'Sarapan', category: f.category || '', menu: f.menu || '', appetite: f.appetite || 'Biasa', status: f.status || 'Aman', notes: f.notes || '', isNew: Boolean(f.isNew) }));
    if (fDiff) payload.foodLogs = fDiff;

    const jDiff = diffList(prevSnap.journalEntries, currState.journalEntries, j => ({ id: j.id, date: j.date || '', tag: j.tag || 'Momen Harian', title: j.title || '', story: j.story || '', quote: j.quote || '', photo: j.photo || '' }));
    if (jDiff) payload.journalEntries = jDiff;

    // Diff dailyChecks
    const dcUpserts = [];
    const dcSeen = new Set();
    for (const [date, items] of Object.entries(currState.dailyChecks || {})) {
      for (const [actId, done] of Object.entries(items || {})) {
        if (!done) continue;
        const key = JSON.stringify([date, actId]);
        dcSeen.add(key);
        if (!prevSnap.dailyChecks[key]) dcUpserts.push({ date, activityId: actId, done: true });
      }
    }
    const dcDeletes = Object.keys(prevSnap.dailyChecks)
      .filter(k => !dcSeen.has(k))
      .map(k => {
        const [date, activityId] = JSON.parse(k);
        return { date, activityId };
      });
    if (dcUpserts.length || dcDeletes.length) {
      payload.dailyChecks = { upserts: dcUpserts, deletes: dcDeletes };
    }

    // Diff milestoneChecks
    const mcUpserts = [];
    const mcSeen = new Set();
    for (const [mId, rec] of Object.entries(currState.milestoneChecks || {})) {
      if (!rec) continue;
      mcSeen.add(mId);
      const norm = { done: Boolean(rec.done), date: rec.date || '', note: rec.note || '' };
      if (prevSnap.milestoneChecks[mId] !== JSON.stringify(norm)) {
        mcUpserts.push({ milestoneId: mId, ...norm });
      }
    }
    const mcDeletes = Object.keys(prevSnap.milestoneChecks).filter(id => !mcSeen.has(id));
    if (mcUpserts.length || mcDeletes.length) {
      payload.milestoneChecks = { upserts: mcUpserts, deletes: mcDeletes };
    }

    return payload;
  }

  async function replaceCloudState(targetState) {
    if (!IS_CLOUD_ENV) return false;
    setSyncStatus('saving', 'Menyimpan...');
    try {
      const snapshot = clone(targetState);
      const journals = Array.isArray(snapshot.journalEntries) ? snapshot.journalEntries : [];
      const putRes = await fetch(API_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...snapshot, journalEntries: [] })
      });
      if (!putRes.ok) throw new Error(`PUT gagal (${putRes.status})`);

      for (let i = 0; i < journals.length; i++) {
        const j = journals[i];
        const pRes = await fetch(API_URL, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            journalEntries: {
              upserts: [{
                id: j.id,
                date: j.date || '',
                tag: j.tag || 'Momen Harian',
                title: j.title || '',
                story: j.story || '',
                quote: j.quote || '',
                photo: j.photo || '',
                sortOrder: i
              }],
              deletes: []
            }
          })
        });
        if (!pRes.ok) throw new Error(`Upload foto jurnal gagal (${pRes.status})`);
      }

      lastSynced = buildSnapshot(snapshot);
      setSyncStatus('ok', 'Tersimpan');
      return true;
    } catch (err) {
      console.error(err);
      setSyncStatus('error', 'Offline');
      showToast('Gagal menyimpan ke database Cloudflare. Cek koneksi Anda.', 'error');
      return false;
    }
  }

  function queueCloudReplace(targetState) {
    const frozen = clone(targetState);
    dirtyBeforeInitialSync = true;
    clearTimeout(syncTimer);
    syncChain = syncChain.then(() => replaceCloudState(frozen));
    return syncChain;
  }

  function scheduleCloudPatch() {
    if (!IS_CLOUD_ENV) return;
    dirtyBeforeInitialSync = true;
    setSyncStatus('saving', 'Menyimpan...');
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncChain = syncChain.then(async () => {
        if (!lastSynced) {
          await replaceCloudState(state);
          return;
        }
        const payload = computePatchPayload(lastSynced, state);
        if (Object.keys(payload).length === 0) {
          setSyncStatus('ok', 'Tersimpan');
          return;
        }
        const targetSnap = buildSnapshot(state);
        try {
          const res = await fetch(API_URL, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (!res.ok) throw new Error(`PATCH gagal (${res.status})`);
          lastSynced = targetSnap;
          setSyncStatus('ok', 'Tersimpan');
        } catch (err) {
          console.error(err);
          setSyncStatus('error', 'Offline');
          showToast('Gagal sinkronisasi ke Cloudflare. Data tetap tersimpan sementara di browser.', 'error');
        }
      });
    }, 220);
  }

  async function syncFromCloud() {
    if (!IS_CLOUD_ENV) {
      setSyncStatus('', 'Lokal');
      return;
    }
    setSyncStatus('saving', 'Memuat...');
    try {
      const res = await fetch(API_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(`GET gagal (${res.status})`);
      const payload = await res.json();

      if (!payload.initialized) {
        if (!dirtyBeforeInitialSync) {
          await replaceCloudState(state);
        }
        return;
      }

      if (dirtyBeforeInitialSync) {
        lastSynced = buildSnapshot(payload.data);
        scheduleCloudPatch();
        return;
      }

      const fresh = normalizeCloudState(payload.data);
      Object.keys(state).forEach(k => delete state[k]);
      Object.assign(state, fresh);
      writeLocalCache(state);
      lastSynced = buildSnapshot(state);
      updateHeaderSubtitle();
      if (typeof window.RT_ON_STATE_CHANGE === 'function') window.RT_ON_STATE_CHANGE();
      setSyncStatus('ok', 'Tersimpan');
    } catch (err) {
      console.error(err);
      setSyncStatus('error', 'Offline');
    }
  }

  function saveState() {
    const okLocal = writeLocalCache(state);
    if (IS_CLOUD_ENV) {
      scheduleCloudPatch();
      return true;
    }
    if (!okLocal) {
      showToast('Penyimpanan browser penuh! Hapus foto lama atau Ekspor Backup JSON.', 'error');
    }
    return okLocal;
  }

  function showToast(msg, type = 'normal') {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'toast show' + (type === 'error' ? ' error' : '');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.classList.remove('show'); }, 2800);
  }

  function compressImageFile(file, maxWidth = 720, quality = 0.72) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => {
        const img = new Image();
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxWidth) {
            h = Math.round((h * maxWidth) / w);
            w = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ruang-tumbuh-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('File backup berhasil diunduh!');
  }

  function triggerImport() {
    const inp = document.getElementById('importJsonFile');
    if (inp) inp.click();
  }

  function updateHeaderSubtitle() {
    const el = document.getElementById('headerSubtitle');
    if (!el) return;
    const age = calcAgeInfo(state.profile.birthdate);
    el.textContent = `${state.profile.name} • ${age.text}`;
  }

  function initLayout(activePage) {
    const headerHost = document.getElementById('appHeader');
    const mobileHost = document.getElementById('appMobileNav');
    const modalHost = document.getElementById('appSharedModals');

    if (headerHost) {
      headerHost.innerHTML = `
        <header class="topbar">
          <div class="topbar-inner">
            <a class="brand" href="index.html">
              <div class="brand-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22c4-3 7-7 7-11a7 7 0 1 0-14 0c0 4 3 8 7 11z"/>
                  <path d="M12 22V10"/><path d="M12 13c2-2 4-2 5-2"/><path d="M12 15c-2-2-4-2-5-2"/>
                </svg>
              </div>
              <div class="brand-text">
                <strong>Ruang Tumbuh</strong>
                <span id="headerSubtitle">Jurnal Golden Age</span>
              </div>
            </a>

            <nav class="nav-desktop" aria-label="Menu Utama">
              ${NAV_ITEMS.map(item => `<a class="nav-btn ${item.key === activePage ? 'active' : ''}" href="${item.href}">${item.label}</a>`).join('')}
            </nav>

            <div class="top-actions">
              <span class="sync-pill" id="syncStatus">${IS_CLOUD_ENV ? 'Memuat...' : 'Lokal'}</span>
              <button class="btn btn-soft btn-sm" id="btnOpenProfile" type="button" title="Profil & Backup Data">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6"/>
                </svg>
                <span>Profil</span>
              </button>
            </div>
          </div>
        </header>
      `;
    }

    if (mobileHost) {
      mobileHost.innerHTML = `
        <nav class="nav-mobile" aria-label="Menu Mobile">
          ${NAV_ITEMS.map(item => `
            <a class="mob-btn ${item.key === activePage ? 'active' : ''}" href="${item.href}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${item.icon}</svg>
              <span>${item.mobLabel}</span>
            </a>
          `).join('')}
        </nav>
      `;
    }

    if (modalHost) {
      modalHost.innerHTML = `
        <div class="modal-backdrop" id="profileModal">
          <div class="modal-box">
            <button class="modal-close" id="closeProfileModal" type="button" aria-label="Tutup">&times;</button>
            <h3 style="font-size:1.35rem; margin-bottom:4px;">Profil Anak & Backup</h3>
            <p style="font-size:0.84rem; color:var(--muted); margin-bottom:16px;">Data otomatis tersinkron ke Cloudflare D1 dan di-cache di perangkat ini.</p>
            <form id="formProfile" class="form-grid">
              <div class="field">
                <label>Nama Panggilan Anak</label>
                <input type="text" id="profName" required />
              </div>
              <div class="field">
                <label>Tanggal Lahir</label>
                <input type="date" id="profBirthdate" required />
              </div>
              <div class="field">
                <label>Catatan / Motto Keluarga</label>
                <textarea id="profNote"></textarea>
              </div>
              <button type="submit" class="btn btn-primary">Simpan Profil</button>
            </form>

            <hr style="border:none; border-top:1px solid var(--border); margin:18px 0;" />

            <div style="display:flex; flex-direction:column; gap:8px;">
              <strong style="font-size:0.88rem;">Backup & Pemulihan Data</strong>
              <div style="display:flex; flex-wrap:wrap; gap:8px;">
                <button type="button" class="btn btn-soft btn-sm" id="btnExportJsonModal">Ekspor Backup (.json)</button>
                <button type="button" class="btn btn-soft btn-sm" id="btnImportJsonModal">Impor Backup (.json)</button>
                <button type="button" class="btn btn-danger-soft btn-sm" id="btnResetAll">Reset ke Awal</button>
              </div>
              <input type="file" id="importJsonFile" accept="application/json" class="hidden" />
            </div>
          </div>
        </div>
        <div class="toast" id="toast"></div>
      `;

      const profileModal = document.getElementById('profileModal');
      document.getElementById('btnOpenProfile').addEventListener('click', () => {
        document.getElementById('profName').value = state.profile.name || '';
        document.getElementById('profBirthdate').value = state.profile.birthdate || getDefaultBirthdate();
        document.getElementById('profNote').value = state.profile.note || '';
        profileModal.classList.add('open');
      });

      document.getElementById('closeProfileModal').addEventListener('click', () => profileModal.classList.remove('open'));
      profileModal.addEventListener('click', e => { if (e.target === profileModal) profileModal.classList.remove('open'); });

      document.getElementById('formProfile').addEventListener('submit', e => {
        e.preventDefault();
        state.profile = {
          name: document.getElementById('profName').value.trim() || 'Si Kecil',
          birthdate: document.getElementById('profBirthdate').value,
          note: document.getElementById('profNote').value.trim()
        };
        saveState();
        updateHeaderSubtitle();
        profileModal.classList.remove('open');
        if (typeof window.RT_ON_STATE_CHANGE === 'function') window.RT_ON_STATE_CHANGE();
        showToast('Profil anak diperbarui!');
      });

      document.getElementById('btnExportJsonModal').addEventListener('click', exportBackup);
      document.getElementById('btnImportJsonModal').addEventListener('click', triggerImport);

      document.getElementById('importJsonFile').addEventListener('change', e => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async ev => {
          try {
            const imported = JSON.parse(ev.target.result);
            if (!imported.profile || !Array.isArray(imported.dailyActivities)) {
              throw new Error('Format tidak valid');
            }
            const next = mergeMissingDefaults(imported);
            Object.keys(state).forEach(k => delete state[k]);
            Object.assign(state, next);
            writeLocalCache(state);
            updateHeaderSubtitle();
            profileModal.classList.remove('open');
            if (typeof window.RT_ON_STATE_CHANGE === 'function') window.RT_ON_STATE_CHANGE();
            if (IS_CLOUD_ENV) {
              const ok = await queueCloudReplace(state);
              if (ok) showToast('Backup berhasil dipulihkan ke Cloudflare D1!');
            } else {
              showToast('Backup berhasil dipulihkan secara lokal!');
            }
          } catch {
            showToast('File backup tidak valid.', 'error');
          }
        };
        reader.readAsText(file);
        e.target.value = '';
      });

      document.getElementById('btnResetAll').addEventListener('click', async () => {
        if (!confirm('Yakin ingin menghapus semua perubahan dan kembali ke data awal? Disarankan Ekspor Backup terlebih dahulu.')) return;
        const fresh = buildDefaultState();
        Object.keys(state).forEach(k => delete state[k]);
        Object.assign(state, fresh);
        writeLocalCache(state);
        updateHeaderSubtitle();
        profileModal.classList.remove('open');
        if (typeof window.RT_ON_STATE_CHANGE === 'function') window.RT_ON_STATE_CHANGE();
        if (IS_CLOUD_ENV) {
          const ok = await queueCloudReplace(state);
          if (ok) showToast('Database Cloudflare dikembalikan ke awal.');
        } else {
          showToast('Data dikembalikan ke awal.');
        }
      });
    }

    updateHeaderSubtitle();
    syncFromCloud();
  }

  return {
    get state() { return state; },
    saveState,
    getTodayISO,
    getDefaultBirthdate,
    uid,
    esc,
    formatDateID,
    calcAgeInfo,
    getAgeGroupId,
    getAgeGroupMeta,
    approachTagClass,
    showToast,
    compressImageFile,
    exportBackup,
    triggerImport,
    updateHeaderSubtitle,
    initLayout
  };
})();
