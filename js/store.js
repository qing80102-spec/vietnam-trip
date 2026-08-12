/* =====================================================================
 * store.js — 数据层
 * 越南爱爱行 · 双人旅行工作台
 *
 * 职责：
 *  1. 把整个 trip 状态持久化到 localStorage（自动保存 + 防抖）
 *  2. 记录「修改人 / 修改时间 / 变更摘要」到 changelog（最近 200 条）
 *  3. 提供统一的 create / update / remove 接口，所有写入都走 changelog
 *  4. 预留「真·双人同步」接口 push()/pull() —— 当前为本地存根，
 *     未来接入 Firebase / Supabase / 自建 WebSocket 时只需替换这两个函数。
 * ===================================================================== */

(function (global) {
  "use strict";

  var STORAGE_KEY = "vietnam-trip:data:v1";
  var CHANGELOG_MAX = 200;
  var AUTOSAVE_MS = 600;

  var saveTimer = null;
  var listeners = [];

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function nowISO() {
    return new Date().toISOString();
  }

  function uid(prefix) {
    return (prefix || "id") + "-" + Date.now().toString(36) + "-" +
      Math.random().toString(36).slice(2, 7);
  }

  function defaultState() {
    return {
      meta: {
        tripName: "越南爱爱行",
        subtitle: "胡志明 · 富国岛 · 大叻",
        origin: "上海",
        startDate: "2026-09-30",
        endDate: "2026-10-09",
        exchangeRate: 3500,   // 1 CNY ≈ ? VND（可在预算页手动修改）
        exchangeRateDate: "2026-08-11",
        exchangeRateSource: "示例汇率 · 出发前请核实",
        currentUser: "a",     // 当前使用的人 a / b
        members: [
          { id: "a", name: "小爱", role: "她", avatar: "👩", color: "#e76f51", responsible: ["行程节奏", "拍照", "餐厅"] },
          { id: "b", name: "小行", role: "他", avatar: "👨", color: "#2a9d8f", responsible: ["机票", "酒店", "交通"] }
        ],
        createdAt: nowISO(),
        lastSavedAt: "",
        lastSavedBy: "",
        version: 1
      },
      wishes: [],
      itinerary: {},
      hotels: [],
      restaurants: [],
      attractions: [],
      votes: {},          // { itemId: { a:"want"|"meh"|"no", b:"...", reason } }
      transport: [],
      budget: [],
      checklist: [],
      preDeparture: [],
      comments: {},       // { targetId: [{id,user,text,time}] }
      changelog: []
    };
  }

  /* ---------- 加载 / 持久化 ---------- */

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      // 轻量校验
      if (!parsed || !parsed.meta) return null;
      return parsed;
    } catch (e) {
      console.warn("[store] load failed", e);
      return null;
    }
  }

  function persist(state) {
    try {
      state.meta.lastSavedAt = nowISO();
      state.meta.lastSavedBy = state.meta.currentUser || "unknown";
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      notify(state);
      // 同步到云端（如已连接 Firebase）
      if (window.TripSync && TripSync.status()) {
        TripSync.push(state);
      }
      return true;
    } catch (e) {
      console.error("[store] persist failed", e);
      return false;
    }
  }

  function queueSave(state) {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { persist(state); }, AUTOSAVE_MS);
  }

  /* ---------- 订阅 ---------- */

  function subscribe(fn) { listeners.push(fn); }
  function notify(state) {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](state); } catch (e) { console.warn(e); }
    }
  }

  /* ---------- 变更日志 ---------- */

  function logChange(state, action, entity, summary) {
    state.changelog.unshift({
      id: uid("log"),
      time: nowISO(),
      user: state.meta.currentUser || "unknown",
      userName: memberName(state, state.meta.currentUser),
      action: action,      // "新增" "编辑" "删除" "完成" "评论" "投票"
      entity: entity,      // "行程" "酒店" ...
      summary: summary || ""
    });
    if (state.changelog.length > CHANGELOG_MAX) {
      state.changelog.length = CHANGELOG_MAX;
    }
  }

  function memberName(state, id) {
    var m = (state.meta.members || []).filter(function (x) { return x.id === id; })[0];
    return m ? m.name : id;
  }

  /* ---------- Store 工厂 ---------- */

  function createStore(seedFn) {
    var state = load();
    if (!state) {
      state = seedFn ? seedFn(defaultState()) : defaultState();
      persist(state);
    }
    // 确保 comments / votes / changelog 等字段存在（兼容旧数据）
    state.comments = state.comments || {};
    state.votes = state.votes || {};
    state.changelog = state.changelog || [];
    state.wishes = state.wishes || [];
    state.checklist = state.checklist || [];
    state.preDeparture = state.preDeparture || [];
    state.budget = state.budget || [];

    var api = {
      state: state,
      uid: uid,
      clone: clone,

      /* 通用集合操作 */
      list: function (key) { return state[key] || []; },

      add: function (key, item, summary) {
        if (!item.id) item.id = uid(key);
        if (!item.createdAt) item.createdAt = nowISO();
        item.updatedAt = nowISO();
        item.updatedBy = state.meta.currentUser;
        state[key].push(item);
        logChange(state, "新增", entityName(key), summary || item.title || item.name || "新条目");
        queueSave(state);
        return item;
      },

      update: function (key, id, patch, summary) {
        var arr = state[key];
        for (var i = 0; i < arr.length; i++) {
          if (arr[i].id === id) {
            Object.assign(arr[i], patch);
            arr[i].updatedAt = nowISO();
            arr[i].updatedBy = state.meta.currentUser;
            logChange(state, "编辑", entityName(key), summary || arr[i].title || arr[i].name || id);
            queueSave(state);
            return arr[i];
          }
        }
        return null;
      },

      remove: function (key, id, summary) {
        var arr = state[key];
        var idx = -1;
        for (var i = 0; i < arr.length; i++) if (arr[i].id === id) idx = i;
        if (idx >= 0) {
          var removed = arr.splice(idx, 1)[0];
          logChange(state, "删除", entityName(key), summary || removed.title || removed.name || id);
          queueSave(state);
          return removed;
        }
        return null;
      },

      /* 行程专属：某天的活动数组 */
      dayActivities: function (dateStr) {
        var d = state.itinerary[dateStr];
        return d ? (d.activities || []) : [];
      },
      setDayField: function (dateStr, field, value, summary) {
        if (!state.itinerary[dateStr]) state.itinerary[dateStr] = { activities: [] };
        state.itinerary[dateStr][field] = value;
        logChange(state, "编辑", "每日行程", summary || (dateStr + " " + field));
        queueSave(state);
      },
      addActivity: function (dateStr, act, summary) {
        if (!state.itinerary[dateStr]) state.itinerary[dateStr] = { activities: [] };
        if (!act.id) act.id = uid("act");
        act.createdAt = nowISO();
        act.updatedAt = nowISO();
        act.updatedBy = state.meta.currentUser;
        state.itinerary[dateStr].activities.push(act);
        logChange(state, "新增", "行程活动", summary || (dateStr + " " + (act.title || "新活动")));
        queueSave(state);
        return act;
      },
      updateActivity: function (dateStr, id, patch, summary) {
        var acts = state.itinerary[dateStr] && state.itinerary[dateStr].activities;
        if (!acts) return null;
        for (var i = 0; i < acts.length; i++) {
          if (acts[i].id === id) {
            Object.assign(acts[i], patch);
            acts[i].updatedAt = nowISO();
            acts[i].updatedBy = state.meta.currentUser;
            logChange(state, "编辑", "行程活动", summary || acts[i].title);
            queueSave(state);
            return acts[i];
          }
        }
        return null;
      },
      removeActivity: function (dateStr, id, summary) {
        var acts = state.itinerary[dateStr] && state.itinerary[dateStr].activities;
        if (!acts) return null;
        for (var i = 0; i < acts.length; i++) {
          if (acts[i].id === id) {
            var removed = acts.splice(i, 1)[0];
            logChange(state, "删除", "行程活动", summary || removed.title);
            queueSave(state);
            return removed;
          }
        }
        return null;
      },
      reorderActivities: function (dateStr, newOrderIds) {
        var d = state.itinerary[dateStr];
        if (!d) return;
        var map = {};
        d.activities.forEach(function (a) { map[a.id] = a; });
        d.activities = newOrderIds.map(function (id) { return map[id]; }).filter(Boolean);
        queueSave(state);
      },

      /* 愿望 */
      addWish: function (text) {
        var w = { id: uid("wish"), text: text, author: state.meta.currentUser, createdAt: nowISO() };
        state.wishes.unshift(w);
        logChange(state, "新增", "旅行愿望", text.slice(0, 30));
        queueSave(state);
        return w;
      },
      removeWish: function (id) {
        var i = state.wishes.findIndex(function (w) { return w.id === id; });
        if (i >= 0) { state.wishes.splice(i, 1); queueSave(state); }
      },

      /* 投票 */
      setVote: function (itemId, vote /* "want"|"meh"|"no" */, reason) {
        var user = state.meta.currentUser;
        if (!state.votes[itemId]) state.votes[itemId] = {};
        // 再次点同项 = 取消
        if (state.votes[itemId][user] === vote) {
          delete state.votes[itemId][user];
          logChange(state, "取消投票", "备选投票", itemId);
        } else {
          state.votes[itemId][user] = vote;
          if (reason !== undefined) state.votes[itemId].reason = reason;
          logChange(state, "投票", "备选投票", itemId + " → " + vote);
        }
        queueSave(state);
      },

      /* 评论 */
      addComment: function (targetId, text) {
        if (!state.comments[targetId]) state.comments[targetId] = [];
        var c = { id: uid("cmt"), user: state.meta.currentUser, userName: memberName(state, state.meta.currentUser), text: text, time: nowISO() };
        state.comments[targetId].push(c);
        logChange(state, "评论", "条目", text.slice(0, 30));
        queueSave(state);
        return c;
      },
      removeComment: function (targetId, cid) {
        var arr = state.comments[targetId];
        if (!arr) return;
        var i = arr.findIndex(function (c) { return c.id === cid; });
        if (i >= 0) { arr.splice(i, 1); queueSave(state); }
      },
      commentsFor: function (targetId) { return state.comments[targetId] || []; },

      /* 当前用户切换 */
      setCurrentUser: function (id) {
        state.meta.currentUser = id;
        queueSave(state);
      },

      /* 汇率 */
      setExchangeRate: function (rate, date, source) {
        state.meta.exchangeRate = parseFloat(rate);
        state.meta.exchangeRateDate = date || nowISO().slice(0, 10);
        if (source !== undefined) state.meta.exchangeRateSource = source;
        logChange(state, "编辑", "汇率", "1 CNY = " + rate + " VND");
        queueSave(state);
      },

      /* 货币换算工具 */
      cnyToVnd: function (cny) {
        return Math.round((parseFloat(cny) || 0) * (state.meta.exchangeRate || 3500));
      },
      vndToCny: function (vnd) {
        return Math.round((parseFloat(vnd) || 0) / (state.meta.exchangeRate || 3500));
      },

      /* 立即保存（拖拽等场景） */
      flush: function () {
        if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
        persist(state);
      },

      subscribe: subscribe,

      /* 重置为示例数据（原地清空再填充，保持 state 引用不变，Vue 才能感知） */
      resetToSeed: function (seedFn) {
        var fresh = seedFn(defaultState());
        Object.keys(state).forEach(function (k) { delete state[k]; });
        Object.keys(fresh).forEach(function (k) { state[k] = fresh[k]; });
        persist(state);
        notify(state);
        // 立即推送到云端（强制、无防抖、抑制回拉），覆盖云端旧数据
        if (window.TripSync && TripSync.status()) {
          TripSync.push(state, true);
        }
      },

      clearAll: function () {
        var fresh = defaultState();
        Object.keys(state).forEach(function (k) { delete state[k]; });
        Object.keys(fresh).forEach(function (k) { state[k] = fresh[k]; });
        persist(state);
        notify(state);
      },

      /* ============ 真·双人同步（已接入 Firebase） ============
       * sync.js 负责 Firebase 读写；这里提供手动 push/merge 入口。
       * 监听远端变化由 app.js 在启动时调用 TripSync.connect 设置。
       */
      push: function () {
        if (window.TripSync && TripSync.status()) { TripSync.push(state); }
        return Promise.resolve({ ok: true });
      },
      pull: function () {
        return Promise.resolve({ ok: true, state: state });
      },
      /* 收到远端更新：合并到本地 state（保留当前用户选择），通知刷新 */
      mergeRemote: function (remoteState) {
        if (!remoteState || !remoteState.meta) return;
        var keepUser = state.meta.currentUser;
        Object.keys(state).forEach(function (k) { delete state[k]; });
        Object.keys(remoteState).forEach(function (k) { state[k] = remoteState[k]; });
        state.meta.currentUser = keepUser;  // 不被远端覆盖当前用户
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        notify(state);
      },
      /* 启动云端连接（由 app.js onMounted 调用） */
      connectRemote: function (onUpdate) {
        if (!window.TripSync) return Promise.resolve(false);
        return TripSync.connect(onUpdate).then(function (ok) {
          if (ok) {
            // 首次：决定用云端还是本地
            TripSync.bootstrap(state, function (remote) {
              api.mergeRemote(remote);
            });
          }
          return ok;
        });
      },
      syncConnected: function () {
        return window.TripSync ? TripSync.status() : false;
      },
      invite: function () {
        var token = window.TRIP_ROOM_ID || ("room-" + (state.meta.tripName || "trip").slice(0, 4) + "-2026");
        var url = location.origin + location.pathname;
        return {
          token: token,
          url: url,
          note: TripSync && TripSync.isConfigured()
            ? "把这个链接发给另一位旅行者，TA 打开后两人改同一份数据，实时同步 ✅"
            : "⚠ Firebase 未配置（见 firebase-config.js），当前仅本地保存。配好后此链接可直接共享实时同步。"
        };
      }
    };

    function entityName(key) {
      return ({
        hotels: "酒店", restaurants: "餐厅", attractions: "景点",
        transport: "交通", budget: "预算", checklist: "行李清单",
        preDeparture: "出发前核对", wishes: "愿望"
      })[key] || key;
    }

    return api;
  }

  global.TripStore = {
    create: createStore,
    utils: { uid: uid, nowISO: nowISO, clone: clone }
  };

})(window);
