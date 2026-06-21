const STORAGE_KEY = "evening-review-journal-v1";
const CLOUD_SNAPSHOT_TABLE = "journal_state_snapshots";

const moodOptions = [
  {
    id: "steady",
    label: "平静",
    vibe: "整个人是慢慢落下来的",
  },
  {
    id: "tired",
    label: "疲惫",
    vibe: "今天更多是撑着把它过完",
  },
  {
    id: "full",
    label: "充实",
    vibe: "虽然事情不少，但心里并不空",
  },
  {
    id: "messy",
    label: "混乱",
    vibe: "很多事挤在一起，脑子有点散",
  },
  {
    id: "happy",
    label: "开心",
    vibe: "今天是有亮光的一天",
  },
  {
    id: "heavy",
    label: "沉",
    vibe: "心里压着点东西，还没有完全放下",
  },
];

const toneConfigs = {
  gentle: {
    label: "温柔陪伴",
    opener:
      "如果把今晚当成一次慢慢坐下来的整理，那这篇日记更像是在替你把那些还没说出口的话接住。",
    strengthLead: "今天其实有几件事做得挺好的，",
    challengeLead: "真正让人费劲的地方在于，",
    closeLead: "所以到了明天，最值得轻轻守住的是，",
  },
  clear: {
    label: "清醒拆解",
    opener:
      "把今天抽丝剥茧地看一遍，会发现它其实已经给出了很明确的情绪和节奏信号。",
    strengthLead: "先看有效的部分，",
    challengeLead: "再看今天的阻力，",
    closeLead: "如果只保留一个明天动作，应该是，",
  },
  honest: {
    label: "真实碎碎念",
    opener:
      "今天其实挺像那种不一定顺，但也不是完全白过的一天，细看还是能捡出很多真实的东西。",
    strengthLead: "说实话，最值得认的是，",
    challengeLead: "但该承认的别扭也有，",
    closeLead: "所以明天别想太多，先把这一件事稳住：",
  },
};

const energyPhrases = {
  1: "几乎快没电了，只想赶紧结束这一天。",
  2: "电量偏低，很多事是靠意志力在续着。",
  3: "中间偏稳，虽然累，但还不算完全散掉。",
  4: "状态还行，说明今天至少还有一点主动感。",
  5: "居然还在线，说明今天并没有把你全部掏空。",
};

const syncConfig = window.APP_SYNC_CONFIG || {};

const dayPicker = document.getElementById("dayPicker");
const prevDayBtn = document.getElementById("prevDayBtn");
const nextDayBtn = document.getElementById("nextDayBtn");
const todayBtn = document.getElementById("todayBtn");
const historyMeta = document.getElementById("historyMeta");
const toneSelect = document.getElementById("toneSelect");
const generateBtn = document.getElementById("generateBtn");
const copyAllBtn = document.getElementById("copyAllBtn");
const installAppBtn = document.getElementById("installAppBtn");
const installMeta = document.getElementById("installMeta");
const syncStatus = document.getElementById("syncStatus");
const syncEmailField = document.getElementById("syncEmailField");
const syncEmailInput = document.getElementById("syncEmailInput");
const sendMagicLinkBtn = document.getElementById("sendMagicLinkBtn");
const pushCloudBtn = document.getElementById("pushCloudBtn");
const pullCloudBtn = document.getElementById("pullCloudBtn");
const signOutSyncBtn = document.getElementById("signOutSyncBtn");
const moodButtons = document.getElementById("moodButtons");
const energyRange = document.getElementById("energyRange");
const energyMeta = document.getElementById("energyMeta");
const journalText = document.getElementById("journalText");
const reviewList = document.getElementById("reviewList");
const tomorrowAnchor = document.getElementById("tomorrowAnchor");
const recentList = document.getElementById("recentList");
const entryStatus = document.getElementById("entryStatus");
const historySearchInput = document.getElementById("historySearchInput");
const searchMeta = document.getElementById("searchMeta");

const fieldIds = {
  happened: "happenedInput",
  keywords: "keywordsInput",
  brightSpot: "brightSpotInput",
  proudOf: "proudOfInput",
  hardPart: "hardPartInput",
  gratitude: "gratitudeInput",
  tomorrowFocus: "tomorrowFocusInput",
};

const fieldElements = Object.fromEntries(
  Object.entries(fieldIds).map(([key, id]) => [key, document.getElementById(id)])
);

