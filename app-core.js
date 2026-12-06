/**
 * Gravity Games — المنطق الأساسي للتطبيق
 * arabic.gravitygamez.fun
 * حالة localStorage بدون تسجيل، مستويات XP، الإنجازات، التحدي اليومي، السلسلة اليومية والمؤثرات الصوتية
 */

const STORAGE_KEYS = {
  FAVORITES: "gravity_favorites_v1",
  RECENTLY_PLAYED: "gravity_recent_v1",
  THEATER_MODE: "gravity_theater_pref_v1",
  ENGAGEMENT: "gravity_engagement_v1",
  BGM_ENABLED: "gravity_bgm_enabled_v1",
  BGM_TIME: "gravity_bgm_time_v1"
};

const LEVEL_RANKS = [
  { level: 1, minXp: 0, title: "مبتدئ" },
  { level: 2, minXp: 100, title: "متحدٍ" },
  { level: 3, minXp: 250, title: "نجم الأركيد" },
  { level: 4, minXp: 450, title: "عدّاء الكومبو" },
  { level: 5, minXp: 700, title: "سيد ردة الفعل" },
  { level: 6, minXp: 1000, title: "محترف جرافيتي" },
  { level: 7, minXp: 1350, title: "التكتيكي الكبير" },
  { level: 8, minXp: 1750, title: "أسطورة السايبر" },
  { level: 9, minXp: 2200, title: "بطل القمة" },
  { level: 10, minXp: 2700, title: "سيّد الجاذبية" }
];

const RAGE_SLUGS = ["dont-trust-the-floor", "one-button-hell", "the-fake-exit", "trust-issues", "reality-changes"];
const BOARD_SLUGS = ["obsidian-chess", "connect-four", "neon-grid-tic-tac-toe", "carrom-club", "ludo"];

const ACHIEVEMENTS_CATALOG = [
  {
    id: "first-launch",
    title: "الانطلاقة الأولى",
    description: "شغّل أول لعبة متصفح فورية لك.",
    xp: 25,
    icon: "rocket",
    check: (ctx) => ctx.exploredCount >= 1
  },
  {
    id: "arcade-hopper",
    title: "مستكشف الأركيد",
    description: "جرّب 5 ألعاب مختلفة من المكتبة.",
    xp: 40,
    icon: "compass",
    check: (ctx) => ctx.exploredCount >= 5
  },
  {
    id: "catalog-master",
    title: "سيّد المكتبة",
    description: "شغّل جميع الألعاب الـ 26 في ألعاب جرافيتي.",
    xp: 100,
    icon: "crown",
    check: (ctx) => ctx.exploredCount >= ctx.totalGames
  },
  {
    id: "genre-explorer",
    title: "رحّالة التصنيفات",
    description: "العب لعبة واحدة على الأقل في كل من التصنيفات الخمسة.",
    xp: 50,
    icon: "layers",
    check: (ctx) => ctx.genresPlayedCount >= 5
  },
  {
    id: "daily-challenger",
    title: "بطل التحدي اليومي",
    description: "أكمل أول تحدٍ يومي مميز لك.",
    xp: 40,
    icon: "bolt",
    check: (ctx) => ctx.dailyChallengesWon >= 1
  },
  {
    id: "streak-3",
    title: "سلسلة 3 أيام",
    description: "العب لمدة 3 أيام متتالية.",
    xp: 50,
    icon: "flame",
    check: (ctx) => ctx.longestStreak >= 3
  },
  {
    id: "streak-7",
    title: "محارب الأسبوع",
    description: "حافظ على سلسلة لعب متواصلة لمدة 7 أيام.",
    xp: 90,
    icon: "flame",
    check: (ctx) => ctx.longestStreak >= 7
  },
  {
    id: "sharp-critic",
    title: "ناقد دقيق",
    description: "قيّم 5 ألعاب بنجومك الشخصية.",
    xp: 35,
    icon: "star",
    check: (ctx) => ctx.ratingsCount >= 5
  },
  {
    id: "curator",
    title: "منسّق المفضلة",
    description: "احفظ 5 ألعاب في قائمة مفضلتك.",
    xp: 35,
    icon: "heart",
    check: (ctx) => ctx.favoritesCount >= 5
  },
  {
    id: "rage-survivor",
    title: "ناجي التحديات القاسية",
    description: "خُض 3 ألعاب منصات قاسية أو خادعة.",
    xp: 45,
    icon: "shield",
    check: (ctx) => ctx.ragePlayedCount >= 3
  },
  {
    id: "grand-tactician",
    title: "التكتيكي المخضرم",
    description: "العب 3 كلاسيكيات لوحية مثل الشطرنج أو أربعة على التوالي أو الكيرم أو لودو.",
    xp: 45,
    icon: "trophy",
    check: (ctx) => ctx.boardPlayedCount >= 3
  },
  {
    id: "level-5-legend",
    title: "أسطورة المستوى 5",
    description: "بلّغ المستوى 5 عبر جمع نقاط الخبرة من اللعب والشارات.",
    xp: 50,
    icon: "award",
    check: (ctx) => ctx.level >= 5
  }
];

