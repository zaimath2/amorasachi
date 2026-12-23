function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

async function runBatches(db, stmts, chunkSize = 50) {
  for (let i = 0; i < stmts.length; i += chunkSize) {
    await db.batch(stmts.slice(i, i + chunkSize));
  }
}

export async function onRequestGet({ env }) {
  try {
    const db = env.DB;
    const results = await db.batch([
      db.prepare('SELECT id, name, birthdate, note FROM app_profile WHERE id = 1'),
      db.prepare('SELECT id, name, note FROM allergens ORDER BY sort_order ASC, rowid ASC'),
      db.prepare('SELECT id, tag, text FROM curriculum_notes ORDER BY sort_order ASC, rowid ASC'),
      db.prepare('SELECT id, age_group, time, approach, title, description FROM daily_activities ORDER BY sort_order ASC, rowid ASC'),
      db.prepare('SELECT check_date, activity_id, done FROM daily_checks WHERE done = 1'),
      db.prepare('SELECT id, age_group, day, approach, title, description, done FROM weekly_activities ORDER BY sort_order ASC, rowid ASC'),
      db.prepare('SELECT id, age_group, domain, age_label, text FROM milestones ORDER BY sort_order ASC, rowid ASC'),
      db.prepare('SELECT milestone_id, done, achieved_date, note FROM milestone_checks'),
      db.prepare('SELECT id, log_date, meal_time, category, menu, appetite, status, notes, is_new FROM food_logs ORDER BY log_date DESC, sort_order ASC, rowid ASC'),
      db.prepare('SELECT id, entry_date, tag, title, story, quote, photo FROM journal_entries ORDER BY entry_date DESC, sort_order ASC, rowid ASC')
    ]);

    const profileRow = results[0].results[0];
    if (!profileRow) {
      return json({ initialized: false });
    }

    const dailyChecks = {};
    for (const r of results[4].results) {
      if (!dailyChecks[r.check_date]) dailyChecks[r.check_date] = {};
      dailyChecks[r.check_date][r.activity_id] = true;
    }

    const milestoneChecks = {};
    for (const r of results[7].results) {
      milestoneChecks[r.milestone_id] = {
        done: Boolean(r.done),
        date: r.achieved_date || '',
        note: r.note || ''
      };
    }

    const data = {
      profile: {
        name: profileRow.name || 'Si Kecil',
        birthdate: profileRow.birthdate || '',
        note: profileRow.note || ''
      },
      allergens: results[1].results.map(r => ({
        id: r.id,
        name: r.name,
        note: r.note || ''
      })),
      curriculumNotes: results[2].results.map(r => ({
        id: r.id,
        tag: r.tag,
        text: r.text
      })),
      dailyActivities: results[3].results.map(r => ({
        id: r.id,
        ageGroup: r.age_group,
        time: r.time,
        approach: r.approach,
        title: r.title,
        desc: r.description || ''
      })),
      dailyChecks,
      weeklyActivities: results[5].results.map(r => ({
        id: r.id,
        ageGroup: r.age_group,
        day: r.day,
        approach: r.approach,
        title: r.title,
        desc: r.description || '',
        done: Boolean(r.done)
      })),
      milestones: results[6].results.map(r => ({
        id: r.id,
        ageGroup: r.age_group,
        domain: r.domain,
        age: r.age_label,
        text: r.text
      })),
      milestoneChecks,
      foodLogs: results[8].results.map(r => ({
        id: r.id,
        date: r.log_date,
        time: r.meal_time,
        category: r.category,
        menu: r.menu,
        appetite: r.appetite,
        status: r.status,
        notes: r.notes || '',
        isNew: Boolean(r.is_new)
      })),
      journalEntries: results[9].results.map(r => ({
        id: r.id,
        date: r.entry_date,
        tag: r.tag,
        title: r.title,
        story: r.story,
        quote: r.quote || '',
        photo: r.photo || ''
      }))
    };

    return json({ initialized: true, data });
  } catch (err) {
    return json({ error: 'Gagal memuat database D1', detail: String(err) }, 500);
  }
}

