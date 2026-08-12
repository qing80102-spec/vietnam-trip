/* =====================================================================
 * seed.js — 示例 / 初始数据
 *
 * 时间框架（全部 2026 年）· 上海直飞胡志明往返：
 *   9/30 (三) 下班后 上海浦东 HO1327 21:05 → 胡志明 00:20+1（红眼）
 *   10/1 (四) 胡志明精华日 · 历史城区 + 咖啡 + 夜市（住胡志明 2 晚 9/30–10/1）
 *   10/2 (五) 胡志明 → 大叻（飞 ~50min）· 抵达 + 春香湖（住大叻）
 *   10/3 (六) 大叻 D2 · 童话建筑 + 火车站
 *   10/4 (日) 大叻 D3 · 禅院缆车 + 瀑布
 *   10/5 (一) 大叻 D4 · 慢节奏收尾（住大叻 4 晚 10/2–10/5）
 *   10/6 (二) 大叻 → 胡志明 → 富国岛（中转，全天移动）· 住富国岛
 *   10/7 (三) 富国岛 D2 · 出海 + 日落（住富国岛 3 晚 10/6–10/8）
 *   10/8 (四) 富国岛 D3 · 北岛乐园 / 星沙滩
 *   10/9 (五) 富国岛 → 胡志明 → 上海 VJ3900（三段连飞返程）
 *
 * 已定航班：HO1327（去程）、VJ3900（返程）。其余越南境内段待订。
 * ===================================================================== */

