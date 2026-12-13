"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "tracker.js"), "utf8");
const epoch = Date.UTC(2026, 11, 13);
const meta = { slot: "1", chapter: 0, round: 1, stage: "intro" };

function harness() {
  const values = new Map();
  const clock = { now: epoch };
  const timers = [];
  let blocked = false;

  function eventTarget(properties = {}) {
    const listeners = new Map();
    return Object.assign(properties, {
      addEventListener(type, listener) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(listener);
      },
      emit(type, event = {}) {
        for (const listener of listeners.get(type) || []) listener(event);
      }
    });
  }

  const storage = {
    get length() { return values.size; },
    key(index) { return [...values.keys()][index] ?? null; },
    getItem(key) {
      if (blocked) throw new Error("blocked");
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      if (blocked) throw new Error("blocked");
      values.set(key, String(value));
    },
    removeItem(key) { values.delete(key); }
  };

  function open() {
    const document = eventTarget({
      visibilityState: "visible",
      focused: true,
      hasFocus() { return this.focused; }
    });
    const window = eventTarget({
      document,
      localStorage: storage,
      setInterval(run, period) {
        timers.push({ run, period, next: clock.now + period });
      }
    });
    vm.runInNewContext(source, { window, Date: { now: () => clock.now } });
    const tracker = window.ClubTracker;
    return {
      tracker,
      document,
      window,
      read: () => JSON.parse(JSON.stringify(tracker.read()))
    };
  }

  function advance(ms) {
    const target = clock.now + ms;
    while (timers.some((timer) => timer.next <= target)) {
      const next = Math.min(...timers.map((timer) => timer.next));
      clock.now = next;
      for (const timer of timers) {
        if (timer.next === next) {
          timer.next += timer.period;
          timer.run();
        }
      }
    }
    clock.now = target;
  }

  return { open, advance, storage, block: () => { blocked = true; } };
}

function duration(segments) {
  return segments.reduce((total, { start, end }) => total + end - start, 0);
}

test("counts focused time for each context and persists events across reloads", () => {
  const world = harness();
  const tab = world.open();
  tab.tracker.start(meta, "開始");
  world.advance(6000);
  tab.tracker.update({ ...meta, chapter: 1 }, "次の章");
  world.advance(2500);
  tab.tracker.stop("終了");
  const data = world.open().read();
  assert.equal(data.available, true);
  assert.deepEqual(data.events.map(({ action }) => action), ["開始", "次の章", "終了"]);
  assert.deepEqual(data.segments.map(({ chapter, start, end }) =>
    [chapter, start - epoch, end - epoch]), [[0, 0, 6000], [1, 6000, 8500]]);
  assert.equal(new Set([...data.segments, ...data.events].map(({ session }) => session)).size, 1);
  assert.ok(data.segments.every((segment) => !("stage" in segment)));
});

test("stops at the idle deadline and only resumes after user activity", () => {
  const world = harness();
  const tab = world.open();
  tab.tracker.start(meta);
  world.advance(130000);
  tab.tracker.update({ ...meta, stage: "changed by timer" });
  world.advance(4000);
  assert.equal(duration(tab.read().segments), 120000);
  tab.window.emit("pointerdown");
  world.advance(1000);
  assert.deepEqual(tab.read().segments.map(({ start, end }) =>
    [start - epoch, end - epoch]), [[0, 120000], [134000, 135000]]);
});

test("excludes blur, hidden pages, and manual pause", () => {
  const world = harness();
  const tab = world.open();
  tab.tracker.start(meta);
  world.advance(1000);
  tab.document.focused = false;
  tab.window.emit("blur");
  world.advance(3000);
  tab.document.focused = true;
  tab.window.emit("focus");
  world.advance(1000);
  tab.document.visibilityState = "hidden";
  tab.document.emit("visibilitychange");
  world.advance(3000);
  tab.document.visibilityState = "visible";
  tab.document.emit("visibilitychange");
  world.advance(1000);
  tab.tracker.pause();
  tab.window.emit("pointerdown");
  world.advance(3000);
  tab.tracker.resume();
  world.advance(1000);
  assert.equal(duration(tab.read().segments), 4000);
});