function formatDateKeyLocal(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTodayDateKey() {
  return formatDateKeyLocal(new Date());
}

function getOffsetDateKey(daysOffset) {
  const now = new Date();
  const shifted = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysOffset, 12, 0, 0);
  return formatDateKeyLocal(shifted);
}

function hashDateKey(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getLevelInfo(rawXp = 0) {
  const xp = Math.max(0, Math.round(Number(rawXp) || 0));
  let current = LEVEL_RANKS[0];
  let next = LEVEL_RANKS[1];

  for (let i = 0; i < LEVEL_RANKS.length; i++) {
    if (xp >= LEVEL_RANKS[i].minXp) {
      current = LEVEL_RANKS[i];
      next = LEVEL_RANKS[i + 1] || null;
    }
  }

  if (!next) {
    const extraLevels = Math.floor((xp - current.minXp) / 500);
    const level = current.level + extraLevels;
    const currentFloor = current.minXp + extraLevels * 500;
    const nextTarget = currentFloor + 500;
    const span = nextTarget - currentFloor;
    const progressPct = Math.min(100, Math.max(0, Math.round(((xp - currentFloor) / span) * 100)));
    return {
      level,
      rankTitle: current.title,
      xp,
      currentLevelFloor: currentFloor,
      nextLevelTarget: nextTarget,
      xpIntoLevel: xp - currentFloor,
      xpToNext: Math.max(0, nextTarget - xp),
      progressPct
    };
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const progressPct = Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / span) * 100)));
  return {
    level: current.level,
    rankTitle: current.title,
    xp,
    currentLevelFloor: current.minXp,
    nextLevelTarget: next.minXp,
    xpIntoLevel: xp - current.minXp,
    xpToNext: Math.max(0, next.minXp - xp),
    progressPct
  };
}

function defaultEngagementState() {
  return {
    currentStreak: 0,
    longestStreak: 0,
    lastPlayDate: null,
    historyDates: [],
    playedSlugs: [],
    dailyCompletedDates: [],
    personalRatings: {},
    xp: 0,
    totalLaunches: 0,
    unlockedAchievements: {},
    ratedRewardedSlugs: [],
    favRewardedSlugs: [],
    soundEnabled: true
  };
}

const ArcadeAudio = {
  _ctx: null,

  _getCtx() {
    if (!AppState.isSoundEnabled()) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      if (!this._ctx) {
        this._ctx = new AudioCtx();
      }
      if (this._ctx.state === "suspended") {
        this._ctx.resume().catch(() => {});
      }
      return this._ctx;
    } catch {
      return null;
    }
  },

  _tone(freq, startOffset, duration, type = "sine", peakGain = 0.045, endFreq = null) {
    const ctx = this._getCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // تجاهل إذا تعذّر الصوت
    }
  },

  playClick() {
    this._tone(540, 0, 0.055, "triangle", 0.032, 680);
  },

  playFavorite(added = true) {
    if (added) {
      this._tone(523.25, 0, 0.08, "sine", 0.04);
      this._tone(659.25, 0.055, 0.11, "sine", 0.045);
    } else {
      this._tone(440, 0, 0.07, "sine", 0.03);
      this._tone(329.63, 0.05, 0.09, "sine", 0.025);
    }
  },

  playRating(stars = 3) {
    const base = 440 * Math.pow(1.09, Math.max(1, Math.min(5, stars)));
    this._tone(base, 0, 0.09, "triangle", 0.04, base * 1.12);
    this._tone(base * 1.5, 0.045, 0.11, "sine", 0.03);
  },

  playDailyWin() {
    this._tone(392.0, 0, 0.09, "triangle", 0.045);
    this._tone(493.88, 0.07, 0.09, "triangle", 0.045);
    this._tone(587.33, 0.14, 0.11, "triangle", 0.05);
    this._tone(783.99, 0.21, 0.2, "sine", 0.055);
  },

  playBadgeUnlock() {
    this._tone(523.25, 0, 0.085, "triangle", 0.045);
    this._tone(659.25, 0.07, 0.085, "triangle", 0.045);
    this._tone(783.99, 0.14, 0.1, "triangle", 0.05);
    this._tone(1046.5, 0.22, 0.22, "sine", 0.055);
  }
};

