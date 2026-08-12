/* =====================================================================
 * sync.js — Firebase 实时同步层
 *
 * 职责：把整个 trip 状态实时同步到 Firestore。
 *   - 任意一方修改 → 自动写到云端 → 另一方屏幕自动更新
 *   - 离线时照常本地编辑，上线后自动合并
 *
 * 依赖：页面里先加载 firebase-config.js（含 FIREBASE_CONFIG）
 * ===================================================================== */

window.TripSync = (function () {
  "use strict";

  var db = null;
  var docRef = null;
  var unsub = null;          // 取消监听的函数
  var connected = false;
  var writing = false;       // 正在把本地写云端（避免回环）
  var _suppressRemote = false; // 临时抑制远端回拉（重置等场景）
  var onRemoteUpdate = null; // 收到远端更新时的回调
  var appId = "vietnam-trip";
  var roomId = (window.TRIP_ROOM_ID || "default");

  // 检测 Firebase 配置是否已填写
  function isConfigured() {
    var c = window.FIREBASE_CONFIG;
    return c && c.apiKey && c.apiKey.indexOf("在这里填") === -1 && c.projectId;
  }

  function connect(onUpdate) {
    if (!isConfigured()) {
      console.info("[sync] Firebase 未配置（firebase-config.js 里还是占位值），将以纯本地模式运行。");
      return Promise.resolve(false);
    }
    onRemoteUpdate = onUpdate;
    // 用全局 CDN 的 Firebase SDK（在 index.html 里加载）
    return import("https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js")
      .then(function (appMod) {
        return import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js").then(function (fsMod) {
          var fb = appMod;
          // 防重复初始化
          try { fb.getApp(appId); }
          catch (e) { fb.initializeApp(window.FIREBASE_CONFIG, appId); }
          var app = fb.getApp(appId);
          db = fsMod.getFirestore(app);
          docRef = fsMod.doc(db, "trips", roomId);
          // 监听远端变化
          unsub = fsMod.onSnapshot(docRef,
            function (snap) {
              if (writing) return;          // 忽略自己刚写的回声
              if (_suppressRemote) return;  // 重置等场景临时抑制远端回拉
              if (snap.exists()) {
                var data = snap.data();
                if (data && data.payload && onRemoteUpdate) {
                  onRemoteUpdate(data.payload);
                }
              }
            },
            function (err) { console.warn("[sync] 监听失败", err); }
          );
          connected = true;
          console.info("[sync] 已连接 Firebase，房间：" + roomId);
          return true;
        });
      })
      .catch(function (err) {
        console.warn("[sync] 连接失败，将以本地模式运行：", err.message);
        return false;
      });
  }

  // 把本地状态推到云端（debounce）
  var pushTimer = null;
  function push(state, immediate) {
    if (!connected || !db) return;
    if (pushTimer) clearTimeout(pushTimer);
    var doPush = function () {
      writing = true;
      _suppressRemote = true;
      import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js").then(function (fsMod) {
        fsMod.setDoc(docRef, {
          payload: JSON.parse(JSON.stringify(state)),
          updatedAt: Date.now(),
          room: roomId
        }).then(function () {
          writing = false;
          setTimeout(function () { _suppressRemote = false; }, 2000);
        }).catch(function (e) { writing = false; _suppressRemote = false; console.warn("[sync] 写入失败", e); });
      });
    };
    if (immediate) { doPush(); }
    else { pushTimer = setTimeout(doPush, 1500); }
  }

  // 首次：若云端已有数据，用云端的；否则上传本地的
  function bootstrap(localState, onMerge) {
    if (!connected || !db) return Promise.resolve("local");
    return import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js").then(function (fsMod) {
      return fsMod.getDoc(docRef).then(function (snap) {
        if (snap.exists() && snap.data() && snap.data().payload) {
          // 云端有 → 用云端覆盖本地
          onMerge(snap.data().payload);
          return "remote";
        } else {
          // 云端没有 → 把本地推上去
          push(localState);
          return "pushed";
        }
      });
    });
  }

  function disconnect() {
    if (unsub) { unsub(); unsub = null; }
    connected = false;
  }

  function status() { return connected; }

  return {
    isConfigured: isConfigured,
    connect: connect,
    push: push,
    bootstrap: bootstrap,
    disconnect: disconnect,
    status: status
  };
})();