test("saves on pagehide and resumes a page restored from the back-forward cache", () => {
  const world = harness();
  const tab = world.open();
  tab.tracker.start(meta);
  world.advance(1700);
  tab.window.emit("pagehide", { persisted: true });
  assert.equal(duration(world.open().read().segments), 1700);
  world.advance(6000);
  tab.window.emit("pageshow", { persisted: true });
  world.advance(500);
  assert.equal(duration(tab.read().segments), 2200);
});

test("leases do not count two active tabs simultaneously", () => {
  const world = harness();
  const first = world.open();
  const second = world.open();
  first.tracker.start(meta);
  second.tracker.start({ ...meta, slot: "2" });
  world.advance(7000);
  first.tracker.stop();
  second.window.emit("pointerdown");
  world.advance(3000);
  second.tracker.stop();
  const records = second.read().segments;
  assert.deepEqual(records.map(({ slot, start, end }) =>
    [slot, start - epoch, end - epoch]), [["1", 0, 7000], ["2", 7000, 10000]]);
});

test("clears history across tabs without removing game saves or a PIN", () => {
  const world = harness();
  const tab = world.open();
  const parent = world.open();
  world.storage.setItem("game-save", "save");
  world.storage.setItem("parent-pin", "pin");
  tab.tracker.start(meta, "開始");
  world.advance(1000);
  parent.tracker.clear();
  assert.deepEqual(parent.read(), { segments: [], events: [], available: true });
  assert.deepEqual(tab.read(), { segments: [], events: [], available: true });
  world.advance(1000);
  assert.equal(duration(tab.read().segments), 1000);
  assert.equal(world.storage.getItem("game-save"), "save");
  assert.equal(world.storage.getItem("parent-pin"), "pin");
});

test("ignores corrupt records and handles unavailable storage", () => {
  const world = harness();
  world.storage.setItem("afterschool.mystery.activity.v1.log.corrupt", "{");
  const tab = world.open();
  tab.tracker.start(meta);
  world.advance(1000);
  assert.equal(duration(tab.read().segments), 1000);
  world.block();
  assert.doesNotThrow(() => tab.tracker.stop("終了"));
  assert.equal(tab.read().available, false);
});

test("excludes records older than 90 days and limits events to the newest 2000", () => {
  const world = harness();
  const shardPrefix = "afterschool.mystery.activity.v1.log.";
  const base = { session: "past", slot: "side2", chapter: 11, round: 0 };
  const old = epoch - 91 * 86400000;
  const oldSegment = { ...base, start: old, end: old + 1000 };
  const recentSegment = { ...base, start: epoch - 2000, end: epoch - 1000 };
  world.storage.setItem(shardPrefix + "older", JSON.stringify({
    generation: "",
    updated: epoch - 2000,
    segments: [oldSegment, recentSegment],
    events: [{ ...base, action: "古いイベント", at: old }]
  }));
  for (let shard = 0; shard < 2; shard++) {
    const events = Array.from({ length: 1100 }, (_, index) => ({
      ...base, at: epoch - 2200 + shard * 1100 + index, action: String(shard * 1100 + index)
    }));
    world.storage.setItem(shardPrefix + shard, JSON.stringify({
      generation: "", updated: epoch - 1, events, segments: []
    }));
  }
  const data = world.open().read();
  assert.deepEqual(data.segments, [recentSegment]);
  assert.equal(data.events.length, 2000);
  assert.equal(data.events[0].action, "200");
  assert.equal(data.events[1999].action, "2199");
});

test("closing a game logs the end once, omitting any unrelated fields", () => {
  const world = harness();
  const tab = world.open();
  tab.tracker.start({ ...meta, name: "outside", answers: [1,2,3] }, "プレイ開始");
  world.advance(2200);
  tab.window.emit("pagehide", { persisted: false });
  world.advance(2000);
  const data = world.open().read();
  assert.equal(duration(data.segments), 2200);
  assert.deepEqual(data.events.map(e=>e.action), ["プレイ開始", "ゲーム画面を閉じた"]);
  assert.doesNotMatch(JSON.stringify(data), /outside|answers/);
});