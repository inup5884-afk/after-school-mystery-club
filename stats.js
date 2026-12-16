(function (root) {
  "use strict";
  const slots = /^(1|2|3|love|rain|file[1345689]|yard|tutor[1-9]|side[0-2])$/;
  function summarize(data, options) {
    options = options || {};
    const days = [1, 7, 30, 90].includes(options.days) ? options.days : 7;
    const now = Number.isFinite(options.now) ? options.now : Date.now();
    const today = new Date(now); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1);
    const end = +tomorrow;
    const first = new Date(today); first.setDate(first.getDate()-(days-1));
    const start = +first;
    const filter = options.slot || "all";
    const validSlot = (s) => typeof s === "string" && slots.test(s);
    const accepts = (s) => filter === "all" || filter === s;
    const dailyMap = new Map();
    const daily = [];
    for (let cursor = new Date(start); +cursor < end; cursor.setDate(cursor.getDate()+1)) {
      const t = +cursor;
      const d = new Date(t), date = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
      dailyMap.set(date, 0); daily.push({ date, ms: 0 });
    }
    const chapters = new Map(), sessions = new Set();
    let lastAt = null;
    const events = (Array.isArray(data?.events) ? data.events : []).filter(e =>
      e && typeof e.session === "string" && validSlot(e.slot) && accepts(e.slot) &&
      Number.isInteger(e.chapter) && Number.isInteger(e.round) && Number.isFinite(e.at) &&
      typeof e.action === "string" && e.at >= start && e.at < end && e.at <= now)
      .map(e => ({...e})).sort((a,b) => b.at-a.at);
    events.forEach(e => { sessions.add(e.session); lastAt = lastAt === null ? e.at : Math.max(lastAt,e.at); });
    // Only milestones that were reached during play count towards the activity totals.
    const counts = { clues: 0, statements: 0, solved: 0 };
    for (const {action} of events) {
      if (action.startsWith('手がかりを発見')) counts.clues++;
      if (/^(証言を記録|再証言を記録)/.test(action)) counts.statements++;
      if (/^事件の結末　(TRUE|GOOD) END$/.test(action)) counts.solved++;
    }
    const segments = (Array.isArray(data?.segments) ? data.segments : []).filter(s =>
      s && typeof s.session === "string" && validSlot(s.slot) && accepts(s.slot) &&
      Number.isInteger(s.chapter) && Number.isInteger(s.round) && Number.isFinite(s.start) &&
      Number.isFinite(s.end) && s.start < s.end && s.start < end && s.end > start && s.start <= now)
      .map(s => ({...s, a: Math.max(s.start,start), b: Math.min(s.end,end,now)})).filter(s => s.a < s.b)
      .sort((a,b) => a.a-b.a || a.b-b.b);
    // Earlier records claim overlapping milliseconds first, preventing duplicated tab time.
    let claimedUntil = start;
    for (const s of segments) {
      sessions.add(s.session);
      lastAt = lastAt === null ? s.b : Math.max(lastAt,s.b);
      const a = Math.max(s.a, claimedUntil), b = s.b;
      claimedUntil = Math.max(claimedUntil, b);
      for (let t=a; t<b;) {
        const midnight = new Date(t); midnight.setHours(0,0,0,0);
        const nextMidnight = new Date(midnight); nextMidnight.setDate(nextMidnight.getDate()+1);
        const boundary = Math.min(b,+nextMidnight), ms = boundary-t;
        const date = `${midnight.getFullYear()}-${String(midnight.getMonth()+1).padStart(2,"0")}-${String(midnight.getDate()).padStart(2,"0")}`;
        if (dailyMap.has(date)) dailyMap.set(date,dailyMap.get(date)+ms);
        const slot = /^[123]$/.test(s.slot) ? "main" : s.slot;
        const chapter = slot === "main" ? s.chapter : 0;
        const key = `${slot}:${chapter}`; chapters.set(key,(chapters.get(key)||0)+ms);
        t=boundary;
      }
    }
    daily.forEach(d => d.ms = dailyMap.get(d.date));
    const chapterRows = [...chapters].map(([key,ms]) => { const [slot,n] = key.split(":"); return {chapter:Number(n),slot,ms}; }).sort((a,b)=>b.ms-a.ms);
    return { totalMs: daily.reduce((n,d)=>n+d.ms,0), todayMs: daily.at(-1)?.ms || 0,
      sessionCount:sessions.size, activeDays:daily.filter(d=>d.ms>0).length, lastAt, daily, chapters:chapterRows, counts, events };
  }
  const api = { summarize };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.ClubStats = api;
})(typeof window !== "undefined" ? window : globalThis);