function formatISODateLocal(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function todayISO() {
  return formatISODateLocal(new Date());
}

function formatSyncTimestamp(dateString) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isStandaloneMode() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

function isIOSDevice() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

function shiftDate(dateString, deltaDays) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + deltaDays);
  return formatISODateLocal(date);
}

function formatDateLabel(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).format(date);
}

function defaultEntry() {
  return {
    mood: "steady",
    energy: 3,
    happened: "",
    keywords: "",
    brightSpot: "",
    proudOf: "",
    hardPart: "",
    gratitude: "",
    tomorrowFocus: "",
    generatedJournal: "",
    generatedReview: [],
    generatedAnchor: "",
    updatedAt: "",
  };
}

function normalizeEntry(rawEntry) {
  const entry = {
    ...defaultEntry(),
    ...(rawEntry || {}),
  };
  entry.mood = moodOptions.some((option) => option.id === entry.mood)
    ? entry.mood
    : "steady";
  entry.energy = clamp(Number(entry.energy) || 3, 1, 5);
  entry.generatedReview = Array.isArray(entry.generatedReview)
    ? entry.generatedReview.filter(Boolean).slice(0, 4)
    : [];
  return entry;
}

function defaultState(dateString = todayISO()) {
  return {
    currentDate: dateString,
    tone: "gentle",
    lastEditedAt: "",
    entries: {
      [dateString]: defaultEntry(),
    },
  };
}

function normalizeState(rawState) {
  const fallbackDate = todayISO();
  const fallback = defaultState(fallbackDate);
  const entries = {};

  Object.entries(rawState?.entries || {}).forEach(([date, entry]) => {
    entries[date] = normalizeEntry(entry);
  });

  if (Object.keys(entries).length === 0) {
    entries[fallbackDate] = defaultEntry();
  }

  const currentDate =
    typeof rawState?.currentDate === "string" && rawState.currentDate
      ? rawState.currentDate
      : fallback.currentDate;

  if (!entries[currentDate]) {
    entries[currentDate] = defaultEntry();
  }

  return {
    currentDate,
    tone: toneConfigs[rawState?.tone] ? rawState.tone : fallback.tone,
    lastEditedAt:
      typeof rawState?.lastEditedAt === "string" ? rawState.lastEditedAt : "",
    entries,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return normalizeState(null);
    return normalizeState(JSON.parse(raw));
  } catch {
    return normalizeState(null);
  }
}

const state = loadState();
let deferredInstallPrompt = null;

const syncRuntime = {
  configured: Boolean(syncConfig.supabaseUrl && syncConfig.supabaseAnonKey),
  client: null,
  initialized: false,
  user: null,
  autoSyncTimer: 0,
  lastCloudUpdatedAt: "",
  restoring: false,
  syncing: false,
};

function serializeState() {
  return {
    currentDate: state.currentDate,
    tone: state.tone,
    lastEditedAt: state.lastEditedAt || "",
    entries: state.entries,
  };
}

function persistLocalState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeState()));
}

function saveState(options = {}) {
  const { touch = true, sync = true } = options;

  if (touch) {
    state.lastEditedAt = new Date().toISOString();
  }

  persistLocalState();

  if (sync) {
    scheduleCloudPush();
  }
}

function applyState(rawState) {
  const nextState = normalizeState(rawState);
  state.currentDate = nextState.currentDate;
  state.tone = nextState.tone;
  state.lastEditedAt = nextState.lastEditedAt;
  state.entries = nextState.entries;
}

function ensureEntry(dateString) {
  if (!state.entries[dateString]) {
    state.entries[dateString] = defaultEntry();
  }
  return state.entries[dateString];
}