export async function onRequestPatch({ request, env }) {
  try {
    const body = await request.json();
    const db = env.DB;
    const stmts = [];

    if (body.profile) {
      const p = body.profile;
      stmts.push(
        db.prepare(`
          INSERT INTO app_profile (id, name, birthdate, note, updated_at)
          VALUES (1, ?, ?, ?, CURRENT_TIMESTAMP)
          ON CONFLICT(id) DO UPDATE SET
            name = excluded.name,
            birthdate = excluded.birthdate,
            note = excluded.note,
            updated_at = CURRENT_TIMESTAMP
        `).bind(String(p.name || 'Si Kecil'), String(p.birthdate || ''), String(p.note || ''))
      );
    }

    if (body.allergens) {
      for (const id of body.allergens.deletes || []) {
        stmts.push(db.prepare('DELETE FROM allergens WHERE id = ?').bind(String(id)));
      }
      for (const a of body.allergens.upserts || []) {
        stmts.push(
          db.prepare(`
            INSERT INTO allergens (id, name, note, sort_order)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              name = excluded.name,
              note = excluded.note,
              sort_order = excluded.sort_order
          `).bind(String(a.id), String(a.name || ''), String(a.note || ''), Number(a.sortOrder ?? 0))
        );
      }
    }

    if (body.curriculumNotes) {
      for (const id of body.curriculumNotes.deletes || []) {
        stmts.push(db.prepare('DELETE FROM curriculum_notes WHERE id = ?').bind(String(id)));
      }
      for (const n of body.curriculumNotes.upserts || []) {
        stmts.push(
          db.prepare(`
            INSERT INTO curriculum_notes (id, tag, text, sort_order)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              tag = excluded.tag,
              text = excluded.text,
              sort_order = excluded.sort_order
          `).bind(String(n.id), String(n.tag || 'Umum'), String(n.text || ''), Number(n.sortOrder ?? 0))
        );
      }
    }

    if (body.dailyActivities) {
      for (const id of body.dailyActivities.deletes || []) {
        stmts.push(db.prepare('DELETE FROM daily_activities WHERE id = ?').bind(String(id)));
      }
      for (const a of body.dailyActivities.upserts || []) {
        stmts.push(
          db.prepare(`
            INSERT INTO daily_activities (id, age_group, time, approach, title, description, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              age_group = excluded.age_group,
              time = excluded.time,
              approach = excluded.approach,
              title = excluded.title,
              description = excluded.description,
              sort_order = excluded.sort_order
          `).bind(
            String(a.id),
            String(a.ageGroup || 'all'),
            String(a.time || ''),
            String(a.approach || 'Rutinitas'),
            String(a.title || ''),
            String(a.desc || ''),
            Number(a.sortOrder ?? 0)
          )
        );
      }
    }

    if (body.dailyChecks) {
      for (const d of body.dailyChecks.deletes || []) {
        stmts.push(
          db.prepare('DELETE FROM daily_checks WHERE check_date = ? AND activity_id = ?')
            .bind(String(d.date), String(d.activityId))
        );
      }
      for (const u of body.dailyChecks.upserts || []) {
        stmts.push(
          db.prepare(`
            INSERT INTO daily_checks (check_date, activity_id, done)
            VALUES (?, ?, ?)
            ON CONFLICT(check_date, activity_id) DO UPDATE SET done = excluded.done
          `).bind(String(u.date), String(u.activityId), u.done ? 1 : 0)
        );
      }
    }

    if (body.weeklyActivities) {
      for (const id of body.weeklyActivities.deletes || []) {
        stmts.push(db.prepare('DELETE FROM weekly_activities WHERE id = ?').bind(String(id)));
      }
      for (const w of body.weeklyActivities.upserts || []) {
        stmts.push(
          db.prepare(`
            INSERT INTO weekly_activities (id, age_group, day, approach, title, description, done, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              age_group = excluded.age_group,
              day = excluded.day,
              approach = excluded.approach,
              title = excluded.title,
              description = excluded.description,
              done = excluded.done,
              sort_order = excluded.sort_order
          `).bind(
            String(w.id),
            String(w.ageGroup || '15-24m'),
            String(w.day || 'Senin'),
            String(w.approach || 'Montessori'),
            String(w.title || ''),
            String(w.desc || ''),
            w.done ? 1 : 0,
            Number(w.sortOrder ?? 0)
          )
        );
      }
    }

    if (body.milestones) {
      for (const id of body.milestones.deletes || []) {
        stmts.push(db.prepare('DELETE FROM milestones WHERE id = ?').bind(String(id)));
      }
      for (const m of body.milestones.upserts || []) {
        stmts.push(
          db.prepare(`
            INSERT INTO milestones (id, age_group, domain, age_label, text, sort_order)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              age_group = excluded.age_group,
              domain = excluded.domain,
              age_label = excluded.age_label,
              text = excluded.text,
              sort_order = excluded.sort_order
          `).bind(
            String(m.id),
            String(m.ageGroup || '15-24m'),
            String(m.domain || 'Kognitif'),
            String(m.age || ''),
            String(m.text || ''),
            Number(m.sortOrder ?? 0)
          )
        );
      }
    }

    if (body.milestoneChecks) {
      for (const id of body.milestoneChecks.deletes || []) {
        stmts.push(db.prepare('DELETE FROM milestone_checks WHERE milestone_id = ?').bind(String(id)));
      }
      for (const c of body.milestoneChecks.upserts || []) {
        stmts.push(
          db.prepare(`
            INSERT INTO milestone_checks (milestone_id, done, achieved_date, note)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(milestone_id) DO UPDATE SET
              done = excluded.done,
              achieved_date = excluded.achieved_date,
              note = excluded.note
          `).bind(String(c.milestoneId), c.done ? 1 : 0, String(c.date || ''), String(c.note || ''))
        );
      }
    }

    if (body.foodLogs) {
      for (const id of body.foodLogs.deletes || []) {
        stmts.push(db.prepare('DELETE FROM food_logs WHERE id = ?').bind(String(id)));
      }
      for (const f of body.foodLogs.upserts || []) {
        stmts.push(
          db.prepare(`
            INSERT INTO food_logs (id, log_date, meal_time, category, menu, appetite, status, notes, is_new, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              log_date = excluded.log_date,
              meal_time = excluded.meal_time,
              category = excluded.category,
              menu = excluded.menu,
              appetite = excluded.appetite,
              status = excluded.status,
              notes = excluded.notes,
              is_new = excluded.is_new,
              sort_order = excluded.sort_order
          `).bind(
            String(f.id),
            String(f.date || ''),
            String(f.time || 'Sarapan'),
            String(f.category || ''),
            String(f.menu || ''),
            String(f.appetite || 'Biasa'),
            String(f.status || 'Aman'),
            String(f.notes || ''),
            f.isNew ? 1 : 0,
            Number(f.sortOrder ?? 0)
          )
        );
      }
    }

    if (body.journalEntries) {
      for (const id of body.journalEntries.deletes || []) {
        stmts.push(db.prepare('DELETE FROM journal_entries WHERE id = ?').bind(String(id)));
      }
      for (const j of body.journalEntries.upserts || []) {
        stmts.push(
          db.prepare(`
            INSERT INTO journal_entries (id, entry_date, tag, title, story, quote, photo, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              entry_date = excluded.entry_date,
              tag = excluded.tag,
              title = excluded.title,
              story = excluded.story,
              quote = excluded.quote,
              photo = excluded.photo,
              sort_order = excluded.sort_order
          `).bind(
            String(j.id),
            String(j.date || ''),
            String(j.tag || 'Momen Harian'),
            String(j.title || ''),
            String(j.story || ''),
            String(j.quote || ''),
            String(j.photo || ''),
            Number(j.sortOrder ?? 0)
          )
        );
      }
    }

    if (stmts.length > 0) {
      await runBatches(db, stmts, 50);
    }

    return json({ ok: true, changes: stmts.length });
  } catch (err) {
    return json({ error: 'Gagal menyimpan perubahan ke D1', detail: String(err) }, 500);
  }
}