const AppState = {
  getFavorites() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  isFavorite(slug) {
    return this.getFavorites().includes(slug);
  },

  toggleFavorite(slug) {
    const list = this.getFavorites();
    const index = list.indexOf(slug);
    let isAdded = false;

    if (index > -1) {
      list.splice(index, 1);
      isAdded = false;
    } else {
      list.unshift(slug);
      isAdded = true;
    }

    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(list));
    } catch (e) {
      console.warn("تم تجاوز سعة التخزين", e);
    }

    const state = this._loadEngagement();
    let newlyUnlocked = [];
    if (isAdded && slug && !state.favRewardedSlugs.includes(slug)) {
      state.favRewardedSlugs.push(slug);
      state.xp += 10;
    }
    newlyUnlocked = this._evaluateAchievementsOnState(state, list.length);
    this._saveEngagement(state);

    ArcadeAudio.playFavorite(isAdded);
    this._notifyUnlocks(newlyUnlocked);

    window.dispatchEvent(new CustomEvent("favorites-updated", { detail: { slug, isAdded, list } }));
    return isAdded;
  },

  getRecentlyPlayed() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.RECENTLY_PLAYED);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  isSoundEnabled() {
    return this._loadEngagement().soundEnabled !== false;
  },

  setSoundEnabled(enabled) {
    const state = this._loadEngagement();
    state.soundEnabled = Boolean(enabled);
    this._saveEngagement(state);
    window.dispatchEvent(new CustomEvent("sound-updated", { detail: { enabled: state.soundEnabled } }));
    if (state.soundEnabled) {
      ArcadeAudio.playClick();
    }
    return state.soundEnabled;
  },

  toggleSound() {
    return this.setSoundEnabled(!this.isSoundEnabled());
  },

  _loadEngagement() {
    const base = defaultEngagementState();
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ENGAGEMENT);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          base.currentStreak = Number(parsed.currentStreak) || 0;
          base.longestStreak = Number(parsed.longestStreak) || 0;
          base.lastPlayDate = typeof parsed.lastPlayDate === "string" ? parsed.lastPlayDate : null;
          base.historyDates = Array.isArray(parsed.historyDates) ? parsed.historyDates : [];
          base.playedSlugs = Array.isArray(parsed.playedSlugs) ? parsed.playedSlugs : [];
          base.dailyCompletedDates = Array.isArray(parsed.dailyCompletedDates) ? parsed.dailyCompletedDates : [];
          base.personalRatings = parsed.personalRatings && typeof parsed.personalRatings === "object"
            ? parsed.personalRatings
            : {};
          base.xp = Number(parsed.xp) || 0;
          base.totalLaunches = Number(parsed.totalLaunches) || 0;
          base.unlockedAchievements = parsed.unlockedAchievements && typeof parsed.unlockedAchievements === "object"
            ? parsed.unlockedAchievements
            : {};
          base.ratedRewardedSlugs = Array.isArray(parsed.ratedRewardedSlugs) ? parsed.ratedRewardedSlugs : [];
          base.favRewardedSlugs = Array.isArray(parsed.favRewardedSlugs) ? parsed.favRewardedSlugs : [];
          base.soundEnabled = parsed.soundEnabled !== false;
        }
      }
    } catch {
      // افتراضي آمن
    }

    const recent = this.getRecentlyPlayed();
    if (recent.length && base.playedSlugs.length === 0) {
      base.playedSlugs = [...new Set(recent)];
    }
    if (base.xp === 0 && (base.playedSlugs.length > 0 || base.dailyCompletedDates.length > 0)) {
      base.xp = (base.playedSlugs.length * 25) + (base.dailyCompletedDates.length * 60);
    }

    return base;
  },

  _saveEngagement(state) {
    try {
      localStorage.setItem(STORAGE_KEYS.ENGAGEMENT, JSON.stringify(state));
    } catch (e) {
      console.warn("خطأ في حفظ التقدم", e);
    }
    window.dispatchEvent(new CustomEvent("engagement-updated", { detail: this.getEngagementStats() }));
  },

  _buildAchievementContext(state, favoritesCountOverride = null) {
    const games = window.GamesRegistry ? window.GamesRegistry.getAll() : [];
    const totalGames = games.length || 26;
    const playedSet = new Set(state.playedSlugs || []);
    const genresPlayed = new Set(
      games.filter(g => playedSet.has(g.slug)).map(g => g.category.toLowerCase())
    );
    const ragePlayedCount = RAGE_SLUGS.filter(slug => playedSet.has(slug)).length;
    const boardPlayedCount = BOARD_SLUGS.filter(slug => playedSet.has(slug)).length;
    const favoritesCount = favoritesCountOverride !== null ? favoritesCountOverride : this.getFavorites().length;
    const ratingsCount = Object.keys(state.personalRatings || {}).length;
    const levelInfo = getLevelInfo(state.xp);

    return {
      exploredCount: state.playedSlugs.length,
      totalGames,
      genresPlayedCount: genresPlayed.size,
      dailyChallengesWon: state.dailyCompletedDates.length,
      longestStreak: Math.max(state.longestStreak || 0, state.currentStreak || 0),
      ratingsCount,
      favoritesCount,
      ragePlayedCount,
      boardPlayedCount,
      level: levelInfo.level
    };
  },

  _evaluateAchievementsOnState(state, favoritesCountOverride = null) {
    const newlyUnlocked = [];
    const today = getTodayDateKey();
    let unlockedAny = true;
    let safetyPasses = 0;

    while (unlockedAny && safetyPasses < 3) {
      unlockedAny = false;
      safetyPasses++;
      const ctx = this._buildAchievementContext(state, favoritesCountOverride);
      for (const badge of ACHIEVEMENTS_CATALOG) {
        if (!state.unlockedAchievements[badge.id] && badge.check(ctx)) {
          state.unlockedAchievements[badge.id] = today;
          state.xp += badge.xp;
          newlyUnlocked.push(badge);
          unlockedAny = true;
        }
      }
    }
    return newlyUnlocked;
  },

  _notifyUnlocks(newlyUnlocked) {
    if (!newlyUnlocked || !newlyUnlocked.length) return;
    ArcadeAudio.playBadgeUnlock();
    newlyUnlocked.slice(0, 2).forEach((badge, idx) => {
      setTimeout(() => {
        showToast(`تم فتح شارة: ${badge.title} (+${badge.xp} نقطة خبرة)`, "badge");
      }, idx * 450);
    });
  },

  getTodayDateKey() {
    return getTodayDateKey();
  },

  getDailyChallenge(dateKey = getTodayDateKey()) {
    const games = window.GamesRegistry ? window.GamesRegistry.getAll() : [];
    if (!games.length) return null;
    const idx = hashDateKey(`gravity-daily-${dateKey}`) % games.length;
    const game = games[idx];
    const engagement = this._loadEngagement();
    const completed = engagement.dailyCompletedDates.includes(dateKey);
    return {
      dateKey,
      game,
      mission: game.dailyMission || `شغّل ${game.title} وأكمل جولة كاملة اليوم.`,
      completed
    };
  },

  getLast7Days() {
    const engagement = this._loadEngagement();
    const playedSet = new Set(engagement.historyDates);
    const dayLabels = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const result = [];
    for (let offset = -6; offset <= 0; offset++) {
      const now = new Date();
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12, 0, 0);
      const key = formatDateKeyLocal(d);
      result.push({
        dateKey: key,
        dayShort: dayLabels[d.getDay()],
        dayNumber: d.getDate(),
        played: playedSet.has(key),
        isToday: offset === 0
      });
    }
    return result;
  },

  getAchievements() {
    const state = this._loadEngagement();
    const newlyUnlocked = this._evaluateAchievementsOnState(state);
    if (newlyUnlocked.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEYS.ENGAGEMENT, JSON.stringify(state));
      } catch {
        // تجاهل
      }
    }
    return ACHIEVEMENTS_CATALOG.map(badge => ({
      ...badge,
      unlocked: Boolean(state.unlockedAchievements[badge.id]),
      unlockedAt: state.unlockedAchievements[badge.id] || null
    }));
  },

  getEngagementStats() {
    const state = this._loadEngagement();
    const today = getTodayDateKey();
    const yesterday = getOffsetDateKey(-1);
    const totalGames = window.GamesRegistry ? window.GamesRegistry.getAll().length : 26;

    let activeStreak = state.currentStreak;
    if (state.lastPlayDate && state.lastPlayDate !== today && state.lastPlayDate !== yesterday) {
      activeStreak = 0;
    }

    const dailyCompleted = state.dailyCompletedDates.includes(today);
    const levelInfo = getLevelInfo(state.xp);
    const unlockedCount = ACHIEVEMENTS_CATALOG.filter(b => Boolean(state.unlockedAchievements[b.id])).length;

    return {
      currentStreak: activeStreak,
      longestStreak: Math.max(state.longestStreak, activeStreak),
      lastPlayDate: state.lastPlayDate,
      historyDates: state.historyDates,
      playedSlugs: state.playedSlugs,
      exploredCount: state.playedSlugs.length,
      totalGames,
      dailyCompleted,
      dailyChallengesWon: state.dailyCompletedDates.length,
      personalRatings: state.personalRatings,
      xp: state.xp,
      totalLaunches: state.totalLaunches,
      levelInfo,
      unlockedCount,
      totalAchievements: ACHIEVEMENTS_CATALOG.length,
      soundEnabled: state.soundEnabled !== false
    };
  },

  recordPlay(slug) {
    if (!slug) {
      return {
        newlyCompletedDaily: false,
        streakUpdated: false,
        newlyUnlocked: [],
        leveledUp: false,
        xpEarned: 0,
        stats: this.getEngagementStats()
      };
    }

    const list = this.getRecentlyPlayed().filter(s => s !== slug);
    list.unshift(slug);
    const trimmed = list.slice(0, 12);
    try {
      localStorage.setItem(STORAGE_KEYS.RECENTLY_PLAYED, JSON.stringify(trimmed));
    } catch (e) {
      console.warn("خطأ في التخزين", e);
    }
    window.dispatchEvent(new CustomEvent("recent-updated", { detail: { slug, list: trimmed } }));

    const state = this._loadEngagement();
    const prevLevel = getLevelInfo(state.xp).level;
    const prevXp = state.xp;

    const today = getTodayDateKey();
    const yesterday = getOffsetDateKey(-1);
    let streakUpdated = false;
    let newlyCompletedDaily = false;

    state.totalLaunches = (state.totalLaunches || 0) + 1;

    if (!state.playedSlugs.includes(slug)) {
      state.playedSlugs.push(slug);
      state.xp += 30;
    } else {
      state.xp += 10;
    }

    if (state.lastPlayDate !== today) {
      if (state.lastPlayDate === yesterday) {
        state.currentStreak = (state.currentStreak || 0) + 1;
      } else {
        state.currentStreak = 1;
      }
      state.lastPlayDate = today;
      state.xp += 25;
      streakUpdated = true;
    }

    if (!state.historyDates.includes(today)) {
      state.historyDates.push(today);
      if (state.historyDates.length > 60) {
        state.historyDates = state.historyDates.slice(-60);
      }
    }

    if (state.currentStreak > state.longestStreak) {
      state.longestStreak = state.currentStreak;
    }

    const daily = this.getDailyChallenge(today);
    if (daily && daily.game && daily.game.slug === slug && !state.dailyCompletedDates.includes(today)) {
      state.dailyCompletedDates.push(today);
      if (state.dailyCompletedDates.length > 90) {
        state.dailyCompletedDates = state.dailyCompletedDates.slice(-90);
      }
      state.xp += 60;
      newlyCompletedDaily = true;
    }

    const newlyUnlocked = this._evaluateAchievementsOnState(state);
    const nextLevelInfo = getLevelInfo(state.xp);
    const leveledUp = nextLevelInfo.level > prevLevel;

    this._saveEngagement(state);
    return {
      newlyCompletedDaily,
      streakUpdated,
      newlyUnlocked,
      leveledUp,
      xpEarned: state.xp - prevXp,
      levelInfo: nextLevelInfo,
      stats: this.getEngagementStats()
    };
  },

  getRating(slug) {
    if (!slug) return 0;
    const state = this._loadEngagement();
    return Number(state.personalRatings[slug]) || 0;
  },

  getAllRatings() {
    return this._loadEngagement().personalRatings || {};
  },

  setRating(slug, stars) {
    if (!slug) return 0;
    const numeric = Math.max(1, Math.min(5, Math.round(Number(stars) || 0)));
    const state = this._loadEngagement();
    state.personalRatings[slug] = numeric;
    if (!state.ratedRewardedSlugs.includes(slug)) {
      state.ratedRewardedSlugs.push(slug);
      state.xp += 15;
    }
    const newlyUnlocked = this._evaluateAchievementsOnState(state);
    this._saveEngagement(state);

    ArcadeAudio.playRating(numeric);
    this._notifyUnlocks(newlyUnlocked);

    window.dispatchEvent(new CustomEvent("ratings-updated", { detail: { slug, rating: numeric } }));
    return numeric;
  },

  clearRating(slug) {
    if (!slug) return;
    const state = this._loadEngagement();
    if (slug in state.personalRatings) {
      delete state.personalRatings[slug];
      this._saveEngagement(state);
      ArcadeAudio.playClick();
      window.dispatchEvent(new CustomEvent("ratings-updated", { detail: { slug, rating: 0 } }));
    }
  },

  exportSyncCode() {
    const payload = {
      v: 1,
      favorites: this.getFavorites(),
      recent: this.getRecentlyPlayed(),
      engagement: this._loadEngagement()
    };
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    const b64 = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const checksum = hashDateKey(`ggsync-v1:${b64}`).toString(36);
    return `GGSYNC1.${checksum}.${b64}`;
  },

  importSyncCode(rawCode) {
    const clean = String(rawCode || "").trim();
    const parts = clean.split(".");
    if (parts.length !== 3 || parts[0] !== "GGSYNC1") {
      throw new Error("صيغة رمز المزامنة غير صالحة.");
    }
    const [, checksum, b64] = parts;
    const expected = hashDateKey(`ggsync-v1:${b64}`).toString(36);
    if (checksum !== expected) {
      throw new Error("فشل التحقق من سلامة رمز المزامنة.");
    }

    const stdB64 = b64.replace(/-/g, "+").replace(/_/g, "/");
    const padded = stdB64 + "=".repeat((4 - (stdB64.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    if (!payload || typeof payload !== "object" || payload.v !== 1) {
      throw new Error("إصدار رمز المزامنة غير مدعوم.");
    }

    const incomingFavs = Array.isArray(payload.favorites) ? payload.favorites.filter(s => typeof s === "string") : [];
    const mergedFavs = [...new Set([...this.getFavorites(), ...incomingFavs])];
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(mergedFavs));
    } catch {
      // تجاهل
    }

    const incomingRecent = Array.isArray(payload.recent) ? payload.recent.filter(s => typeof s === "string") : [];
    const mergedRecent = [...new Set([...this.getRecentlyPlayed(), ...incomingRecent])].slice(0, 12);
    try {
      localStorage.setItem(STORAGE_KEYS.RECENTLY_PLAYED, JSON.stringify(mergedRecent));
    } catch {
      // تجاهل
    }

    const localState = this._loadEngagement();
    const inc = payload.engagement && typeof payload.engagement === "object" ? payload.engagement : {};

    localState.xp = Math.max(Number(localState.xp) || 0, Number(inc.xp) || 0);
    localState.totalLaunches = Math.max(Number(localState.totalLaunches) || 0, Number(inc.totalLaunches) || 0);
    localState.longestStreak = Math.max(Number(localState.longestStreak) || 0, Number(inc.longestStreak) || 0);

    const incLast = typeof inc.lastPlayDate === "string" ? inc.lastPlayDate : null;
    if (!localState.lastPlayDate || (incLast && incLast > localState.lastPlayDate)) {
      if (incLast) localState.lastPlayDate = incLast;
      localState.currentStreak = Math.max(Number(localState.currentStreak) || 0, Number(inc.currentStreak) || 0);
    } else if (incLast === localState.lastPlayDate) {
      localState.currentStreak = Math.max(Number(localState.currentStreak) || 0, Number(inc.currentStreak) || 0);
    }

    const incHistory = Array.isArray(inc.historyDates) ? inc.historyDates.filter(d => typeof d === "string") : [];
    localState.historyDates = [...new Set([...localState.historyDates, ...incHistory])].sort().slice(-60);

    const incDaily = Array.isArray(inc.dailyCompletedDates) ? inc.dailyCompletedDates.filter(d => typeof d === "string") : [];
    localState.dailyCompletedDates = [...new Set([...localState.dailyCompletedDates, ...incDaily])].sort().slice(-90);

    const incPlayed = Array.isArray(inc.playedSlugs) ? inc.playedSlugs.filter(s => typeof s === "string") : [];
    localState.playedSlugs = [...new Set([...localState.playedSlugs, ...incPlayed])];

    const incRatedRewarded = Array.isArray(inc.ratedRewardedSlugs) ? inc.ratedRewardedSlugs.filter(s => typeof s === "string") : [];
    localState.ratedRewardedSlugs = [...new Set([...localState.ratedRewardedSlugs, ...incRatedRewarded])];

    const incFavRewarded = Array.isArray(inc.favRewardedSlugs) ? inc.favRewardedSlugs.filter(s => typeof s === "string") : [];
    localState.favRewardedSlugs = [...new Set([...localState.favRewardedSlugs, ...incFavRewarded])];

    if (inc.personalRatings && typeof inc.personalRatings === "object") {
      for (const [slug, val] of Object.entries(inc.personalRatings)) {
        const num = Math.max(1, Math.min(5, Math.round(Number(val) || 0)));
        if (num > 0 && !(slug in localState.personalRatings)) {
          localState.personalRatings[slug] = num;
        }
      }
    }

    if (inc.unlockedAchievements && typeof inc.unlockedAchievements === "object") {
      for (const [id, date] of Object.entries(inc.unlockedAchievements)) {
        if (!localState.unlockedAchievements[id] && typeof date === "string") {
          localState.unlockedAchievements[id] = date;
        }
      }
    }

    const newlyUnlocked = this._evaluateAchievementsOnState(localState, mergedFavs.length);
    this._saveEngagement(localState);

    window.dispatchEvent(new CustomEvent("favorites-updated", { detail: { list: mergedFavs } }));
    window.dispatchEvent(new CustomEvent("recent-updated", { detail: { list: mergedRecent } }));
    window.dispatchEvent(new CustomEvent("ratings-updated", { detail: {} }));
    this._notifyUnlocks(newlyUnlocked);

    return this.getEngagementStats();
  },

  getTheaterMode() {
    return localStorage.getItem(STORAGE_KEYS.THEATER_MODE) === "true";
  },

  setTheaterMode(enabled) {
    localStorage.setItem(STORAGE_KEYS.THEATER_MODE, enabled ? "true" : "false");
    if (enabled) {
      document.body.classList.add("theater-mode");
    } else {
      document.body.classList.remove("theater-mode");
    }
  }
};