(function (global) {
  "use strict";

  // 生成时间 HH:mm
  function t(h) { return h; }

  global.TripSeed = function (base) {
    var s = base;

    /* ---------- 旅行愿望 ---------- */
    s.wishes = [
      { id: "wish-1", text: "在富国岛的海上日落里干一杯椰子🥥", author: "a", createdAt: "2026-08-01T10:00:00Z" },
      { id: "wish-2", text: "胡志明的滴漏咖啡配法棍早餐，慢悠悠坐一上午", author: "b", createdAt: "2026-08-01T10:05:00Z" },
      { id: "wish-3", text: "大叻清晨骑摩托去松林看云海，穿件薄外套那种", author: "a", createdAt: "2026-08-02T09:30:00Z" },
      { id: "wish-4", text: "拍一组情侣照：富国岛沙滩 + 大叻花园两种风格", author: "b", createdAt: "2026-08-03T21:00:00Z" },
      { id: "wish-5", text: "学会一句越南语的「谢谢」和「太好吃了」", author: "a", createdAt: "2026-08-05T08:00:00Z" }
    ];

    /* ---------- 每日行程框架 ---------- */
    // 每天的元信息 + 活动列表
    var D = {};

    function day(date, city, title, emoji, note, weather) {
      D[date] = {
        city: city,           // phuquoc / hcmc / dalat / shanghai / transit
        title: title,
        emoji: emoji,
        note: note,
        weather: weather || { temp: "待核实", rain: "待核实", tip: "出发前 3 天再确认天气" },
        activities: []
      };
    }

    function act(o) {
      var a = Object.assign({
        id: "act-" + Math.random().toString(36).slice(2, 8),
        start: "", end: "", timeOfDay: "", title: "", type: "activity",
        location: "", lat: null, lng: null,
        transport: "", cost: null, currency: "CNY",
        booked: false, status: "idea", // idea / confirmed / done
        link: "", note: ""
      }, o);
      // 如果没显式给 timeOfDay 但有 start 时间，自动推断
      if (!a.timeOfDay && a.start) {
        var h = parseInt(a.start.split(":")[0], 10);
        if (h < 11) a.timeOfDay = "morning";
        else if (h < 13) a.timeOfDay = "noon";
        else if (h < 17) a.timeOfDay = "afternoon";
        else if (h < 20) a.timeOfDay = "evening";
        else a.timeOfDay = "night";
      }
      return a;
    }

    // 9/30 上海出发 → 胡志明（已定 HO1327）
    day("2026-09-30", "shanghai", "出发日 · 上海 ✈ 胡志明", "🛫",
      "下班后直奔浦东机场，红眼航班飞胡志明。越南比中国慢 1 小时（UTC+7）。记得带护照、打印机票预订单、确认行李额度。",
      { temp: "上海 22~28℃", rain: "多云", tip: "出发前 3 小时到机场；国际线建议提前办值机。" });
    D["2026-09-30"].activities = [
      act({ start: "18:00", end: "19:00", title: "下班 · 收拾最后行李", type: "prep", location: "家", note: "确认护照、签证打印件、银行卡、充电宝（≤100Wh 随身）", status: "confirmed" }),
      act({ start: "19:00", end: "20:00", title: "上海家 → 浦东国际机场 PVG", type: "transit", transport: "地铁 2 号线 / 磁悬浮 / 打车", lat: 31.1443, lng: 121.8083, location: "浦东国际机场 T2", cost: 120, note: "磁悬浮凭当日机票 40 元；打车约 150~200 元", status: "idea" }),
      act({ start: "20:00", end: "21:00", title: "值机 + 安检 + 出境", type: "airport", location: "PVG T2 · 柜台 J/H", note: "自助值机；托运行李额度建议提前在航司 App 购买更便宜", status: "confirmed" }),
      act({ start: "21:05", end: "00:20", title: "✈ HO1327 上海 PVG → 胡志明 SGN", type: "flight",
        flight: { airline: "吉祥航空", flightNo: "HO1327", from: "PVG T2", to: "SGN T2", cabin: "经济", baggage: "1×23kg 托运 + 7kg 随身（待核实）" },
        cost: 2600, currency: "CNY", link: "", booked: true, status: "confirmed",
        note: "已定 ✅ 飞行 4h15min。越南慢中国 1h，抵达胡志明当地时间 10/1 00:20。时刻以官网为准。" })
    ];

    // 10/1 胡志明精华日（住胡志明，第1晚）
    day("2026-10-01", "hcmc", "胡志明精华日 · 历史城区 + 咖啡 + 夜市", "🌆",
      "红眼抵达后上午补觉，下午一天走完殖民建筑群+滴漏咖啡，晚上夜市觅食。节奏紧凑但精华全覆盖。",
      { temp: "25~32℃", rain: "10 月午后雷阵雨常见", tip: "博物馆周一多闭馆，今天周四正好开。过马路匀速别犹豫；背包前置。" });
    D["2026-10-01"].activities = [
      act({ start: "00:20", end: "02:00", title: "🛬 抵达胡志明 SGN · 入境 · 取行李", type: "airport", lat: 10.8189, lng: 106.6519, location: "新山一机场 T2", note: "e-visa 准备好；现场换少量越南盾应急", status: "confirmed" }),
      act({ start: "02:00", end: "02:45", title: "机场 → 酒店（Grab）", type: "transit", transport: "Grab 约 30~45min", cost: 60, location: "新山一机场 → 第一郡", note: "凌晨加价；建议提前 Grab 叫车", status: "idea" }),
      act({ start: "02:45", end: "11:00", title: "酒店补觉（已订 9/30 当晚房）", type: "hotel", note: "预订时备注「late check-in / 早班机抵达」", status: "confirmed" }),
      act({ start: "11:30", end: "12:30", title: "早午餐：法棍 Banh Mi + 滴漏咖啡", type: "food", location: "Banh Mi Huynh Hoa（著名法棍）", lat: 10.7720, lng: 106.6950, cost: 30, note: "胡志明最火法棍之一", status: "idea" }),
      act({ start: "13:00", end: "15:00", title: "红教堂 + 中央邮局 + 歌剧院", type: "sightseeing", lat: 10.7794, lng: 106.6950, location: "西贡圣母大教堂 / 中央邮局 / 市政剧院", note: "三处步行可达；邮局寄明信片。红教堂 2023 起修缮外观可能围挡（待核实）", status: "idea" }),
      act({ start: "15:15", end: "16:30", title: "统一宫 Independence Palace", type: "sightseeing", lat: 10.7770, lng: 106.6950, cost: 45, note: "南越总统府，地下室值得看", status: "idea" }),
      act({ start: "16:45", end: "17:45", title: "咖啡公寓 Cafe Apartment 下午茶", type: "food", lat: 10.7710, lng: 106.7010, cost: 40, note: "一栋楼几十家咖啡馆，挑一家靠窗看街景", status: "idea" }),
      act({ start: "18:30", end: "20:30", title: "Ben Thanh 夜市晚餐", type: "food", lat: 10.7720, lng: 106.6980, location: "滨城市场夜市", cost: 120, note: "海鲜大排档；注意钱包手机", status: "idea" }),
      act({ start: "21:00", end: "22:00", title: "Bitexco 金融塔 Skydeck 看夜景（备选）", type: "sightseeing", lat: 10.7716, lng: 106.7026, cost: 80, note: "城市灯火全景", status: "idea" })
    ];

    // 10/2 胡志明 → 大叻（住大叻，第1晚）
    day("2026-10-02", "transit", "胡志明 ✈ 大叻 · 山城初见", "✈️",
      "上午退房飞大叻（~50min），下午春香湖散步+夜市。换上外套！大叻比胡志明凉 10 度。",
      { temp: "胡志明 25~32℃ / 大叻 14~22℃（明显转凉）", rain: "大叻 10 月雨季，午后阵雨", tip: "温差大，下飞机就加外套；山路易晕车，提前吃药。" });
    D["2026-10-02"].activities = [
      act({ start: "07:30", end: "08:30", title: "早餐 + 退房", type: "food", status: "confirmed" }),
      act({ start: "09:00", end: "09:30", title: "酒店 → SGN 机场", type: "transit", transport: "Grab 约 30~45min", cost: 60, status: "idea" }),
      act({ start: "10:30", end: "11:20", title: "✈ 胡志明 SGN → 大叻 DLI（待订）", type: "flight", flight: { airline: "越捷 / 越南航空（待订）", flightNo: "待订", from: "SGN", to: "DLI", baggage: "待核实" }, cost: 500, currency: "CNY", booked: false, status: "idea", note: "飞 ~50min；山区机场能见度低时可能延误" }),
      act({ start: "12:00", end: "13:00", title: "联庆机场 → 大叻市区（35km 山路）", type: "transit", lat: 11.7175, lng: 108.3642, transport: "机场巴士 / 拼车 / 包车", cost: 50, note: "山路约 40min；机场大巴便宜", status: "idea" }),
      act({ start: "13:30", end: "14:30", title: "酒店入住 + 午餐（火锅/米线）", type: "hotel", status: "confirmed" }),
      act({ start: "15:00", end: "17:00", title: "春香湖 Xuan Huong 湖边散步", type: "sightseeing", lat: 11.9430, lng: 108.4400, cost: 40, note: "清晨湖面有雾，很美", status: "idea" }),
      act({ start: "17:30", end: "19:00", title: "大叻夜市 + 烤玉米米饼（大叻披萨）", type: "food", lat: 11.9450, lng: 108.4410, cost: 60, note: "试 bánh tráng nướng，大叻灵魂小吃", status: "idea" })
    ];

    // 10/3 大叻 D2 · 童话建筑 + 火车站
    day("2026-10-03", "dalat", "大叻 D2 · 童话建筑 + 火车站", "🚂",
      "一天打卡大叻标志性建筑：疯狂屋、火车站、保大行宫、玛丽修道院，傍晚松林咖啡。",
      { temp: "14~22℃", rain: "10 月午后阵雨", tip: "早晚凉，备薄外套/卫衣；紫外线仍强。" });
    D["2026-10-03"].activities = [
      act({ start: "07:30", end: "08:30", title: "酒店早餐 + 山景咖啡", type: "food", status: "confirmed" }),
      act({ start: "09:00", end: "11:00", title: "疯狂屋 Crazy House", type: "sightseeing", lat: 11.9333, lng: 108.4360, cost: 40, note: "怪诞建筑，像走进童话；适合拍照", status: "idea" }),
      act({ start: "11:15", end: "12:30", title: "大叻火车站 Da Lat Station", type: "sightseeing", lat: 11.9383, lng: 108.4283, cost: 30, note: "复古火车头，可乘短途观光火车到 Trai Mat", status: "idea" }),
      act({ start: "12:30", end: "14:00", title: "午餐：大叻火锅 / 烤肉", type: "food", cost: 100, status: "idea" }),
      act({ start: "14:30", end: "16:00", title: "保大夏宫 Bao Dai Summer Palace", type: "sightseeing", lat: 11.9319, lng: 108.4497, cost: 25, status: "idea" }),
      act({ start: "16:00", end: "17:30", title: "玛丽修道院 Domaine de Marie", type: "sightseeing", lat: 11.9222, lng: 108.4333, cost: 0, note: "粉红教堂，黄昏光线好", status: "idea" }),
      act({ start: "18:00", end: "20:00", title: "晚餐 + 大叻酸奶 / 草莓甜品", type: "food", cost: 80, status: "idea" })
    ];

    // 10/4 大叻 D3 · 禅院缆车 + 瀑布
    day("2026-10-04", "dalat", "大叻 D3 · 禅院缆车 + 瀑布", "🌳",
      "竹林禅院 + 单线缆车俯瞰松林，下午 Datanla 瀑布，傍晚 Langbiang 看云海（备选）。",
      { temp: "14~22℃", rain: "山区午后阵雨", tip: "缆车雾大可能停运，预留替代方案。" });
    D["2026-10-04"].activities = [
      act({ start: "08:00", end: "09:00", title: "早餐", type: "food", status: "confirmed" }),
      act({ start: "09:30", end: "12:00", title: "竹林禅院 Truc Lam + 凤凰山缆车", type: "sightseeing", lat: 11.9630, lng: 108.4530, cost: 80, note: "亚洲最长单线缆车之一，俯瞰松林湖景", status: "idea" }),
      act({ start: "12:30", end: "14:00", title: "午餐：山景餐厅", type: "food", cost: 80, status: "idea" }),
      act({ start: "14:30", end: "16:30", title: "Datanla 瀑布 + 过山车滑道", type: "activity", lat: 11.8900, lng: 108.4500, cost: 70, note: "可自控过山车下到瀑布，好玩", status: "idea" }),
      act({ start: "17:00", end: "19:00", title: "【备选】Langbiang 山顶看云海日落", type: "sightseeing", lat: 12.0200, lng: 108.4700, cost: 100, note: "吉普车上山；如天气差改逛花园", status: "idea" }),
      act({ start: "19:30", end: "21:00", title: "晚餐 + 大叻热红酒（大叻特色）", type: "food", cost: 120, status: "idea" })
    ];

    // 10/5 大叻 D4 · 慢节奏收尾
    day("2026-10-05", "dalat", "大叻 D4 · 慢节奏收尾", "🍃",
      "大叻有 4 天，最后一天放慢：春香湖晨步、咖啡馆泡一下、逛花园。为明天去富国岛养精蓄锐。",
      { temp: "14~22℃", rain: "山区午后阵雨", tip: "明天要中转去富国岛，今晚早点休息。" });
    D["2026-10-05"].activities = [
      act({ start: "07:00", end: "08:30", title: "春香湖晨步 + 山景咖啡馆早餐", type: "food", lat: 11.9430, lng: 108.4400, cost: 50, note: "清晨湖面有雾，很美", status: "idea" }),
      act({ start: "09:30", end: "12:00", title: "Big Rose Garden / Trai Mat 花园慢游", type: "sightseeing", lat: 11.9100, lng: 108.4700, cost: 30, note: "大叻是花城，适合拍照", status: "idea" }),
      act({ start: "12:30", end: "14:00", title: "午餐：大叻特色 lẩu bò（牛肉火锅）", type: "food", cost: 90, status: "idea" }),
      act({ start: "15:00", end: "17:00", title: "咖啡馆下午茶 + 收拾行李", type: "prep", note: "理清明天去富国岛要带的", status: "confirmed" }),
      act({ start: "18:00", end: "20:00", title: "晚餐：法式山景餐厅（约会感）", type: "food", lat: 11.9420, lng: 108.4390, cost: 200, note: "山景 + 落日", status: "idea" })
    ];

    // 10/6 大叻 → 胡志明 → 富国岛（中转，全天移动；住富国岛）
    day("2026-10-06", "transit", "大叻 ✈ 胡志明 ✈ 富国岛 · 全天移动", "🛫",
      "大叻没有直飞富国岛，需经胡志明中转。建议买联程票（DLI→SGN→PQC）或留足中转时间（≥2.5h）。到大叻...到富国岛估计下午了。",
      { temp: "大叻 14~22℃ / 富国岛 26~31℃（回暖）", rain: "富国岛午后可能阵雨", tip: "换回夏装！防晒霜、人字拖、泳衣随身。" });
    D["2026-10-06"].activities = [
      act({ start: "07:30", end: "08:30", title: "早餐 + 退房", type: "food", status: "confirmed" }),
      act({ start: "09:00", end: "09:30", title: "酒店 → 联庆机场", type: "transit", transport: "拼车/包车", cost: 50, status: "idea" }),
      act({ start: "10:30", end: "11:30", title: "✈ 大叻 DLI → 胡志明 SGN（待订）", type: "flight", flight: { airline: "越捷 / 越南航空（待订）", flightNo: "待订", from: "DLI", to: "SGN", baggage: "待核实" }, cost: 500, currency: "CNY", booked: false, status: "idea", note: "飞 ~50min" }),
      act({ start: "11:30", end: "14:30", title: "SGN 中转（≥2.5h 缓冲）+ 机场午餐", type: "airport", location: "新山一机场", note: "建议买联程票行李直挂；非联程需重新办登机", status: "confirmed" }),
      act({ start: "15:00", end: "16:00", title: "✈ 胡志明 SGN → 富国岛 PQC（待订）", type: "flight", flight: { airline: "越捷 / 越南航空（待订）", flightNo: "待订", from: "SGN", to: "PQC", baggage: "待核实" }, cost: 600, currency: "CNY", booked: false, status: "idea", note: "岛内短飞 ~1h" }),
      act({ start: "16:30", end: "17:00", title: "富国岛机场 → 酒店（接驳）", type: "transit", lat: 10.1700, lng: 103.9933, transport: "酒店接驳 / Grab", cost: 0, note: "提前邮件预约免费接驳", status: "idea" }),
      act({ start: "17:30", end: "18:30", title: "酒店入住 + 长滩看日落", type: "beach", lat: 10.2089, lng: 103.9356, location: "长滩 Long Beach", note: "日落方向最佳", status: "confirmed" }),
      act({ start: "19:00", end: "21:00", title: "Dinh Cau 夜市海鲜晚餐", type: "food", lat: 10.2217, lng: 103.9645, location: "富国岛夜市", cost: 200, note: "现挑海鲜代加工；现金为主", status: "idea" })
    ];

    // 10/7 富国岛 D2 · 出海 + 日落（住富国岛，第2晚）
    day("2026-10-07", "phuquoc", "富国岛 D2 · 出海跳岛 + 落日", "🚤",
      "出海跳岛一日（4 岛 / 钓鱼 + 浮潜），傍晚返程看日落。富国岛有 2.5 天，节奏舒服。",
      { temp: "26~31℃", rain: "海上天气多变，如风浪大会取消", tip: "晕船药提前 30min 吃；浮潜面镜可自带更卫生。" });
    D["2026-10-07"].activities = [
      act({ start: "08:00", end: "08:30", title: "酒店早餐", type: "food", status: "confirmed" }),
      act({ start: "09:00", end: "16:00", title: "出海 4 岛一日游（浮潜+海钓+午餐）", type: "activity", lat: 10.235, lng: 103.985, location: "An Thoi 群岛 / May Rut 岛", cost: 350, currency: "CNY", note: "携程/Klook 预订含午餐；含 May Rut、Gam Ghi、Hon Thom", link: "", booked: false, status: "idea" }),
      act({ start: "16:30", end: "18:00", title: "Sao Beach 星沙滩看日落 / Dinh Cau 灯塔", type: "beach", lat: 10.2333, lng: 103.9833, location: "Bãi Sao 星沙滩 / Dinh Cau 灯塔", note: "白沙滩日落；富国岛标志性日落点", status: "idea" }),
      act({ start: "19:00", end: "21:00", title: "晚餐：夜市海鲜续摊", type: "food", lat: 10.2217, lng: 103.9645, location: "富国岛夜市", cost: 150, note: "现挑海鲜代加工", status: "idea" })
    ];

    // 10/8 富国岛 D3 · 北岛乐园 / 星沙滩（住富国岛，第3晚）
    day("2026-10-08", "phuquoc", "富国岛 D3 · 北岛乐园 / 星沙滩", "🎢",
      "备选两套：A 北岛 VinWonders 乐园 + 缆车；B 慢节奏星沙滩 + 买伴手礼。晚上收拾行李，明天返程。",
      { temp: "26~31℃", rain: "室内乐园雨天友好", tip: "VinWonders + 世界最长跨海缆车套票更划算。明天三段连飞，今晚早点收行李。" });
    D["2026-10-08"].activities = [
      act({ start: "08:00", end: "08:30", title: "酒店早餐", type: "food", status: "confirmed" }),
      act({ start: "09:00", end: "15:00", title: "【备选 A】VinWonders 乐园 + 跨海缆车", type: "activity", lat: 10.3789, lng: 103.9922, location: "VinWonders Phu Quoc + Hon Thom 缆车", cost: 300, currency: "CNY", note: "世界最长跨海缆车 7.9km，雨天可玩室内乐园", booked: false, status: "idea" }),
      act({ start: "15:00", end: "17:00", title: "【备选 B】Ong Lang 海滩 + 买伴手礼（鱼露、咖啡豆、Sim 酒）", type: "beach", lat: 10.2400, lng: 103.9300, note: "富国岛特产：鱼露、Sim 酒、咖啡", status: "idea" }),
      act({ start: "17:30", end: "18:30", title: "长滩最后一次日落", type: "beach", lat: 10.2089, lng: 103.9356, location: "长滩 Long Beach", note: "富国岛最后一晚的日落", status: "idea" }),
      act({ start: "19:00", end: "21:00", title: "告别富国岛晚餐：海景餐厅", type: "food", cost: 250, note: "海岛最后一晚，吃好点", status: "idea" }),
      act({ start: "21:00", end: "22:00", title: "回酒店收拾行李（明天三段连飞返程）", type: "prep", status: "confirmed", note: "理清明天要带的、液体托运、贵重物品随身" })
    ];

    // 10/9 返程 富国岛 → 胡志明 → 上海（三段连飞，已定 VJ3900）
    day("2026-10-09", "transit", "富国岛 → 胡志明 → 上海 · 三段连飞返程", "🛬",
      "⚠ 今天三段连飞：富国岛→胡志明→上海。务必选富国岛上午早班机，与 VJ3900 预留 ≥3h 中转。任何一段延误都可能赶不上国际段，建议买联程或留足缓冲。",
      { temp: "富国岛 26~31℃ / 胡志明 25~32℃", rain: "可能阵雨", tip: "⚠ 返程风险日：国际段值机排队久，提前 3~4h 到 SGN；液体托运提前处理好。" });
    D["2026-10-09"].activities = [
      act({ start: "07:00", end: "08:00", title: "早餐 + 退房 + 最后行李检查", type: "prep", status: "confirmed", note: "⚠ 液体托运、充电宝随身、护照签证齐" }),
      act({ start: "08:00", end: "08:30", title: "酒店 → 富国岛机场", type: "transit", transport: "酒店接驳 / Grab", cost: 0, status: "idea" }),
      act({ start: "09:30", end: "10:30", title: "✈ 富国岛 PQC → 胡志明 SGN（待订·选早班！）", type: "flight", flight: { airline: "越捷 / 越南航空（待订）", flightNo: "待订", from: "PQC", to: "SGN", baggage: "待核实" }, cost: 600, currency: "CNY", booked: false, status: "idea", note: "⚠ 必须选上午早班机，为国际段留 ≥3h 中转" }),
      act({ start: "11:00", end: "16:00", title: "SGN 中转（≥3h 缓冲）+ 免税店/休息", type: "airport", location: "新山一机场 T2", note: "⚠ 国际段值机排队久；可在机场寄存行李后逛免税店", status: "confirmed" }),
      act({ start: "16:00", end: "20:00", title: "国际段值机 + 安检 + 出境", type: "airport", location: "新山一机场 T2", note: "提前值机；退税办理", status: "confirmed" }),
      act({ start: "20:00", end: "01:00", title: "✈ VJ3900 胡志明 SGN → 上海 PVG", type: "flight", flight: { airline: "越捷航空", flightNo: "VJ3900", from: "SGN", to: "PVG", cabin: "经济", baggage: "待核实" }, cost: 2600, currency: "CNY", booked: true, status: "confirmed", note: "已定 ✅ 飞行约 4h。越南慢中国 1h，抵达上海约 10/10 01:00（北京时间）。时刻以官网为准。" }),
      act({ start: "01:00", end: "02:30", title: "🛬 抵达上海浦东 → 回家 🎉", type: "transit", transport: "磁悬浮（已停运则打车）/ 地铁 / 打车", cost: 120, status: "confirmed", note: "凌晨到家，旅程圆满结束" })
    ];

    s.itinerary = D;

    /* ---------- 酒店库（全部已订 ✅） ---------- */
    s.hotels = [
      { id: "h-1", name: "银地西尔酒店 Silverland Yen", city: "hcmc", status: "confirmed", booked: true,
        dates: "9/30（1 晚，红眼抵达）", price: 525, currency: "CNY", roomType: "精品房（备注高楼层+late check-in）",
        breakfast: "含早", cancel: "依预订政策", checkIn: "14:00", checkOut: "12:00",
        lat: 10.7719, lng: 106.6989, link: "", owner: "b",
        rating: { a: 5, b: 5 }, review: "滨城市场旁，第一郡正核心，景点步行全可达；员工服务 9.8 分；屋顶泳池。红眼抵达性价比之选。" },
      { id: "h-2", name: "西贡日航酒店 Hotel Nikko Saigon", city: "hcmc", status: "confirmed", booked: true,
        dates: "10/1（1 晚）", price: 900, currency: "CNY", roomType: "豪华房",
        breakfast: "含早", cancel: "依预订政策", checkIn: "14:00", checkOut: "12:00",
        lat: 10.7563, lng: 106.6980, link: "", owner: "b",
        rating: { a: 5, b: 5 }, review: "五星豪华，评分 9.4；离机场较近。10/1 玩一天回来好好享受一晚。和银地西尔同在第一郡，搬家约 5-10 分钟车程。" },
      { id: "h-3", name: "NIA Hotel 大叻", city: "dalat", status: "confirmed", booked: true,
        dates: "10/2–10/3（2 晚）", price: 300, currency: "CNY", roomType: "舒适房（要空间大的房型）",
        breakfast: "含早（现做越南菜+鲜榨果汁）", cancel: "依预订政策", checkIn: "14:00", checkOut: "12:00",
        lat: 11.9460, lng: 108.4310, link: "", owner: "b",
        rating: { a: 5, b: 4 }, review: "2024 新开业，携程 4.9 分；市中心，逛景点/夜市方便。⚠ 卫生间偏小，订房备注要大房型。" },
      { id: "h-4", name: "合梅森精品住宿及咖啡馆 Hè Maison", city: "dalat", status: "confirmed", booked: true,
        dates: "10/4–10/5（2 晚）", price: 350, currency: "CNY", roomType: "精品房",
        breakfast: "含早（带咖啡馆）", cancel: "依预订政策", checkIn: "14:00", checkOut: "12:00",
        lat: 11.9350, lng: 108.4410, link: "", owner: "b",
        rating: { a: 5, b: 5 }, review: "法式精品，山坡上，浪漫氛围+咖啡馆+鸡尾酒吧，适合情侣慢节奏收尾。⚠ 隔音一般；有机场接送服务。" },
      { id: "h-5", name: "富国岛萨林达度假酒店 Salinda Resort", city: "phuquoc", status: "confirmed", booked: true,
        dates: "10/6–10/7（2 晚）", price: 1000, currency: "CNY", roomType: "豪华海景房",
        breakfast: "含双早", cancel: "依预订政策", checkIn: "14:00", checkOut: "12:00",
        lat: 10.2120, lng: 103.9630, link: "", owner: "b",
        rating: { a: 5, b: 5 }, review: "长滩五星级度假酒店，沙滩+落日方向；含免费机场接驳。" },
      { id: "h-6", name: "富国岛 JW 万豪度假酒店 JW Marriott Phu Quoc", city: "phuquoc", status: "confirmed", booked: true,
        dates: "10/8（1 晚，最后升级享受）", price: 1800, currency: "CNY", roomType: "豪华园景/海景房",
        breakfast: "含双早", cancel: "依预订政策", checkIn: "14:00", checkOut: "12:00",
        lat: 10.3970, lng: 103.9780, link: "", owner: "b",
        rating: { a: 5, b: 5 }, review: "北岛顶级度假酒店，建筑设计大奖；最后一晚好好享受。⚠ 在北岛，10/9 退房去机场预留充足时间。" }
    ];

    /* ---------- 餐厅库 ---------- */
    s.restaurants = [
      { id: "r-1", name: "富国岛夜市海鲜代加工（示例）", city: "phuquoc", cuisine: "海鲜",
        meal: "晚餐", price: 200, currency: "CNY", lat: 10.2217, lng: 103.9645,
        mustOrder: "现挑石斑/虾/螃蟹代加工", hours: "17:00–23:00（待核实）", reservation: "否",
        rating: { a: 4, b: 5 }, reason: "夜市氛围 + 现选现做", note: "现金为主；注意秤" },
      { id: "r-2", name: "Banh Mi Huynh Hoa（示例）", city: "hcmc", cuisine: "越南法棍",
        meal: "早餐", price: 20, currency: "CNY", lat: 10.7720, lng: 106.6950,
        mustOrder: "招牌豪华法棍", hours: "06:30–21:00（待核实）", reservation: "否",
        rating: { a: 5, b: 5 }, reason: "胡志明最火法棍之一，现做现卖" },
      { id: "r-3", name: "Cafe Apartment 咖啡公寓（示例）", city: "hcmc", cuisine: "咖啡",
        meal: "下午茶", price: 40, currency: "CNY", lat: 10.7710, lng: 106.7010,
        mustOrder: "滴漏咖啡 / 蛋咖啡", hours: "07:00–22:00（待核实）", reservation: "否",
        rating: { a: 5, b: 4 }, reason: "一栋楼几十家咖啡馆，挑一家靠窗看街景" },
      { id: "r-4", name: "大叻夜市烤玉米米饼摊（示例）", city: "dalat", cuisine: "街头小吃",
        meal: "晚餐/宵夜", price: 30, currency: "CNY", lat: 11.9450, lng: 108.4410,
        mustOrder: "bánh tráng nướng 大叻披萨", hours: "傍晚–深夜", reservation: "否",
        rating: { a: 4, b: 4 }, reason: "大叻夜市灵魂小吃，便宜好玩" },
      { id: "r-5", name: "大叻法式山景餐厅（示例）", city: "dalat", cuisine: "法餐/越南菜",
        meal: "晚餐", price: 200, currency: "CNY", lat: 11.9420, lng: 108.4390,
        mustOrder: "红酒 + 牛排", hours: "17:00–22:00（待核实）", reservation: "建议预约",
        rating: { a: 5, b: 4 }, reason: "山景 + 落日，约会感拉满" }
    ];

    /* ---------- 景点库 ---------- */
    s.attractions = [
      { id: "a-1", name: "Dinh Cau 岩石庙灯塔", city: "phuquoc", category: "日落", status: "shortlist",
        bestTime: "日落", duration: "1h", ticket: 0, reservation: "否",
        lat: 10.2217, lng: 103.9650, photoTip: "退潮时岩石纹理 + 日落剪影",
        rainAlt: "夜市避雨", rating: { a: 5, b: 4 }, note: "富国岛标志性日落点" },
      { id: "a-2", name: "Sao Beach 星沙滩", city: "phuquoc", category: "海滩", status: "shortlist",
        bestTime: "上午/日落", duration: "2~3h", ticket: 0, reservation: "否",
        lat: 10.2333, lng: 103.9833, photoTip: "白沙滩 + 椰林，带偏振镜",
        rainAlt: "VinWonders 室内乐园", rating: { a: 5, b: 5 }, note: "富国岛最美白沙滩之一" },
      { id: "a-3", name: "VinWonders + Hon Thom 跨海缆车", city: "phuquoc", category: "乐园", status: "shortlist",
        bestTime: "全天", duration: "5~6h", ticket: 300, currency: "CNY", reservation: "建议网上买票",
        lat: 10.3789, lng: 103.9922, photoTip: "缆车上拍跨海全景",
        rainAlt: "室内乐园雨天友好", rating: { a: 3, b: 5 }, note: "世界最长跨海缆车 7.9km" },
      { id: "a-4", name: "An Thoi 4 岛出海跳岛", city: "phuquoc", category: "出海", status: "shortlist",
        bestTime: "上午出发", duration: "全天", ticket: 350, currency: "CNY", reservation: "建议预约",
        lat: 10.235, lng: 103.985, photoTip: "水下GoPro + 岛屿俯视",
        rainAlt: "风浪大取消", rating: { a: 5, b: 4 }, note: "含浮潜、海钓、午餐" },
      { id: "a-5", name: "西贡圣母大教堂 + 中央邮局", city: "hcmc", category: "历史建筑", status: "shortlist",
        bestTime: "上午", duration: "1.5h", ticket: 0, reservation: "否",
        lat: 10.7794, lng: 106.6950, photoTip: "邮局内拱顶 + 复古电话亭",
        rainAlt: "邮局室内", rating: { a: 5, b: 4 }, note: "红教堂 2023 起修缮，外观可能围挡（待核实）" },
      { id: "a-6", name: "统一宫 Independence Palace", city: "hcmc", category: "历史", status: "shortlist",
        bestTime: "下午", duration: "2h", ticket: 45, currency: "CNY", reservation: "现场购票",
        lat: 10.7770, lng: 106.6950, photoTip: "屋顶停机坪 + 地下指挥室",
        rainAlt: "室内", rating: { a: 4, b: 5 }, note: "南越总统府，历史感强" },
      { id: "a-7", name: "战争遗迹博物馆", city: "hcmc", category: "博物馆", status: "shortlist",
        bestTime: "下午", duration: "2h", ticket: 30, currency: "CNY", reservation: "现场",
        lat: 10.7790, lng: 106.6898, photoTip: "谨慎拍摄，内容沉重",
        rainAlt: "室内", rating: { a: 4, b: 4 }, note: "内容较压抑，预留情绪" },
      { id: "a-8", name: "疯狂屋 Crazy House", city: "dalat", category: "怪诞建筑", status: "shortlist",
        bestTime: "上午", duration: "1.5h", ticket: 40, currency: "CNY", reservation: "现场",
        lat: 11.9333, lng: 108.4360, photoTip: "错落楼梯 + 树洞窗框",
        rainAlt: "雨中更有氛围", rating: { a: 5, b: 4 }, note: "像走进高迪+童话" },
      { id: "a-9", name: "大叻火车站", city: "dalat", category: "复古", status: "shortlist",
        bestTime: "上午/下午", duration: "1h", ticket: 30, currency: "CNY", reservation: "现场",
        lat: 11.9383, lng: 108.4283, photoTip: "齿轨火车头 + 站台",
        rainAlt: "站台有顶", rating: { a: 4, b: 4 }, note: "可乘观光火车到 Trai Mat 寺" },
      { id: "a-10", name: "竹林禅院 + 凤凰山缆车", city: "dalat", category: "禅院/缆车", status: "shortlist",
        bestTime: "上午（避开雾）", duration: "2.5h", ticket: 80, currency: "CNY", reservation: "现场",
        lat: 11.9630, lng: 108.4530, photoTip: "缆车俯瞰松林 + 湖",
        rainAlt: "雾大缆车停运", rating: { a: 5, b: 5 }, note: "亚洲最长单线缆车之一" },
      { id: "a-11", name: "Datanla 瀑布", city: "dalat", category: "瀑布", status: "shortlist",
        bestTime: "上午/下午", duration: "2h", ticket: 70, currency: "CNY", reservation: "现场",
        lat: 11.8900, lng: 108.4500, photoTip: "自控过山车视角",
        rainAlt: "雨中水量大更壮观", rating: { a: 4, b: 5 }, note: "可坐过山车滑道下到瀑布" },
      { id: "a-12", name: "Langbiang 山", city: "dalat", category: "山顶日出/日落", status: "shortlist",
        bestTime: "日落", duration: "3h", ticket: 100, currency: "CNY", reservation: "吉普车",
        lat: 12.0200, lng: 108.4700, photoTip: "云海 + 少数民族村落",
        rainAlt: "天气差改花园", rating: { a: 4, b: 4 }, note: "吉普车上山，颠簸" }
    ];

    /* ---------- 交通 / 预订中心 ---------- */
    s.transport = [
      { id: "t-1", type: "flight", title: "✅ 国际段去程：上海 PVG → 胡志明 SGN（HO1327）", date: "2026-09-30",
        airline: "吉祥航空 HO1327", confirmNo: "已定 ✅", platform: "吉祥航空官网 / 携程",
        amount: 2600, currency: "CNY", baggage: "1×23kg 托运 + 7kg 随身（待核实）",
        deadline: "已出票", cancelRule: "依舱位（待核实）", voucherLink: "",
        booked: true, owner: "b", status: "done",
        recommendation: "已定 HO1327，21:05 PVG 起飞 → 00:20+1 SGN 到达，飞行 4h15min。时刻以官网为准。",
        risk: "国庆旺季；红眼航班抵达凌晨，需订当晚酒店。" },
      { id: "t-2", type: "flight", title: "岛内段：胡志明 SGN → 大叻 DLI（待订）", date: "2026-10-02",
        airline: "越捷 / 越南航空（待订）", confirmNo: "待预订", platform: "越捷官网 / Skyscanner",
        amount: 500, currency: "CNY", baggage: "廉航注意单独购买（待核实）",
        deadline: "提前 2~4 周", cancelRule: "廉航一般不可退", voucherLink: "",
        booked: false, owner: "b", status: "todo",
        recommendation: "首选：越南航空含行李。备选：越捷廉航（便宜但行李另算）。飞 ~50min。预留：联庆机场→市区 40min 山路。",
        risk: "山区机场能见度低易延误；廉航行李额度易超。" },
      { id: "t-3", type: "flight", title: "岛内段：大叻 DLI → 胡志明 SGN → 富国岛 PQC（中转·待订）", date: "2026-10-06",
        airline: "越捷 / 越南航空（待订）", confirmNo: "待预订", platform: "航司官网",
        amount: 1100, currency: "CNY", baggage: "待核实", deadline: "提前 2~4 周",
        cancelRule: "依航司", voucherLink: "", booked: false, owner: "b", status: "todo",
        recommendation: "⚠ 大叻↔富国岛无直飞，必须经胡志明中转。首选：买 DLI→SGN→PQC 联程票（行李直挂）。预留中转 ≥2.5h。",
        risk: "非联程需重新办登机+取行李；全天在路上。" },
      { id: "t-4", type: "flight", title: "岛内段：富国岛 PQC → 胡志明 SGN（待订）", date: "2026-10-08",
        airline: "越捷 / 越南航空（待订）", confirmNo: "待预订", platform: "航司官网",
        amount: 600, currency: "CNY", baggage: "待核实", deadline: "提前 2~4 周",
        cancelRule: "依航司", voucherLink: "", booked: false, owner: "b", status: "todo",
        recommendation: "选傍晚班次，飞 ~1h 到胡志明，住一晚为明天返程做准备。",
        risk: "廉航行李额度易超。" },
      { id: "t-5", type: "flight", title: "✅ 国际段返程：胡志明 SGN → 上海 PVG（VJ3900）", date: "2026-10-09",
        airline: "越捷航空 VJ3900", confirmNo: "已定 ✅", platform: "越捷官网 / 携程",
        amount: 2600, currency: "CNY", baggage: "1×23kg（待核实）", deadline: "已出票",
        cancelRule: "依舱位", voucherLink: "", booked: true, owner: "b", status: "done",
        recommendation: "已定 VJ3900，~20:00 SGN 起飞 → ~01:00+1 PVG 到达，飞行约 4h。白天还能在胡志明逛。时刻以官网为准。",
        risk: "国庆返程紧俏；红眼抵达上海凌晨。" },
      { id: "t-6", type: "hotel", title: "✅ 酒店：9 晚全部已订（6 家酒店）", date: "2026-09-30",
        confirmNo: "已订 ✅", platform: "Booking / Agoda / 官网", amount: 5875, currency: "CNY",
        deadline: "已出确认", cancelRule: "依各酒店政策", voucherLink: "", booked: true, owner: "b", status: "done",
        recommendation: "胡志明：银地西尔(9/30)+日航(10/1)；大叻：NIA(10/2-3)+合梅森(10/4-5)；富国岛：萨林达(10/6-7)+JW万豪(10/8)。" },
      { id: "t-7", type: "insurance", title: "境外旅行保险（10 天）", date: "2026-09-29",
        confirmNo: "待购买", platform: "众安 / 平安 / 支付宝", amount: 80, currency: "CNY",
        deadline: "出发前购买即可", cancelRule: "生效前可退", voucherLink: "", booked: false,
        owner: "b", status: "todo", recommendation: "含医疗 + 意外 + 行李 + 航班延误，保额 ≥30 万。" },
      { id: "t-8", type: "transfer", title: "接送机：富国岛机场 ↔ 酒店", date: "2026-10-06",
        confirmNo: "邮件预约酒店接驳", platform: "酒店", amount: 0, currency: "CNY",
        deadline: "入住前邮件预约", cancelRule: "免费", voucherLink: "", booked: false,
        owner: "b", status: "todo", recommendation: "多数度假酒店免费接驳；备选 Grab。" },
      { id: "t-10", type: "ticket", title: "越南签证 e-Visa（2 人）", date: "2026-09-15",
        confirmNo: "待申请", platform: "越南移民局官网 evisa.xuatnhapcanh.gov.vn", amount: 50, currency: "USD",
        deadline: "出发前至少 2 周申请", cancelRule: "不可退", voucherLink: "", booked: false,
        owner: "b", status: "todo",
        recommendation: "⚠ 重要：富国岛免签 ≠ 可去胡志明。本行程要去胡志明+大叻（越南内陆），必须办覆盖全境的 e-Visa，不要依赖富国岛免签。",
        risk: "费用/政策可能调整，以官网为准；中国大陆直飞出发通常不能用落地签。" }
    ];

    /* ---------- 行李清单 ---------- */
    // section: carry-on / checked / pre-trip / return-check
    s.checklist = [
      // 随身必带
      { id: "c-1", section: "carry-on", name: "护照（有效期 ≥6 个月）", qty: 2, unit: "本", owner: "b", bought: true, packed: false, bag: "随身包", note: "复印一份分开存放；拍照存云盘" },
      { id: "c-2", section: "carry-on", name: "越南签证 / 落地签批文", qty: 2, unit: "份", owner: "b", bought: false, packed: false, bag: "随身包", note: "打印 2 份；电子版存手机" },
      { id: "c-3", section: "carry-on", name: "机票/酒店预订单", qty: 1, unit: "套", owner: "b", bought: false, packed: false, bag: "随身包", note: "打印 + 电子版" },
      { id: "c-4", section: "carry-on", name: "充电宝（≤100Wh）", qty: 1, unit: "个", owner: "b", bought: true, packed: false, bag: "随身包", note: "必须随身，不能托运" },
      { id: "c-5", section: "carry-on", name: "现金 人民币 + 美元", qty: 3000, unit: "元", owner: "b", bought: false, packed: false, bag: "贴身腰包", note: "美元换越南盾汇率好" },
      { id: "c-6", section: "carry-on", name: "银行卡（Visa/Master + 银联）", qty: 2, unit: "张", owner: "b", bought: true, packed: false, bag: "钱包", note: "分开放" },
      // 托运
      { id: "c-7", section: "checked", name: "夏装（短袖/短裤/裙子）", qty: 5, unit: "套", owner: "a", bought: true, packed: false, bag: "大箱", note: "富国/胡志明用" },
      { id: "c-8", section: "checked", name: "薄外套/卫衣（大叻早晚）", qty: 2, unit: "件", owner: "a", bought: false, packed: false, bag: "大箱", note: "大叻 14~22℃" },
      { id: "c-9", section: "checked", name: "长裤（大叻/飞机）", qty: 2, unit: "条", owner: "a", bought: true, packed: false, bag: "大箱" },
      { id: "c-10", section: "checked", name: "泳衣 + 浮潜面镜", qty: 2, unit: "套", owner: "a", bought: false, packed: false, bag: "大箱", note: "面镜自带更卫生" },
      { id: "c-11", section: "checked", name: "舒适步行鞋 + 人字拖", qty: 2, unit: "双", owner: "a", bought: true, packed: false, bag: "大箱" },
      { id: "c-12", section: "checked", name: "防晒霜 SPF50 + 晒后修复", qty: 1, unit: "套", owner: "a", bought: false, packed: false, bag: "大箱", note: "海岛必备" },
      { id: "c-13", section: "checked", name: "防蚊液 + 蚊虫叮咬药", qty: 1, unit: "套", owner: "a", bought: false, packed: false, bag: "大箱" },
      { id: "c-14", section: "checked", name: "雨衣/折叠伞", qty: 1, unit: "把", owner: "a", bought: true, packed: false, bag: "大箱", note: "10 月雨季" },
      { id: "c-15", section: "checked", name: "常用药（肠胃/感冒/创可贴/晕车）", qty: 1, unit: "包", owner: "b", bought: false, packed: false, bag: "大箱" },
      { id: "c-16", section: "checked", name: "电源转换插头（越式双圆孔）", qty: 1, unit: "个", owner: "b", bought: false, packed: false, bag: "大箱", note: "越南 220V，A/C 型插座" },
      { id: "c-17", section: "checked", name: "电话卡 / Wi-Fi 蛋（出发前买）", qty: 2, unit: "张", owner: "b", bought: false, packed: false, bag: "随身包", note: "Viettel / Vinaphone 信号较好" },
      { id: "c-18", section: "checked", name: "相机 + 备用电池 + 存储卡", qty: 1, unit: "套", owner: "a", bought: true, packed: false, bag: "随身包" },
      { id: "c-19", section: "checked", name: "充电器 + 多口 USB 充电器", qty: 1, unit: "套", owner: "b", bought: true, packed: false, bag: "随身包" },
      // 出发前待办
      { id: "c-20", section: "pre-trip", name: "办越南签证 / 落地签批文", qty: 1, unit: "项", owner: "b", bought: false, packed: false, bag: "", note: "出发前至少 2 周办" },
      { id: "c-21", section: "pre-trip", name: "买境外旅行保险", qty: 1, unit: "项", owner: "b", bought: false, packed: false, bag: "" },
      { id: "c-22", section: "pre-trip", name: "换越南盾 / 美元现金", qty: 1, unit: "项", owner: "b", bought: false, packed: false, bag: "", note: "美元到当地换 VND 汇率好" },
      { id: "c-23", section: "pre-trip", name: "下载离线地图 + 翻译 App", qty: 1, unit: "项", owner: "a", bought: false, packed: false, bag: "" },
      { id: "c-24", section: "pre-trip", name: "告知银行出国（防冻结）", qty: 1, unit: "项", owner: "b", bought: false, packed: false, bag: "" },
      // 回程前检查
      { id: "c-25", section: "return-check", name: "护照/签证/机票是否齐全", qty: 1, unit: "项", owner: "b", bought: false, packed: false, bag: "" },
      { id: "c-26", section: "return-check", name: "贵重物品/电子产品收纳", qty: 1, unit: "项", owner: "a", bought: false, packed: false, bag: "" },
      { id: "c-27", section: "return-check", name: "液体超 100ml 托运", qty: 1, unit: "项", owner: "a", bought: false, packed: false, bag: "" }
    ];

    /* ---------- 出发前核对（更结构化） ---------- */
    s.preDeparture = [
      { id: "p-1", group: "证件", item: "护照有效期 ≥6 个月（至 2027-04 后）", status: false, owner: "b", note: "出发前 3 个月检查" },
      { id: "p-2", group: "证件", item: "越南签证（电子签 e-visa 90 天 / 落地签）", status: false, owner: "b", note: "e-visa 官网申请；打印 2 份" },
      { id: "p-3", group: "入境", item: "往返机票预订单（入境可能查验）", status: false, owner: "b" },
      { id: "p-4", group: "入境", item: "首晚酒店预订单", status: false, owner: "b" },
      { id: "p-5", group: "通信", item: "电话卡 / Wi-Fi 蛋", status: false, owner: "b", note: "Viettel 信号较好" },
      { id: "p-6", group: "支付", item: "现金（美元/人民币）+ 银联/Visa 卡", status: false, owner: "b", note: "通知银行出国" },
      { id: "p-7", group: "保险", item: "境外旅行险（含医疗/延误/行李）", status: false, owner: "b" },
      { id: "p-8", group: "紧急", item: "紧急联系人 + 中国驻越使领馆电话", status: false, owner: "a" },
      { id: "p-9", group: "健康", item: "常用药 + 防蚊防晒", status: false, owner: "a" }
    ];

    /* ---------- 投票示例 ---------- */
    s.votes = {
      "a-3": { a: "meh", b: "want", reason: "缆车想坐，乐园可玩可不玩" },
      "a-12": { a: "want", b: "meh", reason: "看天气再定" },
      "h-pq2": { a: "meh", b: "want", reason: "北岛离夜市远但近乐园" }
    };

    /* ---------- 评论示例 ---------- */
    s.comments = {
      "act-1": [
        { id: "cm-1", user: "a", userName: "小爱", text: "记得提前值机选座，靠窗看海！", time: "2026-08-05T10:00:00Z" }
      ]
    };

    /* ---------- 变更日志示例 ---------- */
    s.changelog = [
      { id: "log-1", time: "2026-08-12T10:00:00Z", user: "b", userName: "小行", action: "建立", entity: "全部", summary: "更新路线+全部酒店已订：富国岛改3晚，10/9三段连飞返程" },
      { id: "log-2", time: "2026-08-11T12:05:00Z", user: "a", userName: "小爱", action: "编辑", entity: "旅行愿望", summary: "添加 5 条旅行愿望" }
    ];

    return s;
  };

})(window);