export async function onRequestPut({ request, env }) {
  try {
    const body = await request.json();
    const db = env.DB;

    const stmts = [
      db.prepare('DELETE FROM app_profile'),
      db.prepare('DELETE FROM allergens'),
      db.prepare('DELETE FROM curriculum_notes'),
      db.prepare('DELETE FROM daily_activities'),
      db.prepare('DELETE FROM daily_checks'),
      db.prepare('DELETE FROM weekly_activities'),
      db.prepare('DELETE FROM milestones'),
      db.prepare('DELETE FROM milestone_checks'),
      db.prepare('DELETE FROM food_logs'),
      db.prepare('DELETE FROM journal_entries')
    ];

    const p = body.profile || {};
    stmts.push(
      db.prepare('INSERT INTO app_profile (id, name, birthdate, note) VALUES (1, ?, ?, ?)')
        .bind(String(p.name || 'Si Kecil'), String(p.birthdate || ''), String(p.note || ''))
    );

    (body.allergens || []).forEach((a, i) => {
      stmts.push(
        db.prepare('INSERT INTO allergens (id, name, note, sort_order) VALUES (?, ?, ?, ?)')
          .bind(String(a.id), String(a.name || ''), String(a.note || ''), i)
      );
    });

    (body.curriculumNotes || []).forEach((n, i) => {
      stmts.push(
        db.prepare('INSERT INTO curriculum_notes (id, tag, text, sort_order) VALUES (?, ?, ?, ?)')
          .bind(String(n.id), String(n.tag || 'Umum'), String(n.text || ''), i)
      );
    });

    (body.dailyActivities || []).forEach((a, i) => {
      stmts.push(
        db.prepare('INSERT INTO daily_activities (id, age_group, time, approach, title, description, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .bind(String(a.id), String(a.ageGroup || 'all'), String(a.time || ''), String(a.approach || 'Rutinitas'), String(a.title || ''), String(a.desc || ''), i)
      );
    });

    const dailyChecks = body.dailyChecks || {};
    for (const [date, items] of Object.entries(dailyChecks)) {
      for (const [activityId, done] of Object.entries(items || {})) {
        if (done) {
          stmts.push(
            db.prepare('INSERT INTO daily_checks (check_date, activity_id, done) VALUES (?, ?, 1)')
              .bind(String(date), String(activityId))
          );
        }
      }
    }

    (body.weeklyActivities || []).forEach((w, i) => {
      stmts.push(
        db.prepare('INSERT INTO weekly_activities (id, age_group, day, approach, title, description, done, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(String(w.id), String(w.ageGroup || '15-24m'), String(w.day || 'Senin'), String(w.approach || 'Montessori'), String(w.title || ''), String(w.desc || ''), w.done ? 1 : 0, i)
      );
    });

    (body.milestones || []).forEach((m, i) => {
      stmts.push(
        db.prepare('INSERT INTO milestones (id, age_group, domain, age_label, text, sort_order) VALUES (?, ?, ?, ?, ?, ?)')
          .bind(String(m.id), String(m.ageGroup || '15-24m'), String(m.domain || 'Kognitif'), String(m.age || ''), String(m.text || ''), i)
      );
    });

    const msChecks = body.milestoneChecks || {};
    for (const [milestoneId, rec] of Object.entries(msChecks)) {
      if (!rec) continue;
      stmts.push(
        db.prepare('INSERT INTO milestone_checks (milestone_id, done, achieved_date, note) VALUES (?, ?, ?, ?)')
          .bind(String(milestoneId), rec.done ? 1 : 0, String(rec.date || ''), String(rec.note || ''))
      );
    }

    (body.foodLogs || []).forEach((f, i) => {
      stmts.push(
        db.prepare('INSERT INTO food_logs (id, log_date, meal_time, category, menu, appetite, status, notes, is_new, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(String(f.id), String(f.date || ''), String(f.time || 'Sarapan'), String(f.category || ''), String(f.menu || ''), String(f.appetite || 'Biasa'), String(f.status || 'Aman'), String(f.notes || ''), f.isNew ? 1 : 0, i)
      );
    });

    (body.journalEntries || []).forEach((j, i) => {
      stmts.push(
        db.prepare('INSERT INTO journal_entries (id, entry_date, tag, title, story, quote, photo, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(String(j.id), String(j.date || ''), String(j.tag || 'Momen Harian'), String(j.title || ''), String(j.story || ''), String(j.quote || ''), String(j.photo || ''), i)
      );
    });

    await runBatches(db, stmts, 50);
    return json({ ok: true, totalStatements: stmts.length });
  } catch (err) {
    return json({ error: 'Gagal mengganti seluruh database D1', detail: String(err) }, 500);
  }
}
