(function () {
  const RT = window.RT;
  const D = window.RT_DATA;

  function getUrlAgeParam(allowAll) {
    const param = new URLSearchParams(window.location.search).get('usia');
    if (allowAll && param === 'all') return 'all';
    if (param && D.AGE_GROUPS.some(g => g.id === param)) return param;
    return null;
  }

  function currentChildAgeGroup() {
    const age = RT.calcAgeInfo(RT.state.profile.birthdate);
    return RT.getAgeGroupId(age.months);
  }

  function ageGroupBadgeText(id) {
    if (id === 'all') return 'Semua Usia';
    return RT.getAgeGroupMeta(id).shortLabel;
  }

  function renderAgePills(containerEl, selectedId, includeAll) {
    const pills = [];
    if (includeAll) {
      pills.push(`<button type="button" class="pill-btn ${selectedId === 'all' ? 'age-active' : ''}" data-age-pick="all">Semua Usia</button>`);
    }
    D.AGE_GROUPS.forEach(g => {
      pills.push(`<button type="button" class="pill-btn ${selectedId === g.id ? 'age-active' : ''}" data-age-pick="${g.id}">${RT.esc(g.shortLabel)}</button>`);
    });
    containerEl.innerHTML = `<span class="filter-label">Usia:</span>` + pills.join('');
  }

  // ==================== 1. BERANDA ====================
  function initHome() {
    function render() {
      const state = RT.state;
      const age = RT.calcAgeInfo(state.profile.birthdate);
      const childGroupId = RT.getAgeGroupId(age.months);
      const childGroupMeta = RT.getAgeGroupMeta(childGroupId);
      const today = RT.getTodayISO();

      document.getElementById('heroAgeBadge').textContent = `🌱 Usia ${age.text} • ${childGroupMeta.stage}`;
      document.getElementById('heroTitle').textContent = `Halo, Bunda & ${state.profile.name}!`;
      document.getElementById('heroNote').textContent = state.profile.note || '';

      // Allergy Banner
      const banner = document.getElementById('homeAllergyBanner');
      const listEl = document.getElementById('homeAllergyList');
      if (state.allergens.length === 0) {
        banner.classList.add('hidden');
      } else {
        banner.classList.remove('hidden');
        listEl.innerHTML = state.allergens
          .map(a => `<span class="allergen-chip" style="margin-right:6px;">${RT.esc(a.name)}</span>`)
          .join('');
      }

      // KPIs
      const todayChecks = state.dailyChecks[today] || {};
      const visibleDaily = state.dailyActivities.filter(a => a.ageGroup === 'all' || a.ageGroup === childGroupId);
      const doneActs = visibleDaily.filter(a => todayChecks[a.id]).length;
      document.getElementById('statActivities').textContent = `${doneActs}/${visibleDaily.length}`;

      const groupMs = state.milestones.filter(m => m.ageGroup === childGroupId);
      const doneMs = groupMs.filter(m => state.milestoneChecks[m.id]?.done).length;
      const pctMs = groupMs.length ? Math.round((doneMs / groupMs.length) * 100) : 0;
      document.getElementById('statChecklist').textContent = `${pctMs}%`;
      document.getElementById('statChecklistSub').textContent = `${doneMs}/${groupMs.length} (${childGroupMeta.shortLabel})`;

      const foodToday = state.foodLogs.filter(f => f.date === today);
      const hasAllergyToday = foodToday.some(f => f.status === 'Alergi');
      const hasWatchToday = foodToday.some(f => f.status === 'Waspada');
      document.getElementById('statFoodToday').textContent = `${foodToday.length}`;
      document.getElementById('statFoodSub').textContent =
        foodToday.length === 0 ? 'Belum ada catatan' :
        hasAllergyToday ? 'Ada reaksi alergi!' :
        hasWatchToday ? 'Ada menu dipantau' : 'Semua aman';

      document.getElementById('statJournal').textContent = `${state.journalEntries.length}`;

      // Roadmap 15 Bulan - 6 Tahun
      document.getElementById('homeAgeRoadmap').innerHTML = D.AGE_GROUPS.map(g => {
        const items = state.milestones.filter(m => m.ageGroup === g.id);
        const done = items.filter(m => state.milestoneChecks[m.id]?.done).length;
        const pct = items.length ? Math.round((done / items.length) * 100) : 0;
        const isCurrent = g.id === childGroupId;
        return `
          <a href="ceklist.html?usia=${g.id}" class="stage-card ${isCurrent ? 'active' : ''}">
            <strong>${RT.esc(g.shortLabel)} ${isCurrent ? '• Kini' : ''}</strong>
            <span>${RT.esc(g.stage)}</span>
            <div class="progress-wrap" style="height:6px; margin:6px 0 2px;">
              <div class="progress-bar" style="width:${pct}%;"></div>
            </div>
            <span style="font-weight:700; color:var(--wood);">${done}/${items.length} (${pct}%)</span>
          </a>
        `;
      }).join('');

      // Preview Aktivitas Hari Ini
      const homeActWrap = document.getElementById('homeTodayActivities');
      const previewActs = visibleDaily.slice(0, 5);
      if (previewActs.length === 0) {
        homeActWrap.innerHTML = `<div class="empty-state">Belum ada aktivitas untuk rentang usia ini.</div>`;
      } else {
        homeActWrap.innerHTML = previewActs.map(a => {
          const done = !!todayChecks[a.id];
          return `
            <div class="check-item ${done ? 'done' : ''}">
              <input type="checkbox" class="check-box" data-home-act-toggle="${RT.esc(a.id)}" ${done ? 'checked' : ''} />
              <div class="check-body">
                <div class="check-title">${RT.esc(a.title)}</div>
                <div class="check-meta">
                  <span style="font-size:0.75rem; color:var(--muted);">${RT.esc(a.time)}</span>
                  <span class="tag ${RT.approachTagClass(a.approach)}">${RT.esc(a.approach)}</span>
                </div>
              </div>
            </div>
          `;
        }).join('');
      }

      // Preview Makan Hari Ini
      const homeFoodWrap = document.getElementById('homeTodayFood');
      if (foodToday.length === 0) {
        homeFoodWrap.innerHTML = `<div class="empty-state">Belum ada catatan makan hari ini. Yuk catat di menu Makan & Alergi!</div>`;
      } else {
        homeFoodWrap.innerHTML = foodToday.slice(0, 4).map(f => {
          const badgeClass = f.status === 'Alergi' ? 'tag-allergy' : f.status === 'Waspada' ? 'tag-watch' : 'tag-safe';
          return `
            <div class="food-item status-${RT.esc(f.status)}" style="padding:10px 12px;">
              <div class="food-head">
                <div>
                  <strong style="font-size:0.89rem;">${RT.esc(f.menu)}</strong>
                  <div style="font-size:0.76rem; color:var(--muted);">${RT.esc(f.time)} • Porsi: ${RT.esc(f.appetite)}</div>
                </div>
                <span class="tag ${badgeClass}">${RT.esc(f.status)}</span>
              </div>
            </div>
          `;
        }).join('');
      }
    }

    document.getElementById('homeTodayActivities').addEventListener('change', e => {
      const id = e.target.dataset.homeActToggle;
      if (!id) return;
      const today = RT.getTodayISO();
      if (!RT.state.dailyChecks[today]) RT.state.dailyChecks[today] = {};
      RT.state.dailyChecks[today][id] = e.target.checked;
      RT.saveState();
      render();
    });

    document.getElementById('btnExportJsonHome').addEventListener('click', RT.exportBackup);
    document.getElementById('btnImportJsonTrigger').addEventListener('click', RT.triggerImport);

    window.RT_ON_STATE_CHANGE = render;
    render();
  }

  // ==================== 2. KURIKULUM ====================
  function initCurriculum() {
    let selectedAge = getUrlAgeParam(false) || currentChildAgeGroup();

    function render() {
      const meta = RT.getAgeGroupMeta(selectedAge);
      const childAgeId = currentChildAgeGroup();
      renderAgePills(document.getElementById('curriculumAgeBar'), selectedAge, false);

      document.getElementById('curriculumAgeHint').innerHTML =
        `Menampilkan panduan 4 pendekatan untuk rentang <strong>${RT.esc(meta.label)} (${RT.esc(meta.stage)})</strong>` +
        (selectedAge === childAgeId ? ' — sesuai usia anak saat ini.' : '.');

      document.getElementById('curriculumGrid').innerHTML = D.CURRICULUM_GUIDES.map(p => `
        <article class="card pillar-card ${p.cls}">
          <div class="row-between">
            <h3 style="font-size:1.25rem;">${RT.esc(p.key)}</h3>
            <span class="tag ${p.tagCls}">${RT.esc(p.badge)}</span>
          </div>
          <p style="font-size:0.88rem; color:var(--muted);">${RT.esc(p.summary)}</p>
          <div>
            <strong style="font-size:0.82rem; color:var(--wood);">Fokus ${RT.esc(meta.label)}:</strong>
            <ul style="margin-top:6px;">
              ${(p.byAge[selectedAge] || []).map(b => `<li>${RT.esc(b)}</li>`).join('')}
            </ul>
          </div>
        </article>
      `).join('');

      const noteWrap = document.getElementById('curriculumNotesList');
      if (!RT.state.curriculumNotes.length) {
        noteWrap.innerHTML = `<div class="empty-state">Belum ada catatan pribadi.</div>`;
      } else {
        noteWrap.innerHTML = RT.state.curriculumNotes.map(n => `
          <div class="check-item" style="align-items:center;">
            <div class="check-body">
              <div style="font-size:0.9rem;">${RT.esc(n.text)}</div>
              <div class="check-meta"><span class="tag ${RT.approachTagClass(n.tag)}">${RT.esc(n.tag)}</span></div>
            </div>
            <button type="button" class="btn btn-soft btn-sm" data-del-cn="${RT.esc(n.id)}">Hapus</button>
          </div>
        `).join('');
      }
    }

    document.getElementById('curriculumAgeBar').addEventListener('click', e => {
      const pick = e.target.dataset.agePick;
      if (!pick) return;
      selectedAge = pick;
      render();
    });

    document.getElementById('formCurriculumNote').addEventListener('submit', e => {
      e.preventDefault();
      const text = document.getElementById('curriculumNoteInput').value.trim();
      const tag = document.getElementById('curriculumNoteTag').value;
      if (!text) return;
      RT.state.curriculumNotes.unshift({ id: RT.uid('cn'), text, tag });
      RT.saveState();
      e.target.reset();
      render();
      RT.showToast('Catatan kurikulum disimpan!');
    });

    document.getElementById('curriculumNotesList').addEventListener('click', e => {
      const id = e.target.dataset.delCn;
      if (!id) return;
      RT.state.curriculumNotes = RT.state.curriculumNotes.filter(n => n.id !== id);
      RT.saveState();
      render();
    });

    window.RT_ON_STATE_CHANGE = render;
    render();
  }

  // ==================== 3. AKTIVITAS ====================
  function initActivities() {
    let currentDate = RT.getTodayISO();
    let dailyAgeFilter = getUrlAgeParam(true) || currentChildAgeGroup();
    let dailyApproachFilter = 'Semua';
    let weeklyAgeFilter = getUrlAgeParam(true) || currentChildAgeGroup();

    function renderDaily() {
      document.getElementById('activityDatePicker').value = currentDate;
      renderAgePills(document.getElementById('dailyAgeFilterBar'), dailyAgeFilter, true);

      const checks = RT.state.dailyChecks[currentDate] || {};
      const byAge = RT.state.dailyActivities.filter(a => {
        if (dailyAgeFilter === 'all') return true;
        return a.ageGroup === 'all' || a.ageGroup === dailyAgeFilter;
      });

      const done = byAge.filter(a => checks[a.id]).length;
      const total = byAge.length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      document.getElementById('dailyProgressPill').textContent = `${done} / ${total} selesai`;
      document.getElementById('dailyProgressBar').style.width = `${pct}%`;

      const filtered = dailyApproachFilter === 'Semua'
        ? byAge
        : byAge.filter(a => a.approach === dailyApproachFilter);

      const wrap = document.getElementById('dailyListContainer');
      if (filtered.length === 0) {
        wrap.innerHTML = `<div class="empty-state">Tidak ada aktivitas harian pada filter ini.</div>`;
        return;
      }

      wrap.innerHTML = filtered.map(a => {
        const isDone = !!checks[a.id];
        return `
          <div class="check-item ${isDone ? 'done' : ''}">
            <input type="checkbox" class="check-box" data-daily-toggle="${RT.esc(a.id)}" ${isDone ? 'checked' : ''} />
            <div class="check-body">
              <div class="check-title">${RT.esc(a.title)}</div>
              ${a.desc ? `<div class="check-desc">${RT.esc(a.desc)}</div>` : ''}
              <div class="check-meta">
                <span style="font-size:0.78rem; font-weight:600; color:var(--wood);">${RT.esc(a.time)}</span>
                <span class="tag ${RT.approachTagClass(a.approach)}">${RT.esc(a.approach)}</span>
                <span class="tag tag-age">${RT.esc(ageGroupBadgeText(a.ageGroup))}</span>
              </div>
            </div>
            <button type="button" class="btn btn-soft btn-sm" data-del-daily="${RT.esc(a.id)}">Hapus</button>
          </div>
        `;
      }).join('');
    }

    function renderWeekly() {
      renderAgePills(document.getElementById('weeklyAgeFilterBar'), weeklyAgeFilter, true);
      const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
      const pool = weeklyAgeFilter === 'all'
        ? RT.state.weeklyActivities
        : RT.state.weeklyActivities.filter(w => w.ageGroup === weeklyAgeFilter);

      document.getElementById('weeklyGridContainer').innerHTML = days.map(day => {
        const items = pool.filter(w => w.day === day);
        const doneCount = items.filter(w => w.done).length;
        return `
          <div class="card card-sm" style="margin-bottom:0;">
            <div class="day-card-title">
              <h3 style="font-size:1.05rem;">${day}</h3>
              <span class="tag tag-daily">${doneCount}/${items.length}</span>
            </div>
            ${items.length === 0 ? `<div style="font-size:0.84rem; color:var(--muted);">Belum ada aktivitas.</div>` : items.map(w => `
              <div class="check-item ${w.done ? 'done' : ''}" style="padding:10px 12px;">
                <input type="checkbox" class="check-box" data-weekly-toggle="${RT.esc(w.id)}" ${w.done ? 'checked' : ''} />
                <div class="check-body">
                  <div class="check-title" style="font-size:0.88rem;">${RT.esc(w.title)}</div>
                  ${w.desc ? `<div class="check-desc" style="font-size:0.79rem;">${RT.esc(w.desc)}</div>` : ''}
                  <div class="check-meta">
                    <span class="tag ${RT.approachTagClass(w.approach)}">${RT.esc(w.approach)}</span>
                    <span class="tag tag-age">${RT.esc(ageGroupBadgeText(w.ageGroup))}</span>
                  </div>
                </div>
                <button type="button" class="btn btn-soft btn-sm" style="padding:4px 8px;" data-del-weekly="${RT.esc(w.id)}" title="Hapus">&times;</button>
              </div>
            `).join('')}
          </div>
        `;
      }).join('');
    }

    function render() {
      renderDaily();
      renderWeekly();
    }

    // Set default age dropdown in add forms
    document.getElementById('dailyAge').value = currentChildAgeGroup();
    document.getElementById('weeklyAge').value = currentChildAgeGroup();

    // Subtabs
    document.querySelectorAll('[data-subtab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const isDaily = btn.dataset.subtab === 'daily';
        document.getElementById('subDailyBtn').classList.toggle('active', isDaily);
        document.getElementById('subWeeklyBtn').classList.toggle('active', !isDaily);
        document.getElementById('viewDaily').classList.toggle('hidden', !isDaily);
        document.getElementById('viewWeekly').classList.toggle('hidden', isDaily);
      });
    });

    document.getElementById('activityDatePicker').addEventListener('change', e => {
      currentDate = e.target.value || RT.getTodayISO();
      renderDaily();
    });

    document.getElementById('dailyAgeFilterBar').addEventListener('click', e => {
      const pick = e.target.dataset.agePick;
      if (!pick) return;
      dailyAgeFilter = pick;
      renderDaily();
    });

    document.getElementById('dailyFilterBar').addEventListener('click', e => {
      const val = e.target.dataset.dailyFilter;
      if (!val) return;
      dailyApproachFilter = val;
      document.querySelectorAll('[data-daily-filter]').forEach(b => b.classList.toggle('active', b.dataset.dailyFilter === val));
      renderDaily();
    });

    document.getElementById('toggleDailyFormBtn').addEventListener('click', () => {
      document.getElementById('dailyFormCard').classList.toggle('hidden');
    });
    document.getElementById('cancelDailyFormBtn').addEventListener('click', () => {
      document.getElementById('dailyFormCard').classList.add('hidden');
    });
    document.getElementById('formDailyActivity').addEventListener('submit', e => {
      e.preventDefault();
      RT.state.dailyActivities.push({
        id: RT.uid('d'),
        ageGroup: document.getElementById('dailyAge').value,
        time: document.getElementById('dailyTime').value.trim(),
        approach: document.getElementById('dailyApproach').value,
        title: document.getElementById('dailyTitle').value.trim(),
        desc: document.getElementById('dailyDesc').value.trim()
      });
      RT.saveState();
      e.target.reset();
      document.getElementById('dailyAge').value = currentChildAgeGroup();
      document.getElementById('dailyFormCard').classList.add('hidden');
      renderDaily();
      RT.showToast('Aktivitas harian ditambahkan!');
    });

    document.getElementById('dailyListContainer').addEventListener('change', e => {
      const id = e.target.dataset.dailyToggle;
      if (!id) return;
      if (!RT.state.dailyChecks[currentDate]) RT.state.dailyChecks[currentDate] = {};
      RT.state.dailyChecks[currentDate][id] = e.target.checked;
      RT.saveState();
      renderDaily();
    });

    document.getElementById('dailyListContainer').addEventListener('click', e => {
      const id = e.target.dataset.delDaily;
      if (!id) return;
      if (!confirm('Hapus aktivitas harian ini?')) return;
      RT.state.dailyActivities = RT.state.dailyActivities.filter(a => a.id !== id);
      RT.saveState();
      renderDaily();
    });

    document.getElementById('weeklyAgeFilterBar').addEventListener('click', e => {
      const pick = e.target.dataset.agePick;
      if (!pick) return;
      weeklyAgeFilter = pick;
      renderWeekly();
    });

    document.getElementById('toggleWeeklyFormBtn').addEventListener('click', () => {
      document.getElementById('weeklyFormCard').classList.toggle('hidden');
    });
    document.getElementById('cancelWeeklyFormBtn').addEventListener('click', () => {
      document.getElementById('weeklyFormCard').classList.add('hidden');
    });
    document.getElementById('resetWeeklyChecksBtn').addEventListener('click', () => {
      if (!confirm('Reset semua tanda selesai pada rentang usia yang tampil?')) return;
      RT.state.weeklyActivities.forEach(w => {
        if (weeklyAgeFilter === 'all' || w.ageGroup === weeklyAgeFilter) w.done = false;
      });
      RT.saveState();
      renderWeekly();
      RT.showToast('Ceklis mingguan direset!');
    });

    document.getElementById('formWeeklyActivity').addEventListener('submit', e => {
      e.preventDefault();
      RT.state.weeklyActivities.push({
        id: RT.uid('w'),
        day: document.getElementById('weeklyDay').value,
        ageGroup: document.getElementById('weeklyAge').value,
        approach: document.getElementById('weeklyApproach').value,
        title: document.getElementById('weeklyTitle').value.trim(),
        desc: document.getElementById('weeklyDesc').value.trim(),
        done: false
      });
      RT.saveState();
      e.target.reset();
      document.getElementById('weeklyAge').value = currentChildAgeGroup();
      document.getElementById('weeklyFormCard').classList.add('hidden');
      renderWeekly();
      RT.showToast('Aktivitas mingguan ditambahkan!');
    });

    document.getElementById('weeklyGridContainer').addEventListener('change', e => {
      const id = e.target.dataset.weeklyToggle;
      if (!id) return;
      const item = RT.state.weeklyActivities.find(w => w.id === id);
      if (item) { item.done = e.target.checked; RT.saveState(); renderWeekly(); }
    });

    document.getElementById('weeklyGridContainer').addEventListener('click', e => {
      const id = e.target.dataset.delWeekly;
      if (!id) return;
      RT.state.weeklyActivities = RT.state.weeklyActivities.filter(w => w.id !== id);
      RT.saveState();
      renderWeekly();
    });

    window.RT_ON_STATE_CHANGE = render;
    render();
  }

  // ==================== 4. CEKLIST PERKEMBANGAN ====================
  function initChecklist() {
    let ageFilter = getUrlAgeParam(true) || currentChildAgeGroup();
    let domainFilter = 'Semua';
    let statusFilter = 'all';

    function render() {
      const state = RT.state;
      renderAgePills(document.getElementById('msAgeFilterBar'), ageFilter, true);

      const scope = ageFilter === 'all'
        ? state.milestones
        : state.milestones.filter(m => m.ageGroup === ageFilter);

      const total = scope.length;
      const done = scope.filter(m => state.milestoneChecks[m.id]?.done).length;
      const pct = total ? Math.round((done / total) * 100) : 0;

      const labelTitle = ageFilter === 'all'
        ? 'Progres Semua Usia (15 Bln – 6 Thn)'
        : `Progres Rentang ${RT.getAgeGroupMeta(ageFilter).label}`;
      document.getElementById('msSummaryTitle').textContent = labelTitle;
      document.getElementById('msOverallBadge').textContent = `${done} / ${total} (${pct}%)`;
      document.getElementById('msOverallBar').style.width = `${pct}%`;

      // Ringkasan semua rentang usia
      document.getElementById('msAllAgesSummary').innerHTML = D.AGE_GROUPS.map(g => {
        const list = state.milestones.filter(m => m.ageGroup === g.id);
        const dCount = list.filter(m => state.milestoneChecks[m.id]?.done).length;
        const p = list.length ? Math.round((dCount / list.length) * 100) : 0;
        return `
          <div class="mini-progress-box">
            <div class="row-between" style="font-size:0.75rem; font-weight:700;">
              <span>${RT.esc(g.shortLabel)}</span><span>${dCount}/${list.length}</span>
            </div>
            <div class="progress-wrap" style="height:6px; margin:5px 0 0;">
              <div class="progress-bar" style="width:${p}%;"></div>
            </div>
          </div>
        `;
      }).join('');

      // Progres per aspek
      document.getElementById('msDomainBars').innerHTML = D.DOMAINS.map(d => {
        const list = scope.filter(m => m.domain === d);
        const dDone = list.filter(m => state.milestoneChecks[m.id]?.done).length;
        const dPct = list.length ? Math.round((dDone / list.length) * 100) : 0;
        return `
          <div class="mini-progress-box">
            <div class="row-between" style="font-size:0.77rem; font-weight:700;">
              <span>${RT.esc(d)}</span><span>${dDone}/${list.length}</span>
            </div>
            <div class="progress-wrap" style="height:7px; margin:6px 0 0;">
              <div class="progress-bar" style="width:${dPct}%;"></div>
            </div>
          </div>
        `;
      }).join('');

      const filtered = scope.filter(m => {
        const okDomain = domainFilter === 'Semua' || m.domain === domainFilter;
        const isDone = !!state.milestoneChecks[m.id]?.done;
        const okStatus = statusFilter === 'all' || (statusFilter === 'done' && isDone) || (statusFilter === 'todo' && !isDone);
        return okDomain && okStatus;
      });

      const wrap = document.getElementById('milestoneListContainer');
      if (filtered.length === 0) {
        wrap.innerHTML = `<div class="empty-state">Tidak ada indikator ceklist yang sesuai filter.</div>`;
        return;
      }

      wrap.innerHTML = filtered.map(m => {
        const rec = state.milestoneChecks[m.id] || { done: false, date: '', note: '' };
        return `
          <div class="check-item ${rec.done ? 'done' : ''}">
            <input type="checkbox" class="check-box" data-ms-toggle="${RT.esc(m.id)}" ${rec.done ? 'checked' : ''} />
            <div class="check-body">
              <div class="check-title">${RT.esc(m.text)}</div>
              <div class="check-meta">
                <span class="tag tag-age">${RT.esc(ageGroupBadgeText(m.ageGroup))}</span>
                <span class="tag tag-daily">${RT.esc(m.domain)}</span>
                <span style="font-size:0.75rem; color:var(--muted);">${RT.esc(m.age)}</span>
              </div>
              <div class="ms-note-row">
                <input type="date" value="${RT.esc(rec.date)}" data-ms-date="${RT.esc(m.id)}" title="Tanggal tercapai" />
                <input type="text" value="${RT.esc(rec.note)}" data-ms-note="${RT.esc(m.id)}" placeholder="Catatan kecil..." style="flex:1; min-width:160px;" />
              </div>
            </div>
            <button type="button" class="btn btn-soft btn-sm" style="padding:4px 8px;" data-del-ms="${RT.esc(m.id)}" title="Hapus">&times;</button>
          </div>
        `;
      }).join('');
    }

    document.getElementById('msAgeGroup').value = currentChildAgeGroup();

    document.getElementById('toggleMilestoneFormBtn').addEventListener('click', () => {
      document.getElementById('milestoneFormCard').classList.toggle('hidden');
    });
    document.getElementById('cancelMilestoneFormBtn').addEventListener('click', () => {
      document.getElementById('milestoneFormCard').classList.add('hidden');
    });
    document.getElementById('formMilestone').addEventListener('submit', e => {
      e.preventDefault();
      const groupId = document.getElementById('msAgeGroup').value;
      RT.state.milestones.push({
        id: RT.uid('m'),
        ageGroup: groupId,
        domain: document.getElementById('msDomain').value,
        age: document.getElementById('msAgeLabel').value.trim() || RT.getAgeGroupMeta(groupId).shortLabel,
        text: document.getElementById('msText').value.trim()
      });
      RT.saveState();
      e.target.reset();
      document.getElementById('msAgeGroup').value = groupId;
      document.getElementById('milestoneFormCard').classList.add('hidden');
      render();
      RT.showToast('Ceklist baru ditambahkan!');
    });

    document.getElementById('msAgeFilterBar').addEventListener('click', e => {
      const pick = e.target.dataset.agePick;
      if (!pick) return;
      ageFilter = pick;
      render();
    });

    document.getElementById('msFilterBar').addEventListener('click', e => {
      const val = e.target.dataset.msDomain;
      if (!val) return;
      domainFilter = val;
      document.querySelectorAll('[data-ms-domain]').forEach(b => b.classList.toggle('active', b.dataset.msDomain === val));
      render();
    });

    document.getElementById('msStatusBar').addEventListener('click', e => {
      const val = e.target.dataset.msStatus;
      if (!val) return;
      statusFilter = val;
      document.querySelectorAll('[data-ms-status]').forEach(b => b.classList.toggle('active', b.dataset.msStatus === val));
      render();
    });

    document.getElementById('milestoneListContainer').addEventListener('change', e => {
      const tId = e.target.dataset.msToggle;
      const dId = e.target.dataset.msDate;
      const nId = e.target.dataset.msNote;
      if (tId) {
        if (!RT.state.milestoneChecks[tId]) RT.state.milestoneChecks[tId] = { done: false, date: '', note: '' };
        RT.state.milestoneChecks[tId].done = e.target.checked;
        if (e.target.checked && !RT.state.milestoneChecks[tId].date) {
          RT.state.milestoneChecks[tId].date = RT.getTodayISO();
        }
        RT.saveState();
        render();
      } else if (dId) {
        if (!RT.state.milestoneChecks[dId]) RT.state.milestoneChecks[dId] = { done: false, date: '', note: '' };
        RT.state.milestoneChecks[dId].date = e.target.value;
        RT.saveState();
      } else if (nId) {
        if (!RT.state.milestoneChecks[nId]) RT.state.milestoneChecks[nId] = { done: false, date: '', note: '' };
        RT.state.milestoneChecks[nId].note = e.target.value;
        RT.saveState();
      }
    });

    document.getElementById('milestoneListContainer').addEventListener('click', e => {
      const id = e.target.dataset.delMs;
      if (!id) return;
      if (!confirm('Hapus indikator ceklist ini?')) return;
      RT.state.milestones = RT.state.milestones.filter(m => m.id !== id);
      delete RT.state.milestoneChecks[id];
      RT.saveState();
      render();
    });

    window.RT_ON_STATE_CHANGE = render;
    render();
  }

  // ==================== 5. MAKAN & ALERGI ====================
  function initFood() {
    let foodFilter = 'Semua';
    let editingFoodId = null;

    function checkLiveAllergenWarning() {
      const input = document.getElementById('foodMenu');
      const box = document.getElementById('liveAllergenWarning');
      const val = (input.value || '').toLowerCase().trim();
      if (!val) { box.classList.add('hidden'); return; }
      const matched = RT.state.allergens.filter(a => a.name.trim() && val.includes(a.name.trim().toLowerCase()));
      if (matched.length > 0) {
        box.innerHTML = `<strong>Perhatian!</strong> Menu mengandung bahan dari daftar pantangan alergi: <strong>${matched.map(m => RT.esc(m.name)).join(', ')}</strong>.`;
        box.classList.remove('hidden');
      } else {
        box.classList.add('hidden');
      }
    }

    function renderAllergens() {
      const wrap = document.getElementById('allergenChipsContainer');
      const notesEl = document.getElementById('allergenDetailNotes');
      if (RT.state.allergens.length === 0) {
        wrap.innerHTML = `<span style="font-size:0.84rem;">Belum ada alergen terdaftar.</span>`;
        notesEl.innerHTML = '';
      } else {
        wrap.innerHTML = RT.state.allergens.map(a => `
          <span class="allergen-chip">
            ${RT.esc(a.name)}
            <button type="button" data-del-allergen="${RT.esc(a.id)}" title="Hapus alergen">&times;</button>
          </span>
        `).join('');
        notesEl.innerHTML = RT.state.allergens
          .filter(a => a.note)
          .map(a => `• <strong>${RT.esc(a.name)}:</strong> ${RT.esc(a.note)}`)
          .join('<br/>');
      }
      checkLiveAllergenWarning();
    }

    function renderLogs() {
      const q = (document.getElementById('foodSearch').value || '').toLowerCase().trim();
      const filtered = RT.state.foodLogs
        .filter(f => {
          const okFilter = foodFilter === 'Semua'
            || (foodFilter === 'Baru' && f.isNew)
            || f.status === foodFilter;
          const okSearch = !q || `${f.menu} ${f.category} ${f.notes} ${f.time}`.toLowerCase().includes(q);
          return okFilter && okSearch;
        })
        .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

      document.getElementById('foodCountSummary').textContent = `${filtered.length} catatan`;
      const wrap = document.getElementById('foodListContainer');
      if (filtered.length === 0) {
        wrap.innerHTML = `<div class="empty-state">Belum ada catatan makanan yang sesuai.</div>`;
        return;
      }

      wrap.innerHTML = filtered.map(f => {
        const badgeClass = f.status === 'Alergi' ? 'tag-allergy' : f.status === 'Waspada' ? 'tag-watch' : 'tag-safe';
        const badgeLabel = f.status === 'Alergi' ? 'Reaksi Alergi' : f.status;
        return `
          <div class="food-item status-${RT.esc(f.status)}">
            <div class="food-head">
              <div>
                <strong style="font-size:0.98rem; color:var(--wood);">${RT.esc(f.menu)}</strong>
                <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:5px; align-items:center;">
                  <span class="tag ${badgeClass}">${RT.esc(badgeLabel)}</span>
                  ${f.isNew ? `<span class="tag tag-rie">Uji Coba Baru</span>` : ''}
                  <span class="tag tag-daily">${RT.esc(f.category)}</span>
                  <span style="font-size:0.78rem; color:var(--muted);">${RT.formatDateID(f.date)} • ${RT.esc(f.time)} • Porsi: ${RT.esc(f.appetite)}</span>
                </div>
              </div>
              <div style="display:flex; gap:6px;">
                <button type="button" class="btn btn-soft btn-sm" data-edit-food="${RT.esc(f.id)}">Edit</button>
                <button type="button" class="btn btn-danger-soft btn-sm" data-del-food="${RT.esc(f.id)}">Hapus</button>
              </div>
            </div>
            ${f.notes ? `<p style="font-size:0.84rem; color:var(--text); margin-top:8px;">${RT.esc(f.notes)}</p>` : ''}
          </div>
        `;
      }).join('');
    }

    function resetFoodForm() {
      editingFoodId = null;
      document.getElementById('formFood').reset();
      document.getElementById('foodDate').value = RT.getTodayISO();
      document.getElementById('foodFormTitle').textContent = 'Catat Menu Makanan';
      document.getElementById('foodSubmitBtn').textContent = 'Simpan Catatan';
      document.getElementById('cancelFoodEditBtn').classList.add('hidden');
      document.getElementById('liveAllergenWarning').classList.add('hidden');
    }

    function render() {
      renderAllergens();
      renderLogs();
    }

    document.getElementById('foodDate').value = RT.getTodayISO();
    document.getElementById('foodMenu').addEventListener('input', checkLiveAllergenWarning);
    document.getElementById('cancelFoodEditBtn').addEventListener('click', resetFoodForm);

    document.getElementById('formAddAllergen').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('newAllergenName').value.trim();
      const note = document.getElementById('newAllergenNote').value.trim();
      if (!name) return;
      if (RT.state.allergens.some(a => a.name.toLowerCase() === name.toLowerCase())) {
        RT.showToast('Alergen tersebut sudah ada di daftar.', 'error');
        return;
      }
      RT.state.allergens.push({ id: RT.uid('alg'), name, note });
      RT.saveState();
      e.target.reset();
      renderAllergens();
      RT.showToast(`Pantangan "${name}" ditambahkan.`);
    });

    document.getElementById('allergenChipsContainer').addEventListener('click', e => {
      const id = e.target.dataset.delAllergen;
      if (!id) return;
      if (!confirm('Hapus bahan ini dari daftar pantangan alergi?')) return;
      RT.state.allergens = RT.state.allergens.filter(a => a.id !== id);
      RT.saveState();
      renderAllergens();
    });

    document.getElementById('formFood').addEventListener('submit', e => {
      e.preventDefault();
      const entry = {
        id: editingFoodId || RT.uid('food'),
        date: document.getElementById('foodDate').value,
        time: document.getElementById('foodTime').value,
        category: document.getElementById('foodCategory').value,
        menu: document.getElementById('foodMenu').value.trim(),
        appetite: document.getElementById('foodAppetite').value,
        status: document.getElementById('foodStatus').value,
        notes: document.getElementById('foodNotes').value.trim(),
        isNew: document.getElementById('foodIsNew').checked
      };
      if (editingFoodId) {
        const idx = RT.state.foodLogs.findIndex(f => f.id === editingFoodId);
        if (idx > -1) RT.state.foodLogs[idx] = entry;
        RT.showToast('Catatan makanan diperbarui!');
      } else {
        RT.state.foodLogs.unshift(entry);
        RT.showToast('Catatan makanan disimpan!');
      }
      RT.saveState();
      resetFoodForm();
      renderLogs();
    });

    document.getElementById('foodFilterBar').addEventListener('click', e => {
      const val = e.target.dataset.foodFilter;
      if (!val) return;
      foodFilter = val;
      document.querySelectorAll('[data-food-filter]').forEach(b => b.classList.toggle('active', b.dataset.foodFilter === val));
      renderLogs();
    });

    document.getElementById('foodSearch').addEventListener('input', renderLogs);

    document.getElementById('foodListContainer').addEventListener('click', e => {
      const delId = e.target.dataset.delFood;
      const editId = e.target.dataset.editFood;
      if (delId) {
        if (!confirm('Hapus catatan makanan ini?')) return;
        RT.state.foodLogs = RT.state.foodLogs.filter(f => f.id !== delId);
        RT.saveState();
        renderLogs();
      } else if (editId) {
        const item = RT.state.foodLogs.find(f => f.id === editId);
        if (!item) return;
        editingFoodId = item.id;
        document.getElementById('foodDate').value = item.date;
        document.getElementById('foodTime').value = item.time;
        document.getElementById('foodCategory').value = item.category;
        document.getElementById('foodMenu').value = item.menu;
        document.getElementById('foodAppetite').value = item.appetite;
        document.getElementById('foodStatus').value = item.status;
        document.getElementById('foodNotes').value = item.notes || '';
        document.getElementById('foodIsNew').checked = !!item.isNew;
        document.getElementById('foodFormTitle').textContent = 'Edit Catatan Makanan';
        document.getElementById('foodSubmitBtn').textContent = 'Simpan Perubahan';
        document.getElementById('cancelFoodEditBtn').classList.remove('hidden');
        checkLiveAllergenWarning();
        document.getElementById('formFood').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    window.RT_ON_STATE_CHANGE = render;
    render();
  }

  // ==================== 6. JURNAL FOTO ====================
  function initJournal() {
    let journalFilter = 'Semua';
    let pendingPhoto = '';

    function render() {
      const q = (document.getElementById('journalSearch').value || '').toLowerCase().trim();
      const filtered = RT.state.journalEntries
        .filter(j => {
          const okTag = journalFilter === 'Semua' || j.tag === journalFilter;
          const okSearch = !q || `${j.title} ${j.story} ${j.quote}`.toLowerCase().includes(q);
          return okTag && okSearch;
        })
        .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

      const wrap = document.getElementById('journalGridContainer');
      if (filtered.length === 0) {
        wrap.innerHTML = `<div class="empty-state" style="grid-column:1 / -1;">Belum ada momen jurnal yang tersimpan.</div>`;
        return;
      }

      wrap.innerHTML = filtered.map(j => `
        <article class="polaroid">
          <div class="polaroid-img-wrap" data-open-lightbox="${RT.esc(j.id)}">
            ${j.photo
              ? `<img src="${j.photo}" alt="${RT.esc(j.title)}" />`
              : `<div style="text-align:center; color:var(--muted); padding:16px;">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.6"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/></svg>
                  <div style="font-size:0.78rem; margin-top:4px;">Catatan Momen</div>
                </div>`
            }
          </div>
          <div style="margin-bottom:6px;">
            <span class="tag ${RT.approachTagClass(j.tag)}">${RT.esc(j.tag)}</span>
          </div>
          <h3 style="font-size:1.05rem; margin-bottom:4px;">${RT.esc(j.title)}</h3>
          <p style="font-size:0.84rem; color:var(--text);">${RT.esc(j.story)}</p>
          ${j.quote ? `<div class="polaroid-quote">“${RT.esc(j.quote)}”</div>` : ''}
          <div class="polaroid-footer">
            <span>${RT.formatDateID(j.date)}</span>
            <button type="button" class="btn btn-soft btn-sm" style="padding:3px 9px; font-size:0.73rem;" data-del-journal="${RT.esc(j.id)}">Hapus</button>
          </div>
        </article>
      `).join('');
    }

    document.getElementById('journalDate').value = RT.getTodayISO();

    document.getElementById('toggleJournalFormBtn').addEventListener('click', () => {
      document.getElementById('journalFormCard').classList.toggle('hidden');
    });
    document.getElementById('cancelJournalFormBtn').addEventListener('click', () => {
      document.getElementById('journalFormCard').classList.add('hidden');
    });

    document.getElementById('journalPhoto').addEventListener('change', async e => {
      const file = e.target.files?.[0];
      const prev = document.getElementById('journalPhotoPreview');
      if (!file) { pendingPhoto = ''; prev.classList.add('hidden'); return; }
      try {
        pendingPhoto = await RT.compressImageFile(file, 720, 0.72);
        prev.src = pendingPhoto;
        prev.classList.remove('hidden');
      } catch {
        RT.showToast('Gagal memproses foto. Coba pilih file gambar lain.', 'error');
      }
    });

    document.getElementById('formJournal').addEventListener('submit', e => {
      e.preventDefault();
      const entry = {
        id: RT.uid('j'),
        title: document.getElementById('journalTitle').value.trim(),
        date: document.getElementById('journalDate').value,
        tag: document.getElementById('journalTag').value,
        story: document.getElementById('journalStory').value.trim(),
        quote: document.getElementById('journalQuote').value.trim(),
        photo: pendingPhoto
      };
      RT.state.journalEntries.unshift(entry);
      if (!RT.saveState()) {
        RT.state.journalEntries.shift();
        return;
      }
      e.target.reset();
      document.getElementById('journalDate').value = RT.getTodayISO();
      pendingPhoto = '';
      document.getElementById('journalPhotoPreview').classList.add('hidden');
      document.getElementById('journalFormCard').classList.add('hidden');
      render();
      RT.showToast('Momen berhasil diabadikan di jurnal!');
    });

    document.getElementById('journalFilterBar').addEventListener('click', e => {
      const val = e.target.dataset.journalFilter;
      if (!val) return;
      journalFilter = val;
      document.querySelectorAll('[data-journal-filter]').forEach(b => b.classList.toggle('active', b.dataset.journalFilter === val));
      render();
    });

    document.getElementById('journalSearch').addEventListener('input', render);

    document.getElementById('journalGridContainer').addEventListener('click', e => {
      const delId = e.target.dataset.delJournal;
      if (delId) {
        if (!confirm('Hapus momen jurnal ini?')) return;
        RT.state.journalEntries = RT.state.journalEntries.filter(j => j.id !== delId);
        RT.saveState();
        render();
        return;
      }
      const openEl = e.target.closest('[data-open-lightbox]');
      if (openEl) {
        const item = RT.state.journalEntries.find(j => j.id === openEl.dataset.openLightbox);
        if (!item) return;
        document.getElementById('lightboxContent').innerHTML = `
          ${item.photo ? `<img src="${item.photo}" alt="${RT.esc(item.title)}" style="width:100%; border-radius:12px; margin-bottom:14px; max-height:60vh; object-fit:contain; background:var(--bg-soft);" />` : ''}
          <span class="tag ${RT.approachTagClass(item.tag)}">${RT.esc(item.tag)}</span>
          <h3 style="font-size:1.35rem; margin:8px 0 4px;">${RT.esc(item.title)}</h3>
          <div style="font-size:0.8rem; color:var(--muted); margin-bottom:10px;">${RT.formatDateID(item.date)}</div>
          <p style="font-size:0.93rem;">${RT.esc(item.story)}</p>
          ${item.quote ? `<div class="polaroid-quote" style="margin-top:12px;">“${RT.esc(item.quote)}”</div>` : ''}
        `;
        document.getElementById('lightboxModal').classList.add('open');
      }
    });

    document.getElementById('closeLightboxModal').addEventListener('click', () => {
      document.getElementById('lightboxModal').classList.remove('open');
    });
    document.getElementById('lightboxModal').addEventListener('click', e => {
      if (e.target.id === 'lightboxModal') e.currentTarget.classList.remove('open');
    });

    window.RT_ON_STATE_CHANGE = render;
    render();
  }

  // ==================== BOOTSTRAP ====================
  const PAGE_MAP = {
    home: initHome,
    curriculum: initCurriculum,
    activities: initActivities,
    checklist: initChecklist,
    food: initFood,
    journal: initJournal
  };

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page || 'home';
    RT.initLayout(page);
    if (PAGE_MAP[page]) PAGE_MAP[page]();
  });
})();