function getCurrentEntry() {
  return ensureEntry(state.currentDate);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function splitFragments(text) {
  return String(text || "")
    .split(/[\n,，、；;]+/)
    .map((item) => tidySentence(item))
    .filter(Boolean);
}

function tidySentence(text) {
  return String(text || "")
    .trim()
    .replace(/[。.!！?？]+$/u, "");
}

function joinNatural(items, conjunction = "、") {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]}和${items[1]}`;
  return `${items.slice(0, -1).join(conjunction)}，还有${items[items.length - 1]}`;
}

function hasMeaningfulContent(entry) {
  return Object.keys(fieldIds).some((field) => String(entry[field] || "").trim());
}

function countSavedNights() {
  return Object.values(state.entries).filter((entry) => {
    return hasMeaningfulContent(entry) || entry.generatedJournal;
  }).length;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function normalizeSearchText(text) {
  return String(text || "").trim().toLowerCase();
}

function getMoodOption(moodId) {
  return moodOptions.find((option) => option.id === moodId) || moodOptions[0];
}

function isEffectivelyEmptyState() {
  return countSavedNights() === 0;
}

function setSyncStatus(message, tone = "default") {
  if (!syncStatus) return;
  syncStatus.dataset.tone = tone;
  syncStatus.textContent = message;
}

function getDefaultSyncStatus() {
  if (!syncRuntime.configured) {
    return {
      message:
        "还在本机模式。先在 sync-config.js 里填 Supabase 配置，再用邮箱登录同步。",
      tone: "default",
    };
  }

  if (!window.supabase?.createClient) {
    return {
      message: "同步库还没加载成功，先检查网络或部署环境，然后再试一次。",
      tone: "error",
    };
  }

  if (!syncRuntime.user) {
    return {
      message:
        "云同步已准备好。输入邮箱后会收到一个登录链接，打开手机或电脑上的同一个链接就能接回记录。",
      tone: "default",
    };
  }

  const cloudTime = syncRuntime.lastCloudUpdatedAt
    ? ` · 云端最近更新时间 ${formatSyncTimestamp(syncRuntime.lastCloudUpdatedAt)}`
    : "";

  return {
    message: `已连接 ${syncRuntime.user.email || "当前账号"} · 当前策略：后保存覆盖前保存${cloudTime}。`,
    tone: "success",
  };
}

function renderSyncUi(options = {}) {
  const { refreshStatus = false } = options;
  const readyForEmail = syncRuntime.configured && Boolean(window.supabase?.createClient);
  const signedIn = Boolean(syncRuntime.user);

  if (syncEmailField) {
    syncEmailField.classList.toggle("hidden", !readyForEmail || signedIn);
  }

  if (sendMagicLinkBtn) {
    sendMagicLinkBtn.classList.toggle("hidden", !readyForEmail || signedIn);
  }

  if (pushCloudBtn) {
    pushCloudBtn.classList.toggle("hidden", !signedIn);
  }

  if (pullCloudBtn) {
    pullCloudBtn.classList.toggle("hidden", !signedIn);
  }

  if (signOutSyncBtn) {
    signOutSyncBtn.classList.toggle("hidden", !signedIn);
  }

  if (refreshStatus) {
    const { message, tone } = getDefaultSyncStatus();
    setSyncStatus(message, tone);
  }
}

async function sendMagicLink() {
  if (!syncRuntime.client || !syncEmailInput) {
    renderSyncUi({ refreshStatus: true });
    return;
  }

  const email = syncEmailInput.value.trim();
  if (!email) {
    setSyncStatus("先填一个能收邮件的邮箱地址，再发登录链接。", "error");
    return;
  }

  setSyncStatus("正在发登录链接，请稍等一下。");

  const redirectTo = syncConfig.redirectTo || `${window.location.origin}${window.location.pathname}`;
  const { error } = await syncRuntime.client.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: redirectTo,
    },
  });

  if (error) {
    setSyncStatus(`登录链接发送失败：${error.message}`, "error");
    return;
  }

  setSyncStatus("登录链接已经发出去了。去邮箱里点开它，手机和电脑都可以用同一个邮箱接回记录。", "success");
}

async function fetchCloudSnapshot() {
  if (!syncRuntime.client || !syncRuntime.user) {
    return null;
  }

  const { data, error } = await syncRuntime.client
    .from(CLOUD_SNAPSHOT_TABLE)
    .select("payload, updated_at")
    .eq("user_id", syncRuntime.user.id)
    .limit(1);

  if (error) {
    throw error;
  }

  return data?.[0] || null;
}

async function pushStateToCloud(options = {}) {
  const { automatic = false } = options;

  if (!syncRuntime.client || !syncRuntime.user || syncRuntime.syncing) {
    return;
  }

  syncRuntime.syncing = true;

  if (!automatic) {
    setSyncStatus("正在把这台设备上的记录推到云端。");
  }

  try {
    const { data, error } = await syncRuntime.client
      .from(CLOUD_SNAPSHOT_TABLE)
      .upsert(
        {
          user_id: syncRuntime.user.id,
          payload: serializeState(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      )
      .select("updated_at");

    if (error) {
      throw error;
    }

    syncRuntime.lastCloudUpdatedAt = data?.[0]?.updated_at || new Date().toISOString();

    if (automatic) {
      renderSyncUi({ refreshStatus: true });
    } else {
      setSyncStatus(
        `已推送到云端 · ${formatSyncTimestamp(syncRuntime.lastCloudUpdatedAt)}`,
        "success"
      );
    }
  } catch (error) {
    setSyncStatus(`同步失败了：${error.message || "请稍后再试。"}`, "error");
  } finally {
    syncRuntime.syncing = false;
  }
}

function scheduleCloudPush() {
  if (!syncRuntime.initialized || !syncRuntime.client || !syncRuntime.user || syncRuntime.restoring) {
    return;
  }

  window.clearTimeout(syncRuntime.autoSyncTimer);
  syncRuntime.autoSyncTimer = window.setTimeout(() => {
    void pushStateToCloud({ automatic: true });
  }, 1200);
}

async function restoreFromCloud(options = {}) {
  const { autoOnlyWhenLocalEmpty = false } = options;

  if (!syncRuntime.client || !syncRuntime.user) {
    renderSyncUi({ refreshStatus: true });
    return;
  }

  if (!autoOnlyWhenLocalEmpty) {
    setSyncStatus("正在从云端拉回记录。");
  }

  try {
    const snapshot = await fetchCloudSnapshot();

    if (!snapshot?.payload) {
      if (!autoOnlyWhenLocalEmpty) {
        setSyncStatus("云端还没有记录。先在任一设备上点一次“推送到云端”。", "error");
      } else {
        renderSyncUi({ refreshStatus: true });
      }
      return;
    }

    syncRuntime.lastCloudUpdatedAt = snapshot.updated_at || "";

    if (autoOnlyWhenLocalEmpty && !isEffectivelyEmptyState()) {
      renderSyncUi({ refreshStatus: true });
      return;
    }

    syncRuntime.restoring = true;
    applyState(snapshot.payload);
    saveState({ touch: false, sync: false });
    renderAll();

    const restoredNights = countSavedNights();
    setSyncStatus(
      autoOnlyWhenLocalEmpty
        ? `已自动接回云端记录 · 共 ${restoredNights} 晚。`
        : `已从云端恢复 ${restoredNights} 晚记录。`,
      "success"
    );
  } catch (error) {
    setSyncStatus(`恢复失败了：${error.message || "请稍后再试。"}`, "error");
  } finally {
    syncRuntime.restoring = false;
  }
}

async function signOutCloud() {
  if (!syncRuntime.client) return;

  const { error } = await syncRuntime.client.auth.signOut();
  if (error) {
    setSyncStatus(`退出同步失败了：${error.message}`, "error");
    return;
  }

  syncRuntime.lastCloudUpdatedAt = "";
  syncRuntime.user = null;
  renderSyncUi({ refreshStatus: true });
  setSyncStatus("已退出云同步，这台设备上的本地记录还在。");
}

async function initializeCloudSync() {
  renderSyncUi({ refreshStatus: true });

  if (!syncRuntime.configured) {
    return;
  }

  if (!window.supabase?.createClient) {
    renderSyncUi({ refreshStatus: true });
    return;
  }

  syncRuntime.client = window.supabase.createClient(
    syncConfig.supabaseUrl,
    syncConfig.supabaseAnonKey,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    }
  );
  syncRuntime.initialized = true;

  syncRuntime.client.auth.onAuthStateChange((_event, session) => {
    window.setTimeout(() => {
      syncRuntime.user = session?.user || null;
      renderSyncUi({ refreshStatus: true });
      if (syncRuntime.user) {
        void restoreFromCloud({ autoOnlyWhenLocalEmpty: true });
      }
    }, 0);
  });

  try {
    const { data, error } = await syncRuntime.client.auth.getSession();
    if (error) {
      throw error;
    }

    syncRuntime.user = data.session?.user || null;
    renderSyncUi({ refreshStatus: true });

    if (syncRuntime.user) {
      await restoreFromCloud({ autoOnlyWhenLocalEmpty: true });
    }
  } catch (error) {
    setSyncStatus(`云同步初始化失败了：${error.message || "请检查配置。"}`, "error");
  }
}

function buildNarrative(entry) {
  const mood = getMoodOption(entry.mood);
  const keywords = splitFragments(entry.keywords);
  const happened = splitFragments(entry.happened);
  const brightSpot = tidySentence(entry.brightSpot);
  const proudOf = tidySentence(entry.proudOf);
  const hardPart = tidySentence(entry.hardPart);
  const gratitude = tidySentence(entry.gratitude);
  const tomorrowFocus = tidySentence(entry.tomorrowFocus);
  const tone = toneConfigs[state.tone];

  const eventPool = [...keywords, ...happened].slice(0, 5);
  const eventSentence =
    eventPool.length > 0
      ? `脑子里最先浮出来的，是${joinNatural(eventPool)}。`
      : "今天没有特别完整的一条叙事，更多像是一些零碎感受在脑子里飘着。";

  const secondSentence = brightSpot
    ? `最想记住的那一幕，是${brightSpot}。`
    : proudOf
      ? `如果一定要挑一个想留下的部分，那大概是${proudOf}。`
      : "有些细节可能说不清，但它们确实一起构成了今天。";

  const proudSentence = proudOf
    ? `${tone.strengthLead}${proudOf}。`
    : `${tone.strengthLead}你至少还是把今天往前推了一点，这件事本身就值得记。`;

  const hardSentence = hardPart
    ? `${tone.challengeLead}${hardPart}。`
    : `${tone.challengeLead}今天的难可能不是某一件具体的事，而是整个人一直没有真正松下来。`;

  const gratitudeSentence = gratitude
    ? `可就算这样，还是有一点东西值得感谢：${gratitude}。`
    : "哪怕今天没有什么特别闪亮的事，能把它写下来，本身也是一种把自己接回来的方式。";

  const closeSentence = tomorrowFocus
    ? `${tone.closeLead}${tomorrowFocus}。`
    : `${tone.closeLead}别贪多，明天先守住一件最重要的小事。`;

  const intro = `${tone.opener} 今天整体的底色偏向“${mood.label}”，${mood.vibe}。${energyPhrases[entry.energy]}`;

  const journal = [
    intro,
    "",
    `${eventSentence}${secondSentence}`,
    "",
    `${proudSentence}${hardSentence}`,
    "",
    `${gratitudeSentence}${closeSentence}`,
  ].join("\n");

  const review = [
    {
      title: "今天的亮点",
      body: brightSpot || proudOf || "今天没有特别夸张的高光，但你至少还在试着把日子往前过。",
    },
    {
      title: "今天的卡点",
      body: hardPart || "更大的消耗感像是来自整体节奏，而不是某一个明确事件。",
    },
    {
      title: "情绪底色",
      body: `今晚更接近“${mood.label}”。${mood.vibe}，精力也处在 ${entry.energy}/5 的位置。`,
    },
    {
      title: "给明天的话",
      body: tomorrowFocus || "明天别急着解决全部问题，先把最关键的一件事稳住。",
    },
  ];

  const anchor = tomorrowFocus || "明天先做最重要的一件事，不求很多，只求先落地。";

  return {
    journal,
    review,
    anchor,
  };
}

function generateCurrentEntry() {
  const entry = getCurrentEntry();
  const generated = buildNarrative(entry);
  entry.generatedJournal = generated.journal;
  entry.generatedReview = generated.review;
  entry.generatedAnchor = generated.anchor;
  entry.updatedAt = new Date().toISOString();
  saveState();
  renderAll();
}

function renderMoodButtons() {
  moodButtons.innerHTML = "";
  const entry = getCurrentEntry();
  moodOptions.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `mood-btn ${entry.mood === option.id ? "active" : ""}`.trim();
    button.textContent = option.label;
    button.addEventListener("click", () => {
      entry.mood = option.id;
      saveState();
      renderMoodButtons();
      renderEnergyMeta();
      renderHistory();
    });
    moodButtons.appendChild(button);
  });
}

function renderEnergyMeta() {
  const entry = getCurrentEntry();
  energyRange.value = String(entry.energy);
  energyMeta.textContent = `当前感觉：${energyPhrases[entry.energy]}`;
}

function renderForm() {
  const entry = getCurrentEntry();
  dayPicker.value = state.currentDate;
  toneSelect.value = state.tone;
  historyMeta.textContent = `已记录 ${countSavedNights()} 晚 · 当前查看 ${formatDateLabel(
    state.currentDate
  )}`;
  Object.keys(fieldElements).forEach((field) => {
    fieldElements[field].value = entry[field];
  });
  renderMoodButtons();
  renderEnergyMeta();
}

function renderOutputs() {
  const entry = getCurrentEntry();
  if (!entry.generatedJournal) {
    journalText.textContent =
      "今晚还没有生成日记。\n\n先随手填几项，比如“今天发生了什么”“最想记住的一个瞬间”或“今天卡住了什么”，再点上面的“生成今晚日记”。";
    reviewList.innerHTML =
      '<div class="empty-state">这里会出现今天的亮点、卡点、情绪底色和给明天的话。</div>';
    tomorrowAnchor.textContent = "等你先写下一点今天的痕迹，明天的锚点自然会浮出来。";
    entryStatus.textContent = "";
    return;
  }

  journalText.textContent = entry.generatedJournal;
  reviewList.innerHTML = "";
  entry.generatedReview.forEach((item) => {
    const block = document.createElement("article");
    block.className = "review-item";
    block.innerHTML = `
      <p class="review-title">${escapeHtml(item.title)}</p>
      <p class="review-body">${escapeHtml(item.body)}</p>
    `;
    reviewList.appendChild(block);
  });
  tomorrowAnchor.textContent = entry.generatedAnchor;
  entryStatus.textContent = entry.updatedAt
    ? `上次生成：${new Date(entry.updatedAt).toLocaleTimeString("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
      })}`
    : "";
}

function buildPreview(entry) {
  if (entry.generatedJournal) {
    return entry.generatedJournal.split("\n").find((line) => line.trim()) || "已生成记录";
  }
  const fragments = splitFragments(entry.happened).concat(splitFragments(entry.keywords));
  if (fragments.length > 0) {
    return fragments.slice(0, 3).join(" / ");
  }
  return "这晚还没有写下内容";
}

function buildSearchBlob(date, entry) {
  return normalizeSearchText(
    [
      date,
      formatDateLabel(date),
      getMoodOption(entry.mood).label,
      entry.happened,
      entry.keywords,
      entry.brightSpot,
      entry.proudOf,
      entry.hardPart,
      entry.gratitude,
      entry.tomorrowFocus,
      entry.generatedJournal,
      entry.generatedAnchor,
      ...(entry.generatedReview || []).flatMap((item) => [item.title, item.body]),
    ].join("\n")
  );
}

function renderHistory() {
  const allDates = Object.keys(state.entries)
    .filter((date) => {
      const entry = state.entries[date];
      return hasMeaningfulContent(entry) || entry.generatedJournal;
    })
    .sort((left, right) => right.localeCompare(left));

  const query = normalizeSearchText(historySearchInput?.value);
  const dates = allDates
    .filter((date) => {
      if (!query) return true;
      const entry = ensureEntry(date);
      return buildSearchBlob(date, entry).includes(query);
    })
    .slice(0, 10);

  recentList.innerHTML = "";
  if (searchMeta) {
    searchMeta.textContent = query
      ? dates.length > 0
        ? `关键词“${query}”匹配到 ${dates.length} 晚。`
        : `没有找到和“${query}”相关的记录。`
      : allDates.length > 0
        ? `共 ${allDates.length} 晚有内容，下面显示最近 ${Math.min(allDates.length, 10)} 晚。`
        : "第一次生成之后，这里会开始积累你的记录。";
  }

  if (dates.length === 0) {
    recentList.innerHTML =
      `<div class="empty-state">${
        query
          ? "换一个词试试，或者搜你当时写下的关键词、情绪、任务名。"
          : "还没有留档的夜晚。第一次生成之后，这里会开始积累你的记录。"
      }</div>`;
    return;
  }

  dates.forEach((date) => {
    const entry = ensureEntry(date);
    const button = document.createElement("button");
    button.type = "button";
    button.className = `recent-item ${date === state.currentDate ? "active" : ""}`.trim();
    button.innerHTML = `
      <div class="recent-top">
        <p class="recent-date">${escapeHtml(formatDateLabel(date))}</p>
        <span class="mood-chip">${escapeHtml(getMoodOption(entry.mood).label)}</span>
      </div>
      <p class="recent-preview">${escapeHtml(buildPreview(entry))}</p>
    `;
    button.addEventListener("click", () => {
      goToDate(date);
    });
    recentList.appendChild(button);
  });
}

function goToDate(dateString) {
  state.currentDate = dateString;
  ensureEntry(dateString);
  saveState();
  renderAll();
}

async function copyAll() {
  const entry = getCurrentEntry();
  if (!entry.generatedJournal) {
    return;
  }

  const payload = [
    entry.generatedJournal,
    "",
    "复盘摘录：",
    ...entry.generatedReview.map((item) => `- ${item.title}：${item.body}`),
    "",
    `明日锚点：${entry.generatedAnchor}`,
  ].join("\n");

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(payload);
    } else {
      fallbackCopy(payload);
    }
    entryStatus.textContent = "已复制整篇内容。";
  } catch {
    try {
      fallbackCopy(payload);
      entryStatus.textContent = "已复制整篇内容。";
    } catch {
      entryStatus.textContent = "复制失败了，可以直接手动选中内容。";
    }
  }
}

function fallbackCopy(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "absolute";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

function bindFields() {
  Object.entries(fieldElements).forEach(([field, element]) => {
    element.addEventListener("input", (event) => {
      const entry = getCurrentEntry();
      entry[field] = event.target.value;
      saveState();
      renderHistory();
    });
  });

  energyRange.addEventListener("input", (event) => {
    const entry = getCurrentEntry();
    entry.energy = clamp(Number(event.target.value) || 3, 1, 5);
    saveState();
    renderEnergyMeta();
    renderHistory();
  });

  if (historySearchInput) {
    historySearchInput.addEventListener("input", () => {
      renderHistory();
    });
  }
}

function renderAll() {
  renderForm();
  renderOutputs();
  renderHistory();
  renderInstallMeta();
  renderSyncUi();
}

function renderInstallMeta() {
  if (!installMeta || !installAppBtn) return;

  if (isStandaloneMode()) {
    installAppBtn.classList.add("hidden");
    installMeta.textContent = "已经在主屏幕里了，之后可以像普通 app 一样直接打开。";
    return;
  }

  if (deferredInstallPrompt) {
    installAppBtn.classList.remove("hidden");
    installMeta.textContent = "现在就可以把它装到主屏幕，之后打开会更像一个独立 app。";
    return;
  }

  installAppBtn.classList.add("hidden");
  installMeta.textContent = isIOSDevice()
    ? "iPhone 上请用 Safari 打开，然后点“分享”->“添加到主屏幕”。"
    : "部署到 HTTPS 后，可以从浏览器菜单把它安装到主屏幕。";
}

async function promptInstall() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  try {
    await deferredInstallPrompt.userChoice;
  } finally {
    deferredInstallPrompt = null;
    renderInstallMeta();
  }
}

function registerPWA() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    renderInstallMeta();
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    renderInstallMeta();
  });

  if (!("serviceWorker" in navigator)) return;

  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./sw.js");
    } catch {
      // Silent failure keeps the journal usable even where service workers are blocked.
    }
  });
}

bindFields();
registerPWA();
renderAll();
void initializeCloudSync();

generateBtn.addEventListener("click", generateCurrentEntry);
copyAllBtn.addEventListener("click", copyAll);
installAppBtn?.addEventListener("click", promptInstall);
sendMagicLinkBtn?.addEventListener("click", () => {
  void sendMagicLink();
});
pushCloudBtn?.addEventListener("click", () => {
  void pushStateToCloud();
});
pullCloudBtn?.addEventListener("click", () => {
  void restoreFromCloud();
});
signOutSyncBtn?.addEventListener("click", () => {
  void signOutCloud();
});
toneSelect.addEventListener("change", (event) => {
  state.tone = event.target.value;
  saveState();
  const entry = getCurrentEntry();
  if (hasMeaningfulContent(entry)) {
    generateCurrentEntry();
  }
});
prevDayBtn.addEventListener("click", () => goToDate(shiftDate(state.currentDate, -1)));
nextDayBtn.addEventListener("click", () => goToDate(shiftDate(state.currentDate, 1)));
todayBtn.addEventListener("click", () => goToDate(todayISO()));
dayPicker.addEventListener("change", (event) => {
  if (event.target.value) {
    goToDate(event.target.value);
  }
});