function showToast(message, type = "info") {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "toast";

  let iconSvg = "";
  if (type === "badge") {
    iconSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFD233" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path></svg>`;
  } else if (type === "success" || type === "heart") {
    iconSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="${type === 'heart' ? '#FF4757' : '#B8FF36'}" stroke="currentColor" stroke-width="2"><path d="${type === 'heart' ? 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z' : 'M20 6L9 17l-5-5'}"></path></svg>`;
  } else if (type === "copy") {
    iconSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7357FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
  } else {
    iconSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7357FF" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
  }

  toast.innerHTML = `${iconSvg}<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("toast-out");
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 200);
  }, 3000);
}

function launchRandomGame(excludeSlug = null) {
  if (!window.GamesRegistry) return;
  const all = window.GamesRegistry.getAll();
  const pool = excludeSlug ? all.filter(g => g.slug !== excludeSlug) : all;
  if (!pool.length) return;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  ArcadeAudio.playClick();
  window.location.href = `/play.html?game=${encodeURIComponent(pick.slug)}`;
}

const BgMusic = {
  LOW_VOLUME: 0.12,
  _audio: null,
  _pausedForGame: false,
  _initialized: false,
  _unlockAttached: false,
  _timeRestored: false,
  _btnEl: null,

  isEnabled() {
    try {
      return localStorage.getItem(STORAGE_KEYS.BGM_ENABLED) !== "false";
    } catch {
      return true;
    }
  },

  setEnabled(enabled) {
    const val = Boolean(enabled);
    try {
      localStorage.setItem(STORAGE_KEYS.BGM_ENABLED, val ? "true" : "false");
    } catch {
      // تجاهل
    }
    if (!val) {
      this._pauseAudio();
    } else if (!this._pausedForGame && !document.hidden) {
      this._attemptPlay();
    }
    this._syncButtonUI();
    return val;
  },

  toggle() {
    const next = !this.isEnabled();
    this.setEnabled(next);
    if (next && this._pausedForGame) {
      showToast("تم تفعيل موسيقى الموقع (تتوقف مؤقتًا أثناء اللعب)");
    } else {
      showToast(next ? "تم تشغيل موسيقى الخلفية" : "تم كتم موسيقى الخلفية");
    }
    return next;
  },

  isPausedForGame() {
    return this._pausedForGame;
  },

  pauseForGame() {
    this._pausedForGame = true;
    this._pauseAudio();
    this._syncButtonUI();
  },

  resumeFromGame() {
    this._pausedForGame = false;
    if (this.isEnabled() && !document.hidden) {
      this._attemptPlay();
    }
    this._syncButtonUI();
  },

  _ensureAudio() {
    if (this._audio) return this._audio;
    try {
      const audio = new Audio("/bgmusic.mp3");
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = this.LOW_VOLUME;

      const restoreSavedTime = () => {
        if (this._timeRestored) return;
        this._timeRestored = true;
        try {
          const saved = parseFloat(sessionStorage.getItem(STORAGE_KEYS.BGM_TIME) || "0");
          if (Number.isFinite(saved) && saved > 0) {
            const dur = audio.duration;
            audio.currentTime = Number.isFinite(dur) && dur > 0 ? saved % dur : saved;
          }
        } catch {
          // تجاهل
        }
      };

      audio.addEventListener("loadedmetadata", restoreSavedTime, { once: true });
      audio.addEventListener("playing", () => this._syncButtonUI());
      audio.addEventListener("pause", () => {
        this._saveCurrentTime();
        this._syncButtonUI();
      });
      audio.addEventListener("ended", () => this._syncButtonUI());
      audio.addEventListener("error", () => {});

      this._audio = audio;
    } catch {
      this._audio = null;
    }
    return this._audio;
  },

  _saveCurrentTime() {
    if (!this._audio) return;
    try {
      if (Number.isFinite(this._audio.currentTime) && this._audio.currentTime > 0) {
        sessionStorage.setItem(STORAGE_KEYS.BGM_TIME, String(this._audio.currentTime));
      }
    } catch {
      // تجاهل
    }
  },

  _pauseAudio() {
    if (!this._audio) return;
    this._saveCurrentTime();
    try {
      if (!this._audio.paused) {
        this._audio.pause();
      }
    } catch {
      // تجاهل
    }
  },

  _attemptPlay() {
    if (this._pausedForGame || !this.isEnabled() || document.hidden) return;
    const audio = this._ensureAudio();
    if (!audio) return;
    audio.volume = this.LOW_VOLUME;
    if (!audio.paused) {
      this._syncButtonUI();
      return;
    }
    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            this._syncButtonUI();
          })
          .catch(() => {
            this._attachGestureUnlock();
          });
      }
    } catch {
      this._attachGestureUnlock();
    }
  },

  _attachGestureUnlock() {
    if (this._unlockAttached) return;
    this._unlockAttached = true;

    const onFirstGesture = (event) => {
      if (event && event.target && event.target.closest && event.target.closest("#btnHeaderBgm")) {
        return;
      }
      if (!this._pausedForGame && this.isEnabled() && !document.hidden) {
        this._attemptPlay();
      }
      detach();
    };

    const detach = () => {
      document.removeEventListener("pointerdown", onFirstGesture, true);
      document.removeEventListener("keydown", onFirstGesture, true);
      document.removeEventListener("click", onFirstGesture, true);
      this._unlockAttached = false;
    };

    document.addEventListener("pointerdown", onFirstGesture, { capture: true, passive: true });
    document.addEventListener("keydown", onFirstGesture, { capture: true, passive: true });
    document.addEventListener("click", onFirstGesture, { capture: true, passive: true });
  },

  _mountHeaderToggle() {
    if (this._btnEl && document.body.contains(this._btnEl)) return;
    const navGroup = document.querySelector(".site-header .header-nav-group");
    if (!navGroup) return;

    let btn = document.getElementById("btnHeaderBgm");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "btnHeaderBgm";
      btn.className = "btn-bgm-toggle";
      const surpriseBtn = navGroup.querySelector(".btn-surprise");
      if (surpriseBtn) {
        navGroup.insertBefore(btn, surpriseBtn);
      } else {
        navGroup.appendChild(btn);
      }
    }

    btn.addEventListener("click", () => {
      this.toggle();
    });
    this._btnEl = btn;
    this._syncButtonUI();
  },

  _syncButtonUI() {
    const btn = this._btnEl || document.getElementById("btnHeaderBgm");
    if (!btn) return;
    const enabled = this.isEnabled();
    const isPlaying = Boolean(this._audio && !this._audio.paused && !this._pausedForGame && enabled);

    btn.classList.toggle("is-muted", !enabled);
    btn.classList.toggle("is-playing", isPlaying);
    btn.setAttribute("aria-pressed", String(enabled));

    let label = "موسيقى";
    let title = "تبديل موسيقى الخلفية";
    if (!enabled) {
      label = "صامت";
      title = "تشغيل موسيقى الخلفية";
    } else if (this._pausedForGame) {
      label = "متوقفة";
      title = "الموسيقى متوقفة مؤقتًا أثناء اللعب";
    }

    btn.setAttribute("title", title);
    btn.setAttribute("aria-label", title);

    const iconSvg = enabled
      ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle><line x1="2" y1="2" x2="22" y2="22"></line></svg>`;

    btn.innerHTML = `${iconSvg}<span class="bgm-btn-label">${label}</span>`;
  },

  init() {
    if (this._initialized) return;
    this._initialized = true;

    if (document.body && document.body.classList.contains("player-page")) {
      this._pausedForGame = true;
    }

    this._mountHeaderToggle();

    if (!this._pausedForGame && this.isEnabled()) {
      this._ensureAudio();
      this._attemptPlay();
      this._attachGestureUnlock();
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this._pauseAudio();
      } else if (!this._pausedForGame && this.isEnabled()) {
        this._attemptPlay();
      }
      this._syncButtonUI();
    });

    window.addEventListener("pagehide", () => this._saveCurrentTime());
    window.addEventListener("beforeunload", () => this._saveCurrentTime());
  }
};

document.addEventListener("DOMContentLoaded", () => {
  BgMusic.init();

  document.querySelectorAll(".js-random-game").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const params = new URLSearchParams(window.location.search);
      launchRandomGame(params.get("game"));
    });
  });

  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    document.addEventListener("keydown", (e) => {
      if (
        e.key === "/" &&
        document.activeElement !== searchInput &&
        !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")
      ) {
        e.preventDefault();
        searchInput.focus();
      }
    });
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(err => {
      console.log("تم تخطي تسجيل Service Worker:", err);
    });
  });
}

if (typeof window !== "undefined") {
  window.ACHIEVEMENTS_CATALOG = ACHIEVEMENTS_CATALOG;
  window.ArcadeAudio = ArcadeAudio;
  window.BgMusic = BgMusic;
  window.AppState = AppState;
  window.showToast = showToast;
  window.launchRandomGame = launchRandomGame;
}
