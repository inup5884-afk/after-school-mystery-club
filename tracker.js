(function (window) {
  "use strict";

  const prefix = "afterschool.mystery.activity.v1";
  const leaseKey = prefix + ".lease";
  const generationKey = prefix + ".generation";
  const shardPrefix = prefix + ".log.";
  const idleMs = 120000;
  const heartbeatMs = 4000;
  const leaseMs = heartbeatMs * 3;
  const saveMs = 20000;
  const retentionMs = 90 * 24 * 60 * 60 * 1000;
  const segmentLimit = 3000;
  const eventLimit = 2000;
  const storageBudget = 1500000;

  function identifier() {
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  }

  const owner = identifier();
  const shardKey = shardPrefix + owner;
  let generation;
  let shard = { segments: [], events: [], updated: 0 };
  let available = true;
  let dirty = false;
  let lastSave = 0;
  let lastCleanup = 0;
  let session = null;
  let context = null;
  let lastInput = 0;
  let cursor = null;
  let mergeSegment = null;
  let paused = false;
  let suspended = false;

  function readValue(key) {
    return window.localStorage.getItem(key);
  }

  function jsonValue(value) {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }

  function synchronize() {
    try {
      const current = readValue(generationKey) || "";
      if (current !== generation) {
        generation = current;
        shard = { segments: [], events: [], updated: 0 };
        dirty = false;
        cursor = null;
        mergeSegment = null;
      }
      return true;
    } catch {
      available = false;
      return false;
    }
  }

  function normalizeContext(meta) {
    if (!meta || typeof meta.slot !== "string" || !/^(1|2|3|love|rain|file[1345689]|yard|tutor[1-9]|side[0-2])$/.test(meta.slot) ||
        !Number.isInteger(meta.chapter) || meta.chapter < 0 || meta.chapter > 11 ||
        !Number.isInteger(meta.round) || meta.round < 0) return null;
    return { slot: meta.slot, chapter: meta.chapter, round: meta.round };
  }

  function focusIsActive() {
    return !suspended && window.document.visibilityState === "visible" &&
      window.document.hasFocus();
  }

  function lease() {
    const value = jsonValue(readValue(leaseKey));
    return value && typeof value.owner === "string" && Number.isFinite(value.until) ? value : null;
  }

  function appendSegment(end) {
    if (end <= cursor) return;
    if (mergeSegment && mergeSegment.end === cursor) {
      mergeSegment.end = end;
    } else {
      mergeSegment = { session, ...context, start: cursor, end };
      shard.segments.push(mergeSegment);
    }
    dirty = true;
  }

  function advance(now, active) {
    if (!synchronize()) {
      cursor = null;
      mergeSegment = null;
      return;
    }
    try {
      let current = lease();
      const deadline = lastInput + idleMs;
      if (cursor !== null && current?.owner === owner) {
        appendSegment(Math.min(now, deadline, current.until));
      }

      const wantsLease = active && context && !paused && now < deadline;
      const ownsLease = current?.owner === owner;
      if (!wantsLease) {
        if (ownsLease) window.localStorage.removeItem(leaseKey);
        cursor = null;
        mergeSegment = null;
        return;
      }

      if (ownsLease || !current || current.until <= now) {
        if (!ownsLease || current.until < now) mergeSegment = null;
        window.localStorage.setItem(leaseKey, JSON.stringify({ owner, until: now + leaseMs }));
        current = lease();
        if (current?.owner === owner) {
          cursor = now;
          return;
        }
      }
    } catch {
      available = false;
    }
    cursor = null;
    mergeSegment = null;
  }

  function validRecord(record) {
    return record && typeof record.session === "string" &&
      record.session.length <= 80 && normalizeContext(record);
  }

  function compact(value, now) {
    const oldest = now - retentionMs;
    return {
      generation,
      updated: now,
      segments: Array.isArray(value.segments) ? value.segments.filter((segment) =>
        validRecord(segment) && Number.isFinite(segment.start) && Number.isFinite(segment.end) &&
        segment.start < segment.end && segment.end > oldest).slice(-segmentLimit) : [],
      events: Array.isArray(value.events) ? value.events.filter((event) =>
        validRecord(event) && Number.isFinite(event.at) && event.at >= oldest &&
        typeof event.action === "string" && event.action.length <= 120).slice(-eventLimit) : []
    };
  }

  function listShards() {
    const result = [];
    const storage = window.localStorage;
    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (!key || !key.startsWith(shardPrefix) || key === shardKey) continue;
      const raw = readValue(key);
      const value = jsonValue(raw);
      result.push({ key, value, size: raw?.length || 0 });
    }
    return result;
  }

  function cleanStorage(now, size, force) {
    const entries = listShards().sort((a, b) => (b.value?.updated || 0) - (a.value?.updated || 0));
    let total = size;
    for (const entry of entries) {
      if (entry.value?.generation !== generation || !Number.isFinite(entry.value.updated) ||
          entry.value.updated < now - retentionMs || total + entry.size > storageBudget) {
        window.localStorage.removeItem(entry.key);
      } else {
        total += entry.size;
      }
    }
    if (force) {
      const oldest = entries.pop();
      if (oldest) window.localStorage.removeItem(oldest.key);
    }
    lastCleanup = now;
  }

  function save(now) {
    if (!synchronize()) return;
    if (!dirty) return;
    shard = compact(shard, now);
    const raw = JSON.stringify(shard);
    try {
      if (now - lastCleanup >= 60000) cleanStorage(now, raw.length, false);
      try {
        window.localStorage.setItem(shardKey, raw);
      } catch (error) {
        if (error.name !== "QuotaExceededError") throw error;
        cleanStorage(now, raw.length, true);
        window.localStorage.setItem(shardKey, raw);
      }
      dirty = false;
      available = true;
      lastSave = now;
    } catch {
      available = false;
      lastSave = now;
    }
  }

  function event(action, now) {
    if (!context || typeof action !== "string" || !action.trim()) return;
    shard.events.push({ session, ...context, at: now, action: action.trim().slice(0, 120) });
    dirty = true;
  }

  function start(meta, action) {
    const now = Date.now();
    advance(now, false);
    context = normalizeContext(meta);
    session = context && identifier();
    lastInput = now;
    advance(now, focusIsActive());
    event(action, now);
    save(now);
  }

  function update(meta, action) {
    if (!session) return;
    const now = Date.now();
    const active = focusIsActive();
    advance(now, active);
    const next = normalizeContext(meta);
    if (next && (context.slot !== next.slot || context.chapter !== next.chapter ||
        context.round !== next.round)) {
      mergeSegment = null;
      context = next;
    }
    if (typeof action === "string" && action.trim()) {
      lastInput = now;
      advance(now, active);
      event(action, now);
    }
    save(now);
  }

  function stop(reason) {
    const now = Date.now();
    advance(now, false);
    event(reason, now);
    context = null;
    session = null;
    lastInput = 0;
    save(now);
  }

  function pause() {
    paused = true;
    flush();
  }

  function resume() {
    paused = false;
    if (context) input();
  }

  function input(inputEvent) {
    if (!context || paused || !focusIsActive() || inputEvent?.repeat ||
        inputEvent?.isTrusted === false) return;
    const now = Date.now();
    if (cursor === null || now >= lastInput + idleMs) {
      advance(now, false);
      lastInput = now;
      advance(now, true);
    } else {
      lastInput = now;
    }
  }

  function flush() {
    const now = Date.now();
    advance(now, focusIsActive());
    save(now);
  }

  function suspend() {
    const now = Date.now();
    advance(now, false);
    save(now);
  }

  function read() {
    flush();
    const now = Date.now();
    const segments = [];
    const events = [];
    let sources = [shard];
    try {
      sources = sources.concat(listShards().map(({ value }) => value)
        .filter((value) => value && value.generation === generation));
    } catch {
      available = false;
    }
    for (const source of sources) {
      const clean = compact(source, now);
      segments.push(...clean.segments.map(({ session, slot, chapter, round, start, end }) =>
        ({ session, slot, chapter, round, start, end })));
      events.push(...clean.events.map(({ session, slot, chapter, round, at, action }) =>
        ({ session, slot, chapter, round, at, action })));
    }
    segments.sort((a, b) => a.start - b.start);
    events.sort((a, b) => a.at - b.at);
    return { segments, events: events.slice(-eventLimit), available };
  }

  function clear() {
    try {
      window.localStorage.setItem(generationKey, identifier());
      synchronize();
      window.localStorage.removeItem(shardKey);
      cleanStorage(Date.now(), 0, false);
      available = true;
    } catch {
      available = false;
    }
  }

  synchronize();
  window.ClubTracker = { start, update, stop, pause, resume, flush, read, clear };

  window.addEventListener("blur", suspend);
  window.addEventListener("focus", () => advance(Date.now(), focusIsActive()));
  window.addEventListener("pagehide", (e) => {
    suspended = true;
    if (!e.persisted && session) stop("ゲーム画面を閉じた");
    else suspend();
  });
  window.addEventListener("pageshow", () => {
    suspended = false;
    advance(Date.now(), focusIsActive());
  });
  window.document.addEventListener("visibilitychange", () => {
    if (focusIsActive()) advance(Date.now(), true);
    else suspend();
  });
  for (const type of ["pointerdown", "keydown", "wheel", "click"]) {
    window.addEventListener(type, input, { capture: true, passive: true });
  }
  window.setInterval(() => {
    if (!context) return;
    const now = Date.now();
    advance(now, focusIsActive());
    if (cursor === null || now - lastSave >= saveMs) save(now);
  }, heartbeatMs);
})(window);
