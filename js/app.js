/* =====================================================================
 * app.js — 越南爱爱行 主应用（Vue 3 + Leaflet + SortableJS）
 * ===================================================================== */

const { createApp, reactive, ref, computed, onMounted, nextTick, watch } = Vue;

createApp({
  setup() {
    /* ---------- Store 初始化 ---------- */
    const store = TripStore.create(TripSeed);
    const state = store.state;
    const meta = state.meta;
    window.__store = store;  // 暴露到全局，便于调试和强制操作

    // 让 Vue 能感知 store 变化：用一个响应式 tick
    const tick = ref(0);
    store.subscribe(() => { tick.value++; });

    function recompute() { void tick.value; }

    /* ---------- 导航 ---------- */
    const tabs = [
      { id: "home", ico: "🏠", label: "总览" },
      { id: "itinerary", ico: "📅", label: "行程" },
      { id: "map", ico: "🗺️", label: "地图" },
      { id: "library", ico: "📚", label: "收藏夹" },
      { id: "transport", ico: "🎫", label: "交通预订" },
      { id: "checklist", ico: "🎒", label: "清单" },
      { id: "guide", ico: "📖", label: "攻略" },
      { id: "emergency", ico: "🆘", label: "紧急/离线" }
    ];
    const tab = ref("home");

    /* ---------- 保存状态显示 ---------- */
    const saveStatus = ref("已自动保存");
    let saveTimer2 = null;
    function flashSaving() {
      saveStatus.value = "保存中…";
      clearTimeout(saveTimer2);
      saveTimer2 = setTimeout(() => {
        saveStatus.value = "已自动保存 · " + new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
      }, 700);
    }
    store.subscribe(() => flashSaving());

    /* ---------- 当前用户 ---------- */
    function setCurrentUser(id) {
      store.setCurrentUser(id);
    }
    function memberById(id) {
      return (meta.members || []).find(m => m.id === id);
    }

    /* ---------- 改昵称 / 头像 ---------- */
    const memberEditor = reactive({ open: false, id: null, data: {}, responsibleText: "" });
    const memberAvatars = ["👩", "👨", "👧", "👦", "🧑", "👱‍♀️", "👱‍♂️", "👩‍🦰", "👨‍🦰", "👸", "🤴", "🧕", "👲", "🧔", "👼", "🐶", "🐱", "🐰", "🐻"];
    function openMemberEditor(m) {
      memberEditor.open = true;
      memberEditor.id = m.id;
      memberEditor.data = { name: m.name, role: m.role, avatar: m.avatar };
      memberEditor.responsibleText = (m.responsible || []).join(", ");
    }
    function saveMember() {
      var m = (meta.members || []).find(x => x.id === memberEditor.id);
      if (!m) return;
      if (!memberEditor.data.name || !memberEditor.data.name.trim()) { alert("请填写昵称"); return; }
      m.name = memberEditor.data.name.trim();
      m.role = memberEditor.data.role;
      m.avatar = memberEditor.data.avatar || m.avatar;
      m.responsible = memberEditor.responsibleText.split(/[,，]/).map(s => s.trim()).filter(Boolean);
      store.flush();  // 立即保存（含同步到云端）
      store.logChange && store.logChange(state, "编辑", "旅行者", "改名/资料：" + m.name);
      memberEditor.open = false;
      recompute();
    }

    /* ---------- 工具函数 ---------- */
    function relTime(iso) {
      if (!iso) return "";
      const d = new Date(iso);
      const diff = (Date.now() - d.getTime()) / 1000;
      if (diff < 60) return "刚刚";
      if (diff < 3600) return Math.floor(diff / 60) + " 分钟前";
      if (diff < 86400) return Math.floor(diff / 3600) + " 小时前";
      if (diff < 86400 * 30) return Math.floor(diff / 86400) + " 天前";
      return d.toLocaleDateString("zh-CN");
    }
    function actionEmoji(a) {
      return ({ "新增": "✏️", "编辑": "✎", "删除": "🗑", "完成": "✓", "评论": "💬", "投票": "🗳", "建立": "🌟", "取消投票": "↩", "取消已订": "↩", "标记已订": "✓" })[a] || "✎";
    }
    function cityClass(c) {
      return c || "transit";
    }
    function cityName(c) {
      return ({ phuquoc: "富国岛", hcmc: "胡志明", dalat: "大叻", shanghai: "上海", transit: "中转" })[c] || c;
    }
    function typeIcon(t) {
      return ({ flight: "✈️", transit: "🚗", airport: "🛫", hotel: "🏨", food: "🍴", beach: "🏖️", sightseeing: "📸", activity: "🎯", prep: "🧳" })[t] || "•";
    }
    function transportIcon(t) {
      return ({ flight: "✈️", hotel: "🏨", insurance: "🛡️", transfer: "🚐", bus: "🚌", ticket: "🎟️" })[t] || "🎫";
    }
    function ratingStars(r) {
      if (!r) return "";
      const avg = ((r.a || 0) + (r.b || 0)) / 2;
      return "★".repeat(Math.round(avg)) + "☆".repeat(5 - Math.round(avg)) + " (" + avg.toFixed(1) + ")";
    }
    function fmtDate(iso) {
      if (!iso) return "";
      const d = new Date(iso + "T00:00:00");
      return (d.getMonth() + 1) + "月" + d.getDate() + "日 周" + weekdays[d.getDay()];
    }

    /* ---------- 倒计时 ---------- */
    const startDate = new Date("2026-09-30T18:00:00+08:00");
    const cd = reactive({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    const countdownText = ref("");
    function updateCountdown() {
      const diff = startDate.getTime() - Date.now();
      if (diff <= 0) {
        cd.days = cd.hours = cd.minutes = cd.seconds = 0;
        countdownText.value = "已出发";
        return;
      }
      cd.days = Math.floor(diff / 86400000);
      cd.hours = Math.floor((diff % 86400000) / 3600000);
      cd.minutes = Math.floor((diff % 3600000) / 60000);
      cd.seconds = Math.floor((diff % 60000) / 1000);
      countdownText.value = cd.days + " 天";
    }
    setInterval(updateCountdown, 1000);
    updateCountdown();

    /* ---------- 日期 / 行程 ---------- */
    const dateList = [
      "2026-09-30", "2026-10-01", "2026-10-02", "2026-10-03", "2026-10-04",
      "2026-10-05", "2026-10-06", "2026-10-07", "2026-10-08", "2026-10-09"
    ];
    const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
    const dates = computed(() => dateList.map(d => {
      const dt = new Date(d + "T00:00:00");
      const info = state.itinerary[d] || {};
      const m = dt.getMonth() + 1, dd = dt.getDate();
      return {
        date: d,
        dayNum: m + "/" + dd,
        weekdayShort: "周" + weekdays[dt.getDay()],
        short: m + "/" + dd,
        weekday: "周" + weekdays[dt.getDay()],
        city: info.city,
        emoji: info.emoji || "•",
        title: info.title || ""
      };
    }));
    const selectedDate = ref("2026-09-30");
    const dayTipOpen = ref(true);
    const dayPackingOpen = ref(false);
    const dayView = ref("timeline");
    const currentDay = computed(() => state.itinerary[selectedDate.value]);
    const dayActivities = computed(() => {
      const d = state.itinerary[selectedDate.value];
      return d ? (d.activities || []) : [];
    });

    /* ---------- 冲突检测 ---------- */
    const dayConflicts = computed(() => {
      const acts = dayActivities.value;
      const out = [];
      // 同一时段安排过多（≥3 个非交通活动挤在同一时段）
      var todCount = {};
      acts.forEach(function (a) {
        if (["flight", "transit", "airport"].indexOf(a.type) >= 0) return; // 交通不算
        var t = timeOfDayOf(a);
        if (!t) return;
        todCount[t] = (todCount[t] || 0) + 1;
      });
      var todName = { morning: "上午", noon: "中午", afternoon: "下午", evening: "傍晚", night: "夜间" };
      Object.keys(todCount).forEach(function (t) {
        if (todCount[t] >= 3) {
          out.push({ id: "c-tod-" + t, type: todName[t] + "安排偏满", msg: todName[t] + "有 " + todCount[t] + " 个活动，可能赶，建议分散到其他时段" });
        }
      });
      // 当天总活动偏多
      if (acts.length > 7) {
        out.push({ id: "c-full", type: "安排偏满", msg: "当天有 " + acts.length + " 个活动，可能过满，考虑删减或分散" });
      }
      return out;
    });

    /* ---------- 当日提示 ---------- */
    const dayTips = computed(() => {
      const d = currentDay.value;
      if (!d) return { outfit: "", carry: "", notice: "", weatherTodo: "" };
      const city = d.city;
      const base = {
        phuquoc: { outfit: "夏装：短袖/短裤/裙子 + 人字拖", carry: "防晒霜、泳衣、墨镜、浴巾、防水袋", notice: "防晒！补水！午后可能阵雨，带折叠伞", weatherTodo: "出海活动务必当天早上确认风浪" },
        hcmc: { outfit: "夏装 + 舒适步行鞋", carry: "折叠伞、充电宝、零钱、防扒腰包", notice: "过马路匀速别犹豫；背包前置；只用 Grab", weatherTodo: "午后雷阵雨常见，户外活动优先上午" },
        dalat: { outfit: "薄外套/卫衣 + 长裤（早晚凉）", carry: "薄外套、雨衣、晕车药（山路）", notice: "早晚温差大；山路注意；缆车雾大可能停运", weatherTodo: "山区天气多变，缆车/山顶活动当天再确认" },
        shanghai: { outfit: "舒适出行装", carry: "护照、机票、充电宝（≤100Wh 随身）", notice: "国际线提前 3h 到机场", weatherTodo: "— " },
        transit: { outfit: "舒适 + 备一件外套（机舱冷）", carry: "护照随身、机票、笔（填入境卡）", notice: "预留中转 ≥3h；行李额度提前确认", weatherTodo: "— " }
      };
      return base[city] || base.transit;
    });

    /* ---------- 时段（上/下/晚）显示 ---------- */
    // 根据活动的 timeOfDay 字段 或 旧的 start 时间 推断时段
    function timeOfDayOf(a) {
      if (a.timeOfDay) return a.timeOfDay;
      if (!a.start) return "";
      var h = parseInt(a.start.split(":")[0], 10);
      if (h < 11) return "morning";
      if (h < 13) return "noon";
      if (h < 17) return "afternoon";
      if (h < 20) return "evening";
      return "night";
    }
    function timeOfDayLabel(a) {
      var t = timeOfDayOf(a);
      return ({ morning: "🌅 上午", noon: "☀️ 中午", afternoon: "🌤 下午", evening: "🌆 傍晚", night: "🌙 夜间" })[t] || "灵活";
    }
    function timeOfDayClass(a) {
      return timeOfDayOf(a) || "";
    }

    /* ---------- 活动编辑器 ---------- */
    const actTypes = [
      { v: "activity", l: "🎯 活动" }, { v: "flight", l: "✈️ 航班" }, { v: "transit", l: "🚗 交通" },
      { v: "airport", l: "🛫 机场" }, { v: "hotel", l: "🏨 入住/退房" }, { v: "food", l: "🍴 餐厅" },
      { v: "beach", l: "🏖️ 海滩" }, { v: "sightseeing", l: "📸 景点" }, { v: "prep", l: "🧳 准备" }
    ];
    const actEditor = reactive({ open: false, editId: null, data: {} });
    function blankAct() {
      return { start: "", end: "", timeOfDay: "", title: "", type: "activity", location: "", transport: "", cost: null, currency: "CNY", booked: false, status: "idea", link: "", note: "", lat: null, lng: null };
    }
    function openActEditor(a) {
      actEditor.open = true;
      actEditor.editId = a ? a.id : null;
      actEditor.data = a ? JSON.parse(JSON.stringify(a)) : blankAct();
    }
    function saveActivity() {
      const d = JSON.parse(JSON.stringify(actEditor.data));
      if (!d.title) { alert("请填写标题"); return; }
      if (actEditor.editId) {
        store.updateActivity(selectedDate.value, actEditor.editId, d, "编辑：" + d.title);
      } else {
        store.addActivity(selectedDate.value, d, "新增：" + d.title);
      }
      actEditor.open = false;
      recompute();
    }
    function delAct(a) {
      if (confirm("删除「" + a.title + "」？")) {
        store.removeActivity(selectedDate.value, a.id, "删除：" + a.title);
        recompute();
      }
    }
    function toggleActDone(a) {
      store.updateActivity(selectedDate.value, a.id, { status: a.status === "done" ? "idea" : "done" }, (a.status === "done" ? "取消完成" : "完成") + "：" + a.title);
      recompute();
    }

    /* ---------- 复制活动 ---------- */
    const copyOpen = ref(false);
    let copySource = null;
    function copyAct(a) { copySource = a; copyOpen.value = true; }
    function doCopy(targetDate) {
      if (!copySource) return;
      const c = JSON.parse(JSON.stringify(copySource));
      delete c.id;
      c.createdAt = TripStore.utils.nowISO();
      c.updatedAt = TripStore.utils.nowISO();
      c.updatedBy = meta.currentUser;
      c.status = "idea";
      store.addActivity(targetDate, c, "复制到 " + targetDate + "：" + c.title);
      copyOpen.value = false;
      recompute();
    }

    /* ---------- 拖拽排序 ---------- */
    function initSortable() {
      const el = document.getElementById("tl-" + selectedDate.value);
      if (el) {
        if (el._sortable) el._sortable.destroy();
        el._sortable = Sortable.create(el, {
          handle: ".drag-handle",
          animation: 150,
          ghostClass: "sortable-ghost",
          chosenClass: "sortable-chosen",
          onEnd: function (evt) {
            const ids = Array.from(el.querySelectorAll(".drag-handle")).map(n => n.getAttribute("data-id"));
            store.reorderActivities(selectedDate.value, ids);
            recompute();
          }
        });
      }
    }
    watch([selectedDate, dayView, tick], () => {
      if (dayView.value === "timeline") {
        nextTick(() => initSortable());
      }
    });

    /* ---------- 评论 ---------- */
    const commentOpen = ref(false);
    const commentTarget = reactive({ id: "", title: "" });
    const commentText = ref("");
    const comments = computed(() => {
      void tick.value;
      return store.commentsFor(commentTarget.id);
    });
    function commentCount(id) {
      void tick.value;
      return store.commentsFor(id).length;
    }
    function openComments(id, title) {
      commentTarget.id = id;
      commentTarget.title = title;
      commentText.value = "";
      commentOpen.value = true;
    }
    function submitComment() {
      if (!commentText.value.trim()) return;
      store.addComment(commentTarget.id, commentText.value.trim());
      commentText.value = "";
      recompute();
    }

    /* ---------- 愿望 ---------- */
    const newWish = ref("");
    function addWish() {
      if (!newWish.value.trim()) return;
      store.addWish(newWish.value.trim());
      newWish.value = "";
      recompute();
    }

    /* ---------- 统计 / 进度 ---------- */
    const todoCount = computed(() => {
      void tick.value;
      let n = 0;
      state.transport.forEach(t => { if (!t.booked) n++; });
      state.hotels.forEach(h => { if (!h.booked) n++; });
      state.preDeparture.forEach(p => { if (!p.status) n++; });
      return n;
    });
    const totalCount = computed(() => state.transport.length + state.hotels.length + state.preDeparture.length);
    const doneCount = computed(() => {
      void tick.value;
      let n = 0;
      state.transport.forEach(t => { if (t.booked) n++; });
      state.hotels.forEach(h => { if (h.booked) n++; });
      state.preDeparture.forEach(p => { if (p.status) n++; });
      return n;
    });
    const progressPercent = computed(() => totalCount.value ? Math.round(doneCount.value / totalCount.value * 100) : 0);
    const bookedTransport = computed(() => { void tick.value; return state.transport.filter(t => t.booked).length; });
    const bookedHotel = computed(() => { void tick.value; return state.hotels.filter(h => h.booked).length; });
    const packedCount = computed(() => { void tick.value; return state.checklist.filter(c => c.packed).length; });
    const preDepDone = computed(() => { void tick.value; return state.preDeparture.filter(p => p.status).length; });

    /* ---------- 收藏库 ---------- */
    const libTab = ref("hotel");
    const libCity = ref("all");
    const libTheme = ref("all");
    const libScene = ref("all");
    const libTabCn = computed(() => ({ hotel: "酒店", restaurant: "餐厅", attraction: "景点" })[libTab.value]);

    const filteredHotels = computed(() => {
      void tick.value;
      return state.hotels.filter(h => libCity.value === "all" || h.city === libCity.value);
    });
    const filteredRestaurants = computed(() => {
      void tick.value;
      return state.restaurants.filter(r => libCity.value === "all" || r.city === libCity.value);
    });
    const filteredAttractions = computed(() => {
      void tick.value;
      return state.attractions.filter(a => {
        if (libCity.value !== "all" && a.city !== libCity.value) return false;
        if (libTheme.value !== "all" && a.category !== libTheme.value && a.category !== libTheme.value) return false;
        // 场景筛选（基于字段粗略匹配）
        if (libScene.value !== "all") {
          if (libScene.value === "下雨天" && !a.rainAlt) return false;
          if (libScene.value === "约会感" && !/日落|缆车|禅院|瀑布|花园/.test((a.name || "") + (a.category || ""))) return false;
          if (libScene.value === "性价比高" && a.ticket > 50) return false;
          if (libScene.value === "夜晚" && !/夜市|日落/.test(a.category || "")) return false;
        }
        return true;
      });
    });

    /* 投票 */
    function voteOf(itemId, user) {
      void tick.value;
      return state.votes[itemId] && state.votes[itemId][user];
    }
    function voteSummary(itemId) {
      const v = state.votes[itemId] || {};
      const parts = [];
      ["a", "b"].forEach(u => {
        if (v[u]) parts.push(memberById(u)?.name + ":" + ({ want: "想去", meh: "一般", no: "不去" })[v[u]]);
      });
      return parts.join(" · ");
    }
    function voteSummaryBadge(itemId) {
      const v = state.votes[itemId] || {};
      let want = 0, no = 0;
      ["a", "b"].forEach(u => { if (v[u] === "want") want++; if (v[u] === "no") no++; });
      if (want === 2) return "pine";
      if (no === 2) return "danger";
      return "gold";
    }

    /* 库编辑器 */
    const libEditor = reactive({ open: false, type: "hotel", data: {} });
    function openLibEditor(type, item) {
      libEditor.open = true;
      libEditor.type = type;
      libEditor.data = item ? JSON.parse(JSON.stringify(item)) : { city: "phuquoc", name: "", status: "shortlist" };
    }
    function saveLib() {
      const key = libEditor.type === "hotel" ? "hotels" : (libEditor.type === "restaurant" ? "restaurants" : "attractions");
      const d = JSON.parse(JSON.stringify(libEditor.data));
      if (!d.name) { alert("请填写名称"); return; }
      if (d.id) {
        store.update(key, d.id, d, "编辑：" + d.name);
      } else {
        store.add(key, d, "新增：" + d.name);
      }
      libEditor.open = false;
      recompute();
    }

    /* ---------- 交通 ---------- */
    const transportTypes = [
      { v: "flight", l: "✈️ 航班" }, { v: "hotel", l: "🏨 酒店" }, { v: "transfer", l: "🚐 接送" },
      { v: "insurance", l: "🛡️ 保险" }, { v: "bus", l: "🚌 巴士" }, { v: "ticket", l: "🎟️ 门票/活动" }
    ];
    const unbookedCount = computed(() => { void tick.value; return state.transport.filter(t => !t.booked).length; });
    const deadlineSoon = computed(() => {
      void tick.value;
      const now = Date.now();
      return state.transport.filter(t => {
        if (t.booked || !t.date) return false;
        const d = new Date(t.date).getTime();
        return d - now < 1000 * 60 * 60 * 24 * 50 && d > now; // 50 天内（演示）
      });
    });
    const trEditor = reactive({ open: false, data: {} });
    function openTransportEditor(item) {
      trEditor.open = true;
      trEditor.data = item ? JSON.parse(JSON.stringify(item)) : { type: "flight", title: "", date: "", confirmNo: "", platform: "", amount: 0, currency: "CNY", baggage: "", deadline: "", cancelRule: "", voucherLink: "", booked: false, owner: "b", recommendation: "", risk: "" };
    }
    function saveTransport() {
      const d = JSON.parse(JSON.stringify(trEditor.data));
      if (!d.title) { alert("请填写标题"); return; }
      if (d.id) store.update("transport", d.id, d, "编辑：" + d.title);
      else store.add("transport", d, "新增：" + d.title);
      trEditor.open = false;
      recompute();
    }

    /* ---------- 预算 ---------- */
    const budgetCategories = [
      { v: "flight", l: "机票" }, { v: "hotel", l: "酒店" }, { v: "food", l: "餐饮" },
      { v: "transport", l: "当地交通" }, { v: "ticket", l: "门票/活动" }, { v: "shopping", l: "购物" }, { v: "other", l: "其他" }
    ];
    function budgetCatLabel(c) { return (budgetCategories.find(x => x.v === c) || {}).l || c; }
    function budgetCatColor(c) {
      return ({ flight: "sunset", hotel: "sea", food: "gold", transport: "pine", ticket: "", shopping: "sunset", other: "" })[c] || "";
    }
    const totalBudgetCNY = computed(() => { void tick.value; return state.budget.reduce((s, b) => s + (b.amount || 0), 0); });
    const paidTotalCNY = computed(() => { void tick.value; return state.budget.filter(b => b.paid).reduce((s, b) => s + (b.amount || 0), 0); });
    const budgetByCategory = computed(() => {
      void tick.value;
      const map = {};
      state.budget.forEach(b => { map[b.category] = (map[b.category] || 0) + (b.amount || 0); });
      return budgetCategories.map(c => ({ key: c.v, label: c.l, total: map[c.v] || 0 }));
    });
    const bgEditor = reactive({ open: false, data: {} });
    function openBudgetEditor(item) {
      bgEditor.open = true;
      bgEditor.data = item ? JSON.parse(JSON.stringify(item)) : { category: "food", item: "", amount: 0, currency: "CNY", paid: false, owner: "a", date: "" };
    }
    function saveBudget() {
      const d = JSON.parse(JSON.stringify(bgEditor.data));
      if (!d.item) { alert("请填写项目"); return; }
      if (d.id) store.update("budget", d.id, d, "编辑：" + d.item);
      else store.add("budget", d, "新增：" + d.item);
      bgEditor.open = false;
      recompute();
    }

    /* ---------- 汇率 ---------- */
    const rateEditOpen = ref(false);
    const rateEdit = reactive({ val: meta.exchangeRate, date: meta.exchangeRateDate, source: meta.exchangeRateSource });
    function saveRate() {
      store.setExchangeRate(rateEdit.val, rateEdit.date, rateEdit.source);
      rateEditOpen.value = false;
      recompute();
    }

    /* ---------- 清单 ---------- */
    const checklistSections = [
      { key: "carry-on", label: "随身必带", icon: "🎒" },
      { key: "checked", label: "托运行李", icon: "🧳" },
      { key: "pre-trip", label: "出发前待办", icon: "📋" },
      { key: "return-check", label: "回程前检查", icon: "🔁" }
    ];
    const checklistSection = ref("carry-on");
    const filteredChecklist = computed(() => {
      void tick.value;
      return state.checklist.filter(c => c.section === checklistSection.value);
    });
    function sectionDone(key) { return state.checklist.filter(c => c.section === key && c.packed).length; }
    function sectionCount(key) { return state.checklist.filter(c => c.section === key).length; }

    const ckEditor = reactive({ open: false, data: {} });
    function openChecklistEditor(item) {
      ckEditor.open = true;
      ckEditor.data = item ? JSON.parse(JSON.stringify(item)) : { section: checklistSection.value, name: "", qty: 1, unit: "个", owner: "", bought: false, packed: false, bag: "", note: "" };
    }
    function saveChecklist() {
      const d = JSON.parse(JSON.stringify(ckEditor.data));
      if (!d.name) { alert("请填写名称"); return; }
      if (d.id) store.update("checklist", d.id, d, "编辑：" + d.name);
      else store.add("checklist", d, "新增：" + d.name);
      ckEditor.open = false;
      recompute();
    }

    /* ---------- 出发前核对 ---------- */
    const preDepGroups = ["证件", "入境", "通信", "支付", "保险", "紧急", "健康"];
    const preDepFilter = ref("all");
    const filteredPreDep = computed(() => {
      void tick.value;
      return state.preDeparture.filter(p => preDepFilter.value === "all" || p.group === preDepFilter.value);
    });

    /* ---------- 攻略 ---------- */
    const guideSection = ref("overview");

    /* ---------- 首页行程速览：从当天活动提取摘要 ---------- */
    function dayActs(date) {
      void tick.value;
      var d = state.itinerary[date];
      return d ? (d.activities || []) : [];
    }
    // 当天住哪（从酒店库按城市匹配，名字精简到6-8字）
    function dayHotel(date) {
      var dayInfo = state.itinerary[date];
      if (!dayInfo) return "";
      var city = dayInfo.city;
      if (city === "shanghai" || city === "transit") {
        var h = dayActs(date).filter(function (a) { return a.type === "hotel"; })[0];
        return h ? "入住" : "";
      }
      var matched = (state.hotels || []).filter(function (x) {
        return x.city === city && (x.booked || x.status === "shortlist");
      })[0];
      if (!matched) return "";
      var name = matched.name
        .replace(/（示例）/g, "")
        .replace(/富国岛/, "").replace(/胡志明/, "").replace(/大叻/, "")
        .replace(/长滩万豪度假酒店.*/, "万豪度假")
        .replace(/Vinpearl 度假世界.*/, "Vinpearl")
        .replace(/西贡中央邮局附近精品酒店.*/, "邮局旁精品酒店")
        .replace(/法式山坡别墅酒店.*/, "法式别墅")
        .replace(/度假酒店.*/, "度假酒店")
        .replace(/精品酒店.*/, "精品酒店")
        .slice(0, 8);
      return name;
    }
    // 当天吃啥（只取有特色的餐厅，跳过"酒店早餐/退房"等）
    function dayFoods(date) {
      var acts = dayActs(date);
      var foods = acts.filter(function (a) { return a.type === "food"; }).map(function (a) {
        var t = a.title;
        t = t.replace(/^(早餐|早午餐|午餐|下午茶|晚餐|宵夜)[：:]\s*/, "");
        t = t.replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "");
        t = t.replace(/\s*\+.*$/, "").replace(/\s*·.*$/, "");  // 去掉" + 退房"等
        t = t.replace(/[—–-].*$/, "").trim();
        return t;
      }).filter(function (t) {
        return t && !/^(酒店早餐|早餐|早餐 \+ 退房|早餐\+退房|退房|早|简餐)$/.test(t);
      });
      var seen = {}; var out = [];
      foods.forEach(function (f) {
        if (!seen[f] && out.length < 2) { seen[f] = 1; out.push(f.length > 8 ? f.slice(0, 8) : f); }
      });
      return out.join(" · ");
    }
    // 当天航班
    function dayFlight(date) {
      var acts = dayActs(date);
      var flights = acts.filter(function (a) { return a.type === "flight"; });
      if (!flights.length) return "";
      return flights.map(function (f) {
        if (f.flight && f.flight.from && f.flight.to) {
          return f.flight.from.replace(/\s.*$/, "").replace(/T\d/, "") + "→" +
                 f.flight.to.replace(/\s.*$/, "").replace(/T\d/, "");
        }
        return "";
      }).filter(Boolean).join(" · ");
    }
    // 当天亮点（1个关键活动，去掉括号和前缀）
    function dayHighlight(date) {
      var acts = dayActs(date);
      var key = acts.filter(function (a) {
        return ["sightseeing", "beach", "activity"].indexOf(a.type) >= 0;
      })[0];
      if (!key) return "";
      var t = key.title
        .replace(/^【[^】]*】/, "")
        .replace(/^[^\u4e00-\u9fa5]+\s*/, "")  // 去掉开头 emoji+空格
        .replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "")
        .replace(/\s*\+.*$/, "").trim();
      if (t.length > 10) t = t.slice(0, 10);
      return t;
    }
    // 跳转到某天行程
    function goToDay(date) {
      selectedDate.value = date;
      tab.value = "itinerary";
      dayView.value = "timeline";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    /* ---------- 地图 ---------- */
    const mapFilter = reactive({ city: "all", cat: "all" });
    let mapInstance = null;
    const mapMarkers = {};

    function statusColor(item) {
      if (item.status === "done" || item.booked) return "#3a5a40";
      if (item.status === "confirmed") return "#e76f51";
      if (item.status === "shortlist") return "#e9b44c";
      return "#1f7a8c";
    }
    function buildIcon(color, emoji) {
      return L.divIcon({
        className: "",
        html: '<div class="marker-pin" style="background:' + color + '"><span>' + (emoji || "•") + "</span></div>",
        iconSize: [24, 30], iconAnchor: [12, 28], popupAnchor: [0, -28]
      });
    }

    function renderMap() {
      const mapEl = document.getElementById("map");
      if (!mapEl) return;

      // 若 DOM 元素已被 Vue 重建（切换 tab 后 #map 是新节点），
      // 旧 mapInstance 指向的容器已脱离文档 → 必须销毁重建，否则
      // Leaflet 抛 "Map container is already initialized"。
      if (mapInstance) {
        const attached = mapInstance.getContainer && mapInstance.getContainer();
        if (!attached || !mapEl.contains(attached) || attached !== mapEl) {
          try { mapInstance.remove(); } catch (e) {}
          mapInstance = null;
          Object.keys(mapMarkers).forEach(k => delete mapMarkers[k]);
        }
      }

      try {
        if (!mapInstance) {
          mapInstance = L.map(mapEl, { scrollWheelZoom: true }).setView([12.5, 107.0], 6);
          L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '© OpenStreetMap', maxZoom: 18
          }).addTo(mapInstance);
        }
      } catch (e) {
        console.warn("[map] init failed", e);
        return;
      }

      // 强制校正尺寸（容器从隐藏变可见时必须调用）
      mapInstance.invalidateSize();

      // 清除旧标记
      Object.values(mapMarkers).forEach(m => { try { mapInstance.removeLayer(m); } catch (e) {} });
      Object.keys(mapMarkers).forEach(k => delete mapMarkers[k]);

      const pts = [];
      function addPoint(item, kind, emoji) {
        if (!item.lat || !item.lng) return;
        if (mapFilter.city !== "all" && item.city && item.city !== mapFilter.city) return;
        if (mapFilter.cat !== "all" && kind !== mapFilter.cat) return;
        const color = statusColor(item);
        const m = L.marker([item.lat, item.lng], { icon: buildIcon(color, emoji) })
          .addTo(mapInstance)
          .bindPopup(
            '<div class="map-popup-name">' + (emoji || "") + " " + (item.name || item.title || "") + "</div>" +
            '<div class="map-popup-meta">' + (item.city ? cityName(item.city) + " · " : "") +
            (kind === "hotel" ? "酒店" : kind === "food" ? "餐厅" : kind === "sight" ? "景点" : "交通") +
            (item.price ? "<br>💰 " + item.price + " " + (item.currency || "CNY") : "") +
            (item.dates ? "<br>" + item.dates : "") +
            "</div>"
          );
        mapMarkers[item.id || (kind + Math.random())] = m;
        pts.push([item.lat, item.lng]);
      }

      // 收集各类
      state.hotels.forEach(h => addPoint(h, "hotel", "🏨"));
      state.restaurants.forEach(r => addPoint(r, "food", "🍴"));
      state.attractions.forEach(a => addPoint(a, "sight", "📸"));

      // 关键交通枢纽
      const hubs = [
        { id: "pvg", name: "上海浦东国际机场 PVG", lat: 31.1443, lng: 121.8083, city: "shanghai", type: "transport" },
        { id: "pqc", name: "富国岛国际机场 PQC", lat: 10.1700, lng: 103.9933, city: "phuquoc", type: "transport" },
        { id: "sgn", name: "胡志明新山一机场 SGN", lat: 10.8189, lng: 106.6519, city: "hcmc", type: "transport" },
        { id: "dli", name: "大叻联庆机场 DLI", lat: 11.7175, lng: 108.3642, city: "dalat", type: "transport" }
      ];
      if (mapFilter.cat === "all" || mapFilter.cat === "transport") {
        hubs.forEach(h => {
          if (mapFilter.city !== "all" && h.city !== mapFilter.city) return;
          const m = L.marker([h.lat, h.lng], { icon: buildIcon("#5c4633", "✈️") })
            .addTo(mapInstance)
            .bindPopup('<div class="map-popup-name">✈️ ' + h.name + "</div>");
          mapMarkers[h.id] = m;
          pts.push([h.lat, h.lng]);
        });
      }

      // 城市间连线（仅当显示全部）
      if (mapFilter.city === "all" && mapFilter.cat === "all") {
        const route = [[31.1443, 121.8083], [10.17, 103.99], [10.8189, 106.6519], [11.7175, 108.3642]];
        const line = L.polyline(route, { color: "#e76f51", weight: 2, opacity: .5, dashArray: "6,8" }).addTo(mapInstance);
        mapMarkers["_route"] = line;
      }

      if (pts.length) {
        try { mapInstance.fitBounds(pts.length > 1 ? L.latLngBounds(pts).pad(0.15) : [pts[0], pts[0]], { maxZoom: 12 }); } catch (e) {}
      }
    }

    let mapRenderTimer = null;
    watch([() => mapFilter.city, () => mapFilter.cat, tab, tick], () => {
      if (tab.value === "map") {
        // 防抖：连续编辑时避免频繁重绘
        clearTimeout(mapRenderTimer);
        mapRenderTimer = setTimeout(() => nextTick(() => renderMap()), 150);
      }
    });

    /* ---------- 邀请 / 导入导出 / 重置 ---------- */
    const inviteOpen = ref(false);
    const inviteInfo = computed(() => store.invite());
    const resetConfirm = ref(false);
    function doReset() {
      store.resetToSeed(TripSeed);
      resetConfirm.value = false;
      recompute();
    }
    function exportData() {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "vietnam-trip-backup-" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
    }
    function importData(e) {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = function () {
        try {
          const data = JSON.parse(r.result);
          localStorage.setItem("vietnam-trip:data:v1", JSON.stringify(data));
          alert("导入成功，将刷新页面");
          location.reload();
        } catch (err) { alert("导入失败：" + err.message); }
      };
      r.readAsText(f);
    }

    /* ---------- 紧急联系人 ---------- */
    const contactEditor = reactive({ open: false, data: {}, editId: null });
    function openContactEditor(c) {
      contactEditor.open = true;
      contactEditor.editId = c ? c.id : null;
      contactEditor.data = c ? JSON.parse(JSON.stringify(c)) : { name: "", relation: "", phone: "" };
    }
    function saveContact() {
      if (!state.emergencyContacts) state.emergencyContacts = [];
      const d = JSON.parse(JSON.stringify(contactEditor.data));
      if (contactEditor.editId) {
        const i = state.emergencyContacts.findIndex(x => x.id === contactEditor.editId);
        if (i >= 0) state.emergencyContacts[i] = Object.assign({}, state.emergencyContacts[i], d);
      } else {
        d.id = TripStore.utils.uid("ec");
        state.emergencyContacts.push(d);
      }
      store.flush();
      contactEditor.open = false;
      recompute();
    }
    function removeContact(id) {
      if (!state.emergencyContacts) return;
      if (confirm("删除此联系人？")) {
        state.emergencyContacts = state.emergencyContacts.filter(x => x.id !== id);
        store.flush();
        recompute();
      }
    }

    /* ---------- 紧急信息 ---------- */
    const infoEditor = reactive({ open: false, data: {} });
    function openInfoEditor() {
      infoEditor.open = true;
      infoEditor.data = JSON.parse(JSON.stringify(state.emergencyInfo || { passportNo: "", passportExp: "", passportIssue: "", insurance: "", medical: "", docs: "" }));
    }
    function saveInfo() {
      state.emergencyInfo = JSON.parse(JSON.stringify(infoEditor.data));
      store.flush();
      infoEditor.open = false;
      recompute();
    }

    /* ---------- 云端同步状态 ---------- */
    const syncConnected = ref(false);
    const syncConfigured = ref(false);

    /* ---------- 初始化默认字段 ---------- */
    onMounted(() => {
      if (!state.emergencyContacts) state.emergencyContacts = [];
      if (!state.emergencyInfo) state.emergencyInfo = { passportNo: "", passportExp: "", passportIssue: "", insurance: "", medical: "", docs: "" };
      nextTick(() => initSortable());

      // 启动 Firebase 实时同步（如已配置）
      syncConfigured.value = window.TripSync && TripSync.isConfigured();
      if (syncConfigured.value) {
        store.connectRemote(function (remoteState) {
          // 收到远端更新 → 合并到本地（Vue 会自动重渲染）
          // 但如果本地比云端新（刚 reset/编辑），跳过这次远端回拉
          var localUpdated = state.meta && state.meta.lastSavedAt;
          var remoteUpdated = remoteState.meta && remoteState.meta.lastSavedAt;
          if (localUpdated && remoteUpdated && localUpdated > remoteUpdated) {
            console.info("[sync] 本地更新，跳过远端回拉");
            return;
          }
          store.mergeRemote(remoteState);
          recompute();
        }).then(function (ok) {
          syncConnected.value = ok;
          if (ok) flashSaving();
        });
      }
    });

    /* ---------- 返回模板可用的一切 ---------- */
    return {
      state, meta, store, tabs, tab,
      saveStatus, syncConnected, syncConfigured, setCurrentUser, memberById,
      memberEditor, memberAvatars, openMemberEditor, saveMember,
      relTime, actionEmoji, cityClass, cityName, typeIcon, transportIcon, ratingStars, fmtDate,
      cd, countdownText,
      dates, selectedDate, dayView, currentDay, dayActivities, dayConflicts, dayTips,
      dayTipOpen, dayPackingOpen,
      actTypes, actEditor, openActEditor, saveActivity, delAct, toggleActDone,
      timeOfDayLabel, timeOfDayClass,
      copyOpen, copyAct, doCopy,
      commentOpen, commentTarget, commentText, comments, commentCount, openComments, submitComment,
      newWish, addWish,
      todoCount, totalCount, doneCount, progressPercent,
      bookedTransport, bookedHotel, packedCount, preDepDone,
      libTab, libCity, libTheme, libScene, libTabCn,
      filteredHotels, filteredRestaurants, filteredAttractions,
      voteOf, voteSummary, voteSummaryBadge,
      libEditor, openLibEditor, saveLib,
      transportTypes, unbookedCount, deadlineSoon, trEditor, openTransportEditor, saveTransport,
      checklistSections, checklistSection, filteredChecklist, sectionDone, sectionCount,
      ckEditor, openChecklistEditor, saveChecklist,
      preDepGroups, preDepFilter, filteredPreDep,
      guideSection,
      dayHotel, dayFoods, dayFlight, dayHighlight, goToDay,
      mapFilter,
      inviteOpen, inviteInfo, resetConfirm, doReset, exportData, importData,
      contactEditor, openContactEditor, saveContact, removeContact,
      infoEditor, openInfoEditor, saveInfo
    };
  }
}).mount("#app");
