/* =====================================================================
 * firebase-config.js — Firebase 配置
 *
 * 【使用说明】
 * 1. 去 https://console.firebase.google.com 创建一个项目（免费）
 * 2. 项目设置 → 「添加应用」选 Web（</> 图标）→ 拿到下面的配置
 * 3. 把下面的占位值替换成你自己的
 * 4. 在 Firestore Database 里「创建数据库」（测试模式即可）
 * 5. 重新打开网页，两人就能实时同步了
 *
 * 配置完会变成这样（举例，你的值不同）：
 *   apiKey: "AIzaSyC-xxxxxxx",
 *   ...
 *
 * 这些密钥是「公开安全」的——Firebase 靠安全规则保护数据，
 * 不靠隐藏密钥。你只需在 Firestore 安全规则里限制只读可写即可。
 * ===================================================================== */

window.FIREBASE_CONFIG = {
  apiKey:            "AIzaSyCu9uImMm4YpRPEfztoBYXB9PV6ffGiqBM",
  authDomain:        "vietnam-trip-9ef66.firebaseapp.com",
  projectId:         "vietnam-trip-9ef66",
  storageBucket:     "vietnam-trip-9ef66.firebasestorage.app",
  messagingSenderId: "34671936531",
  appId:             "1:34671936531:web:6ccbb7efbb0d679c4d6be6"
};

/* 房间号 —— 两位旅行者用同一个房间号即共享一份数据
 * 默认用 trip 名。你想换的话改这里就行（两人要填一样的）。 */
window.TRIP_ROOM_ID = "vietnam-ai-ai-xing-2026";
