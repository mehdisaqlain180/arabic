/**
 * Gravity Games — المنطق التفاعلي للصفحة الرئيسية
 * arabic.gravitygamez.fun
 */

document.addEventListener("DOMContentLoaded", () => {
  if (window.AdManager) {
    AdManager.init();
    AdManager.renderSlot("adHomeTopLeaderboard", "homeTopLeaderboard", "horizontal");
    AdManager.renderSlot("adHomeInFeed", "homeInFeedBanner", "horizontal");
  }

  const heroBentoGrid = document.getElementById("heroBentoGrid");
  const trendingGrid = document.getElementById("trendingGrid");
  const trendingCounter = document.getElementById("trendingCounter");
  const actionGrid = document.getElementById("actionGrid");
  const arcadeGrid = document.getElementById("arcadeGrid");
  const puzzleGrid = document.getElementById("puzzleGrid");
  const homeGuidesGrid = document.getElementById("homeGuidesGrid");
  const recentShelf = document.getElementById("recentShelf");
  const recentGrid = document.getElementById("recentGrid");
  const recentCounter = document.getElementById("recentCounter");

  const dailyChallengeSpotlight = document.getElementById("dailyChallengeSpotlight");
  const statLevelValue = document.getElementById("statLevelValue");
  const statStreakValue = document.getElementById("statStreakValue");
  const statBadgesValue = document.getElementById("statBadgesValue");
  const statDailyValue = document.getElementById("statDailyValue");
  const btnToggleSound = document.getElementById("btnToggleSound");
  const homeSoundLabel = document.getElementById("homeSoundLabel");
  const homeSoundIcon = document.getElementById("homeSoundIcon");
  const popularTagsStrip = document.getElementById("popularTagsStrip");

  const statsModalBackdrop = document.getElementById("statsModalBackdrop");
  const btnOpenStats = document.getElementById("btnOpenStats");
  const btnCloseStats = document.getElementById("btnCloseStats");
  const statsXpBanner = document.getElementById("statsXpBanner");
  const statsModalKpis = document.getElementById("statsModalKpis");
  const statsBadgesHeading = document.getElementById("statsBadgesHeading");
  const statsBadgesGrid = document.getElementById("statsBadgesGrid");
  const statsWeekStrip = document.getElementById("statsWeekStrip");
  const statsGenreList = document.getElementById("statsGenreList");
  const statsRatedList = document.getElementById("statsRatedList");

  const sortControlBar = document.getElementById("sortControlBar");

  const defaultHomeContent = document.getElementById("defaultHomeContent");
  const filteredSection = document.getElementById("filteredSection");
  const filteredGrid = document.getElementById("filteredGrid");
  const filterBanner = document.getElementById("filterBanner");
  const filterTitle = document.getElementById("filterTitle");
  const filterCounter = document.getElementById("filterCounter");
  const clearFilterBtn = document.getElementById("clearFilterBtn");

  const searchInput = document.getElementById("searchInput");
  const searchClear = document.getElementById("searchClear");

  let activeCategory = "all";
  let activeSort = "featured";

  function catLabel(cat) {
    return GamesRegistry.getCategoryLabel ? GamesRegistry.getCategoryLabel(cat) : cat;
  }

  function playsLabel(plays) {
    return GamesRegistry.formatPlays ? GamesRegistry.formatPlays(plays) : plays;
  }

  function formatGamesCount(count) {
    if (count === 1) return "لعبة واحدة";
    if (count === 2) return "لعبتان";
    if (count >= 3 && count <= 10) return `${count} ألعاب`;
    return `${count} لعبة`;
  }

  function getPeekBtnHTML(game) {
    return `<button type="button" class="card-peek-btn" data-peek-slug="${game.slug}" title="معاينة سريعة لـ ${game.title}" aria-label="معاينة سريعة لـ ${game.title}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>`;
  }

  // 1. الشبكة الرئيسية البارزة
  function renderHeroBento() {
    if (!heroBentoGrid) return;
    const featuredGames = GamesRegistry.getFeatured();
    if (featuredGames.length < 3) return;

    const primary = featuredGames[0];
    const secondary1 = featuredGames[1];
    const secondary2 = featuredGames[2];
    const secondary3 = featuredGames[3] || GamesRegistry.getAll()[3];

    heroBentoGrid.innerHTML = `
      <div class="bento-slot bento-primary">
        <a href="play.html?game=${primary.slug}" class="bento-card" data-slug="${primary.slug}" title="العب ${primary.title}">
          <img src="${primary.paths.cover}" alt="غلاف لعبة ${primary.title}" loading="eager" referrerpolicy="no-referrer">
          <div class="bento-overlay">
            <div class="card-kicker">
              <span>لعبة مميزة</span>
              <span aria-hidden="true">·</span>
              <span>${catLabel(primary.category)}</span>
              <span aria-hidden="true">·</span>
              <span class="tabular-nums">★ ${primary.rating}</span>
            </div>
            <h2 class="bento-title">${primary.title}</h2>
            <p class="bento-subtitle">${primary.tagline}</p>
            <span class="bento-play-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
              العب الآن
            </span>
          </div>
        </a>
        ${getPeekBtnHTML(primary)}
      </div>

      <div class="hero-bento-track">
        <div class="bento-slot bento-compact">
          <a href="play.html?game=${secondary1.slug}" class="bento-card" data-slug="${secondary1.slug}" title="العب ${secondary1.title}">
            <img src="${secondary1.paths.cover}" alt="غلاف لعبة ${secondary1.title}" loading="eager" referrerpolicy="no-referrer">
            <div class="bento-overlay">
              <span class="card-kicker">${catLabel(secondary1.category)} · ★ ${secondary1.rating}</span>
              <h3 class="bento-title">${secondary1.title}</h3>
              <p class="bento-subtitle">${secondary1.tagline}</p>
            </div>
          </a>
          ${getPeekBtnHTML(secondary1)}
        </div>

        <div class="bento-slot bento-compact">
          <a href="play.html?game=${secondary2.slug}" class="bento-card" data-slug="${secondary2.slug}" title="العب ${secondary2.title}">
            <img src="${secondary2.paths.cover}" alt="غلاف لعبة ${secondary2.title}" loading="eager" referrerpolicy="no-referrer">
            <div class="bento-overlay">
              <span class="card-kicker">${catLabel(secondary2.category)} · ★ ${secondary2.rating}</span>
              <h3 class="bento-title">${secondary2.title}</h3>
              <p class="bento-subtitle">${secondary2.tagline}</p>
            </div>
          </a>
          ${getPeekBtnHTML(secondary2)}
        </div>

        <div class="bento-slot bento-compact bento-wide">
          <a href="play.html?game=${secondary3.slug}" class="bento-card" data-slug="${secondary3.slug}" title="العب ${secondary3.title}">
            <img src="${secondary3.paths.cover}" alt="غلاف لعبة ${secondary3.title}" loading="eager" referrerpolicy="no-referrer">
            <div class="bento-overlay">
              <span class="card-kicker">${catLabel(secondary3.category)} · ★ ${secondary3.rating} · ${playsLabel(secondary3.plays)} تشغيل</span>
              <h3 class="bento-title">${secondary3.title}</h3>
              <p class="bento-subtitle">${secondary3.tagline}</p>
            </div>
          </a>
          ${getPeekBtnHTML(secondary3)}
        </div>
      </div>
    `;
  }

  function updateSoundButtonUI() {
    if (!btnToggleSound || !window.AppState) return;
    const enabled = AppState.isSoundEnabled();
    btnToggleSound.classList.toggle("is-muted", !enabled);
    btnToggleSound.setAttribute("aria-pressed", String(enabled));
    if (homeSoundLabel) {
      homeSoundLabel.textContent = enabled ? "المؤثرات" : "صامت";
    }
    if (homeSoundIcon) {
      homeSoundIcon.innerHTML = enabled
        ? `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>`
        : `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>`;
    }
  }

  function getBadgeIconSvg(iconName) {
    switch (iconName) {
      case "rocket":
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path></svg>`;
      case "flame":
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>`;
      case "crown":
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"></path></svg>`;
      case "star":
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
      case "heart":
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
      case "bolt":
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`;
      case "trophy":
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path></svg>`;
      default:
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path></svg>`;
    }
  }

  // 2. شريط التقدم والتحدي اليومي
  function renderEngagementUI() {
    if (!window.AppState) return;
    const stats = AppState.getEngagementStats();
    const daily = AppState.getDailyChallenge();

    if (statLevelValue && stats.levelInfo) {
      statLevelValue.textContent = `مستوى ${stats.levelInfo.level} · ${stats.levelInfo.xp} XP`;
      statLevelValue.classList.toggle("is-complete", stats.levelInfo.level >= 2);
    }

    if (statStreakValue) {
      statStreakValue.textContent = `${stats.currentStreak} ${stats.currentStreak === 1 ? "يوم" : "أيام"}`;
      statStreakValue.classList.toggle("is-complete", stats.currentStreak > 0);
    }

    if (statBadgesValue) {
      statBadgesValue.textContent = `${stats.unlockedCount}/${stats.totalAchievements}`;
      statBadgesValue.classList.toggle("is-complete", stats.unlockedCount > 0);
    }

    if (statDailyValue) {
      statDailyValue.textContent = stats.dailyCompleted ? "مكتمل اليوم" : "قيد الانتظار";
      statDailyValue.classList.toggle("is-complete", stats.dailyCompleted);
    }

    updateSoundButtonUI();

    if (dailyChallengeSpotlight && daily && daily.game) {
      const g = daily.game;
      const statusText = daily.completed ? "مكتمل اليوم" : "قيد الانتظار";
      const ctaText = daily.completed ? "العب التحدي مجددًا" : "اقبل التحدي";
      const streakLabel = `سلسلة ${stats.currentStreak} ${stats.currentStreak === 1 ? "يوم" : "أيام"}`;

      dailyChallengeSpotlight.innerHTML = `
        <a href="play.html?game=${g.slug}&challenge=daily" class="daily-challenge-media" title="اقبل التحدي اليومي: ${g.title}">
          <img src="${g.paths.cover}" alt="معاينة التحدي اليومي للعبة ${g.title}" loading="eager" referrerpolicy="no-referrer">
        </a>
        <div class="daily-challenge-body">
          <div class="daily-challenge-kicker">
            <strong>التحدي اليومي</strong>
            <span aria-hidden="true">·</span>
            <span>${daily.dateKey}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular-nums">${catLabel(g.category)}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular-nums">${streakLabel}</span>
          </div>
          <h2 class="daily-challenge-title">${g.title}</h2>
          <p class="daily-challenge-mission">${daily.mission}</p>
          <div class="daily-challenge-footer">
            <span class="daily-status-text ${daily.completed ? "completed" : ""}">
              ${daily.completed ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>` : ""}
              <span>الحالة: ${statusText}</span>
            </span>
            <a href="play.html?game=${g.slug}&challenge=daily" class="btn-daily-cta ${daily.completed ? "is-completed" : ""}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
              <span>${ctaText}</span>
            </a>
          </div>
        </div>
      `;
    }
  }

  // 3. نافذة إحصائياتي والشارات
  function renderStatsModal() {
    if (!window.AppState || !statsModalKpis || !statsWeekStrip || !statsGenreList || !statsRatedList) return;
    const stats = AppState.getEngagementStats();
    const badges = AppState.getAchievements();
    const last7 = AppState.getLast7Days();
    const playedSet = new Set(stats.playedSlugs);
    const lvl = stats.levelInfo;

    if (statsXpBanner && lvl) {
      statsXpBanner.innerHTML = `
        <div class="stats-xp-top">
          <span class="stats-xp-rank">المستوى ${lvl.level} · ${lvl.rankTitle}</span>
          <span class="stats-xp-total tabular-nums">${lvl.xp} XP</span>
        </div>
        <div class="stats-xp-track" role="progressbar" aria-valuenow="${lvl.progressPct}" aria-valuemin="0" aria-valuemax="100">
          <div class="stats-xp-fill" style="width:${lvl.progressPct}%"></div>
        </div>
        <span class="stats-xp-sub tabular-nums">يتبقى ${lvl.xpToNext} XP للمستوى ${lvl.level + 1} · تزداد تلقائيًا باللعب والتقييم وفتح الشارات</span>
      `;
    }

    statsModalKpis.innerHTML = `
      <div class="stats-kpi-item">
        <span class="stats-kpi-label">السلسلة الحالية</span>
        <span class="stats-kpi-value">${stats.currentStreak} ${stats.currentStreak === 1 ? "يوم" : "أيام"}</span>
      </div>
      <div class="stats-kpi-item">
        <span class="stats-kpi-label">أطول سلسلة</span>
        <span class="stats-kpi-value">${stats.longestStreak} ${stats.longestStreak === 1 ? "يوم" : "أيام"}</span>
      </div>
      <div class="stats-kpi-item">
        <span class="stats-kpi-label">الألعاب المستكشفة</span>
        <span class="stats-kpi-value">${stats.exploredCount}/${stats.totalGames}</span>
      </div>
      <div class="stats-kpi-item">
        <span class="stats-kpi-label">التحديات اليومية</span>
        <span class="stats-kpi-value">${stats.dailyChallengesWon}</span>
      </div>
    `;

    if (statsBadgesHeading) {
      const unlockedNum = badges.filter(b => b.unlocked).length;
      statsBadgesHeading.textContent = `الإنجازات والشارات (${unlockedNum}/${badges.length})`;
    }
    if (statsBadgesGrid) {
      statsBadgesGrid.innerHTML = badges.map(badge => `
        <div class="badge-card ${badge.unlocked ? "is-unlocked" : ""}">
          <div class="badge-icon-box">${getBadgeIconSvg(badge.icon)}</div>
          <div class="badge-meta">
            <span class="badge-title">${badge.title}</span>
            <span class="badge-desc">${badge.description}</span>
            <span class="badge-status-label tabular-nums">${badge.unlocked ? `مفتوحة · +${badge.xp} XP` : `مقفلة · +${badge.xp} XP`}</span>
          </div>
        </div>
      `).join("");
    }

    statsWeekStrip.innerHTML = last7.map(day => `
      <div class="stats-day-cell ${day.played ? "played" : ""}" aria-label="${day.dayShort} ${day.dayNumber}: ${day.played ? "تم اللعب" : "لم يُلعب"}">
        <span>${day.dayShort}</span>
        <span class="stats-day-num">${day.dayNumber}</span>
        <span class="stats-day-state">${day.played ? "تم اللعب" : (day.isToday ? "اليوم" : "—")}</span>
      </div>
    `).join("");

    const genres = GamesRegistry.getGenres();
    statsGenreList.innerHTML = genres.map(genre => {
      const gamesInGenre = GamesRegistry.getByCategory(genre.slug);
      const playedInGenre = gamesInGenre.filter(g => playedSet.has(g.slug)).length;
      const pct = gamesInGenre.length ? Math.round((playedInGenre / gamesInGenre.length) * 100) : 0;
      return `
        <div class="stats-genre-row">
          <div class="stats-genre-meta">
            <a href="/games/${genre.slug}" style="color:#FFFFFF; font-weight:600;">${genre.name}</a>
            <span>${playedInGenre}/${gamesInGenre.length} ملعوبة</span>
          </div>
          <div class="stats-genre-track">
            <div class="stats-genre-fill" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join("");

    const ratingEntries = Object.entries(stats.personalRatings || {})
      .map(([slug, score]) => ({ game: GamesRegistry.getBySlug(slug), score: Number(score) }))
      .filter(entry => entry.game && entry.score > 0)
      .sort((a, b) => b.score - a.score);

    if (ratingEntries.length === 0) {
      statsRatedList.innerHTML = `
        <p style="font-size: 0.84rem; color: var(--text-secondary);">
          لا توجد تقييمات شخصية محفوظة بعد. افتح أي لعبة وقيّمها من 1 إلى 5 نجوم لمتابعة مفضلتك هنا.
        </p>
      `;
    } else {
      statsRatedList.innerHTML = ratingEntries.map(({ game, score }) => `
        <a href="play.html?game=${game.slug}" class="stats-rated-item">
          <span style="font-weight: 600; color: #FFFFFF;">${game.title}</span>
          <span class="stats-rated-score">${"★".repeat(score)}${"☆".repeat(5 - score)} (${score}/5)</span>
        </a>
      `).join("");
    }
  }

  function openStatsModal() {
    if (!statsModalBackdrop) return;
    if (window.ArcadeAudio) ArcadeAudio.playClick();
    renderStatsModal();
    statsModalBackdrop.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (btnCloseStats) btnCloseStats.focus();
  }

  function closeStatsModal() {
    if (!statsModalBackdrop) return;
    if (window.ArcadeAudio) ArcadeAudio.playClick();
    statsModalBackdrop.classList.add("hidden");
    document.body.style.overflow = "";
    if (btnOpenStats) btnOpenStats.focus();
  }

  if (btnToggleSound && window.AppState) {
    btnToggleSound.addEventListener("click", () => {
      const enabled = AppState.toggleSound();
      showToast(enabled ? "تم تفعيل المؤثرات الصوتية" : "تم كتم المؤثرات الصوتية");
    });
  }
  if (btnOpenStats) {
    btnOpenStats.addEventListener("click", openStatsModal);
  }
  if (btnCloseStats) {
    btnCloseStats.addEventListener("click", closeStatsModal);
  }
  if (statsModalBackdrop) {
    statsModalBackdrop.addEventListener("click", (e) => {
      if (e.target === statsModalBackdrop) closeStatsModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && statsModalBackdrop && !statsModalBackdrop.classList.contains("hidden")) {
      closeStatsModal();
    }
  });

  // 4. مصانع بطاقات الألعاب
  function createPosterCardHTML(game) {
    return `
      <a href="play.html?game=${game.slug}" class="game-poster-card" data-slug="${game.slug}" title="العب ${game.title}">
        <img src="${game.paths.banner}" alt="ملصق لعبة ${game.title}" class="poster-art" loading="lazy" referrerpolicy="no-referrer">
        <div class="poster-overlay">
          <span class="poster-title">${game.title}</span>
          <div class="poster-meta tabular-nums">
            <span>${catLabel(game.category)}</span>
            <span aria-hidden="true">·</span>
            <span style="color:#FFD233;">★ ${game.rating}</span>
          </div>
        </div>
      </a>
    `;
  }

  function createCoverCardHTML(game) {
    const personalRatings = window.AppState ? AppState.getAllRatings() : {};
    const personal = personalRatings[game.slug];
    const ratingDisplay = personal ? `★ ${personal}/5 (تقييمك)` : `★ ${game.rating}`;
    return `
      <div class="game-card-slot">
        <a href="play.html?game=${game.slug}" class="game-cover-card" data-slug="${game.slug}" title="العب ${game.title}">
          <img src="${game.paths.cover}" alt="غلاف لعبة ${game.title}" class="cover-art" loading="lazy" referrerpolicy="no-referrer">
          <div class="cover-overlay">
            <div class="cover-card-header">
              <img src="${game.paths.icon}" alt="أيقونة ${game.title}" class="cover-card-icon" loading="lazy" referrerpolicy="no-referrer">
              <span class="cover-card-title">${game.title}</span>
            </div>
            <div class="cover-card-meta">
              <span class="cover-card-category">${catLabel(game.category)} · ${playsLabel(game.plays)}</span>
              <span class="cover-card-rating tabular-nums">${ratingDisplay}</span>
            </div>
          </div>
        </a>
        ${getPeekBtnHTML(game)}
      </div>
    `;
  }

  function createIconCardHTML(game) {
    return `
      <a href="play.html?game=${game.slug}" class="game-icon-card" data-slug="${game.slug}" title="العب ${game.title}">
        <img src="${game.paths.icon}" alt="أيقونة ${game.title}" loading="lazy" referrerpolicy="no-referrer">
        <span class="icon-card-title">${game.title}</span>
      </a>
    `;
  }

  // 5. عرض الرفوف الرئيسية
  function renderShelves() {
    const all = GamesRegistry.getAll();

    const trending = GamesRegistry.getTrending();
    if (trendingGrid) {
      trendingGrid.innerHTML = trending.map(createPosterCardHTML).join("");
    }
    if (trendingCounter) {
      trendingCounter.textContent = formatGamesCount(trending.length);
    }

    const actionGames = all.filter(g => g.category === "Action" || g.tags.includes("أكشن"));
    if (actionGrid) {
      actionGrid.innerHTML = actionGames.map(createCoverCardHTML).join("");
    }

    const arcadeGames = all.filter(g => g.category === "Arcade" || g.category === "Skill" || g.tags.includes("ثلاثي الأبعاد"));
    if (arcadeGrid) {
      arcadeGrid.innerHTML = arcadeGames.map(createIconCardHTML).join("");
    }

    const puzzleGames = all.filter(g => g.category === "Puzzle" || g.category === "Adventure" || g.tags.includes("ألغاز"));
    if (puzzleGrid) {
      puzzleGrid.innerHTML = puzzleGames.map(createCoverCardHTML).join("");
    }

    if (homeGuidesGrid && window.BLOG_ARTICLES) {
      const priorityIds = [
        "games-like-dinosaur-game-browser",
        "world-club-arcade-football-guide",
        "best-free-steam-games-low-end-pc"
      ];
      const guides = priorityIds
        .map(id => window.BLOG_ARTICLES.find(a => a.id === id))
        .filter(Boolean);

      homeGuidesGrid.innerHTML = guides.map(article => {
        const url = article.customUrl || `article.html?id=${article.id}`;
        return `
          <article class="blog-card">
            <a href="${url}" title="${article.title}">
              <img src="${article.banner}" alt="${article.title}" class="blog-card-thumb" loading="lazy" referrerpolicy="no-referrer">
            </a>
            <div class="blog-card-content">
              <div class="blog-card-meta">
                <span class="blog-card-cat">${article.category}</span>
                <span aria-hidden="true">·</span>
                <span>${article.readTime || "5 دقائق قراءة"}</span>
              </div>
              <h3 class="blog-card-title">
                <a href="${url}">${article.title}</a>
              </h3>
              <p class="blog-card-excerpt">${article.excerpt}</p>
              <div class="blog-card-actions">
                <a href="${url}" class="blog-read-link">اقرأ الدليل &larr;</a>
                ${article.gameSlug ? `<a href="play.html?game=${article.gameSlug}" class="blog-play-link">العب اللعبة</a>` : ""}
              </div>
            </div>
          </article>
        `;
      }).join("");
    }

    if (popularTagsStrip && GamesRegistry.getTags) {
      const tags = GamesRegistry.getTags();
      popularTagsStrip.innerHTML = tags.map(tag => {
        const count = GamesRegistry.getByTag(tag.slug).length;
        return `
          <a href="/tags/${tag.slug}" class="tag-hub-link">
            <span>#${tag.name}</span>
            <span class="tag-hub-count tabular-nums">${count}</span>
          </a>
        `;
      }).join("");
    }

    if (window.PreviewEngine) {
      window.PreviewEngine.refresh();
    }
  }

  // 6. رف "متابعة اللعب"
  function updateRecentShelf() {
    if (!recentShelf || !recentGrid) return;
    const recentSlugs = AppState.getRecentlyPlayed();
    if (recentSlugs.length === 0) {
      recentShelf.classList.add("hidden");
      return;
    }

    const recentGames = recentSlugs
      .map(slug => GamesRegistry.getBySlug(slug))
      .filter(Boolean);

    if (recentGames.length === 0) {
      recentShelf.classList.add("hidden");
      return;
    }

    recentShelf.classList.remove("hidden");
    recentCounter.textContent = formatGamesCount(recentGames.length);
    recentGrid.innerHTML = recentGames.map(createIconCardHTML).join("");
  }

  // 7. منطق الفلترة والبحث والترتيب
  const SORT_LABELS = {
    featured: "المميزة",
    rating: "الأعلى تقييمًا",
    plays: "الأكثر لعبًا",
    alpha: "أ – ي"
  };

  function updateSortButtonsUI() {
    if (!sortControlBar) return;
    sortControlBar.querySelectorAll("[data-sort]").forEach(btn => {
      const isMatch = btn.getAttribute("data-sort") === activeSort;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
  }

  function getSuggestedGames(searchQuery, categoryOrType, sortMode, personalRatings, limit = 8) {
    const all = GamesRegistry.getAll();
    const q = (searchQuery || "").trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);

    const scoreGame = (game) => {
      let score = 0;
      const title = (game.title || "").toLowerCase();
      const cat = (game.category || "").toLowerCase();
      const catAr = catLabel(game.category).toLowerCase();
      const tagline = (game.tagline || "").toLowerCase();
      const tags = (game.tags || []).map(t => String(t).toLowerCase());
      const haystack = `${title} ${cat} ${catAr} ${tags.join(" ")} ${tagline}`;

      for (const tok of tokens) {
        if (title.startsWith(tok)) score += 12;
        else if (title.includes(tok)) score += 8;
        if (tags.some(t => t.startsWith(tok) || t.includes(tok))) score += 6;
        if (cat.startsWith(tok) || cat.includes(tok) || catAr.includes(tok)) score += 5;
        if (tagline.includes(tok)) score += 3;

        if (tok.length >= 2) {
          for (let i = 0; i < tok.length - 1; i++) {
            const bi = tok.slice(i, i + 2);
            if (title.includes(bi)) score += 1.2;
            else if (haystack.includes(bi)) score += 0.5;
          }
        }
      }

      if (categoryOrType && categoryOrType !== "all" && categoryOrType !== "favorites" && categoryOrType !== "trending") {
        if (cat === categoryOrType.toLowerCase()) score += 4;
      }

      if (game.featured) score += 2.5;
      if (game.trending) score += 2;
      score += (Number(game.rating) || 4) * 0.5;
      return score;
    };

    const ranked = [...all]
      .map(game => ({ game, score: scoreGame(game) }))
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return GamesRegistry.parsePlays(b.game.plays) - GamesRegistry.parsePlays(a.game.plays);
      })
      .slice(0, limit)
      .map(entry => entry.game);

    return sortMode && sortMode !== "featured"
      ? GamesRegistry.sortGames(ranked, sortMode, personalRatings)
      : ranked;
  }

  function applyFilter(categoryOrType, searchQuery = "", sortMode = activeSort) {
    activeCategory = categoryOrType;
    activeSort = sortMode || "featured";
    const cleanSearch = (searchQuery || "").trim().toLowerCase();

    document.querySelectorAll("[data-category]").forEach(btn => {
      if (btn.classList.contains("footer-nav-link")) return;
      const btnCat = btn.getAttribute("data-category");
      if (btnCat && btnCat.toLowerCase() === categoryOrType.toLowerCase()) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });
    updateSortButtonsUI();

    if (categoryOrType === "all" && !cleanSearch && activeSort === "featured") {
      if (heroBentoGrid) heroBentoGrid.classList.remove("hidden");
      defaultHomeContent.classList.remove("hidden");
      filteredSection.classList.add("hidden");
      filterBanner.classList.add("hidden");
      return;
    }

    let games = GamesRegistry.getAll();

    if (categoryOrType === "trending") {
      games = GamesRegistry.getTrending();
    } else if (categoryOrType === "favorites") {
      const favSlugs = AppState.getFavorites();
      games = games.filter(g => favSlugs.includes(g.slug));
    } else if (categoryOrType !== "all") {
      games = games.filter(g => g.category.toLowerCase() === categoryOrType.toLowerCase());
    }

    if (cleanSearch) {
      games = games.filter(g =>
        g.title.toLowerCase().includes(cleanSearch) ||
        g.slug.toLowerCase().includes(cleanSearch) ||
        g.category.toLowerCase().includes(cleanSearch) ||
        catLabel(g.category).toLowerCase().includes(cleanSearch) ||
        g.tagline.toLowerCase().includes(cleanSearch) ||
        g.tags.some(t => t.toLowerCase().includes(cleanSearch))
      );
    }

    const personalRatings = window.AppState ? AppState.getAllRatings() : {};
    games = GamesRegistry.sortGames(games, activeSort, personalRatings);

    if (heroBentoGrid) heroBentoGrid.classList.add("hidden");
    defaultHomeContent.classList.add("hidden");
    filteredSection.classList.remove("hidden");
    filterBanner.classList.remove("hidden");

    if (games.length === 0 && cleanSearch) {
      const suggestedGames = getSuggestedGames(searchQuery, categoryOrType, activeSort, personalRatings, 8);
      let suggestedTitle = "ألعاب مقترحة قد تعجبك";
      if (activeSort !== "featured") {
        suggestedTitle = `${suggestedTitle} · ${SORT_LABELS[activeSort] || activeSort}`;
      }
      filterTitle.textContent = suggestedTitle;
      filterCounter.textContent = formatGamesCount(suggestedGames.length);
      filteredGrid.innerHTML = suggestedGames.map(createCoverCardHTML).join("");
      return;
    }

    let titleText = categoryOrType === "all" ? "جميع الألعاب" : `ألعاب ${catLabel(categoryOrType)}`;
    if (categoryOrType === "favorites") titleText = "المفضلة المحفوظة";
    if (categoryOrType === "trending") titleText = "الألعاب الرائجة والساخنة";
    if (cleanSearch) titleText = `نتائج البحث عن "${searchQuery}"`;
    if (activeSort !== "featured") {
      titleText = `${titleText} · ${SORT_LABELS[activeSort] || activeSort}`;
    }
    filterTitle.textContent = titleText;
    filterCounter.textContent = formatGamesCount(games.length);

    if (games.length === 0) {
      const suggestedGames = getSuggestedGames("", "all", activeSort, personalRatings, 8);
      filteredGrid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 12px 0 4px; color: var(--text-secondary); font-size: 0.92rem;">
          اضغط على زر المفضلة داخل أي لعبة لحفظها هنا. إليك بعض الألعاب الرائجة لتجربتها الآن:
        </div>
        ${suggestedGames.map(createCoverCardHTML).join("")}
      `;
    } else {
      filteredGrid.innerHTML = games.map(createCoverCardHTML).join("");
    }
  }

  window.resetHomeFilters = () => {
    if (searchInput) searchInput.value = "";
    if (searchClear) searchClear.classList.remove("active");
    applyFilter("all", "", "featured");
  };

  if (clearFilterBtn) {
    clearFilterBtn.addEventListener("click", window.resetHomeFilters);
  }

  if (sortControlBar) {
    sortControlBar.addEventListener("click", (e) => {
      const sortBtn = e.target.closest("[data-sort]");
      if (!sortBtn) return;
      if (window.ArcadeAudio) ArcadeAudio.playClick();
      const mode = sortBtn.getAttribute("data-sort") || "featured";
      applyFilter(activeCategory, searchInput ? searchInput.value : "", mode);
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const val = e.target.value;
      if (searchClear) {
        searchClear.classList.toggle("active", Boolean(val.trim()));
      }
      applyFilter(activeCategory, val, activeSort);
    });
  }

  if (searchClear) {
    searchClear.addEventListener("click", () => {
      if (window.ArcadeAudio) ArcadeAudio.playClick();
      searchInput.value = "";
      searchClear.classList.remove("active");
      applyFilter(activeCategory, "", activeSort);
    });
  }

  document.addEventListener("click", (e) => {
    const filterBtn = e.target.closest("[data-category]");
    if (filterBtn) {
      const cat = filterBtn.getAttribute("data-category");
      if (cat) {
        e.preventDefault();
        if (window.ArcadeAudio) ArcadeAudio.playClick();
        applyFilter(cat, searchInput ? searchInput.value : "", activeSort);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  });

  window.addEventListener("recent-updated", updateRecentShelf);
  window.addEventListener("sound-updated", updateSoundButtonUI);
  window.addEventListener("engagement-updated", () => {
    renderEngagementUI();
    if (statsModalBackdrop && !statsModalBackdrop.classList.contains("hidden")) {
      renderStatsModal();
    }
  });
  window.addEventListener("ratings-updated", () => {
    renderShelves();
    if (activeCategory !== "all" || (searchInput && searchInput.value.trim()) || activeSort !== "featured") {
      applyFilter(activeCategory, searchInput ? searchInput.value : "", activeSort);
    }
  });
  window.addEventListener("favorites-updated", () => {
    if (activeCategory === "favorites") {
      applyFilter("favorites", searchInput ? searchInput.value : "", activeSort);
    }
  });

  const urlParams = new URLSearchParams(window.location.search);
  const qParam = urlParams.get("q");
  const catParam = urlParams.get("cat");
  const sortParam = urlParams.get("sort");

  const btnHomeCopyShare = document.getElementById("btnHomeCopyShare");
  if (btnHomeCopyShare) {
    btnHomeCopyShare.addEventListener("click", () => {
      if (window.ArcadeAudio) ArcadeAudio.playClick();
      const shareUrl = "https://arabic.gravitygamez.fun/";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(() => {
          showToast("تم نسخ رابط البوابة إلى الحافظة", "copy");
        }).catch(() => {
          showToast("شارك الموقع: arabic.gravitygamez.fun", "info");
        });
      } else {
        showToast("شارك الموقع: arabic.gravitygamez.fun", "info");
      }
    });
  }

  const btnExportSyncCode = document.getElementById("btnExportSyncCode");
  const syncCodeDisplayWrap = document.getElementById("syncCodeDisplayWrap");
  const syncCodeOutput = document.getElementById("syncCodeOutput");
  const syncCodeInput = document.getElementById("syncCodeInput");
  const btnImportSyncCode = document.getElementById("btnImportSyncCode");

  if (btnExportSyncCode && window.AppState) {
    btnExportSyncCode.addEventListener("click", () => {
      if (window.ArcadeAudio) ArcadeAudio.playClick();
      const code = AppState.exportSyncCode();
      if (syncCodeOutput) syncCodeOutput.value = code;
      if (syncCodeDisplayWrap) syncCodeDisplayWrap.classList.remove("hidden");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(() => {
          showToast("تم نسخ رمز المزامنة!", "copy");
        }).catch(() => {
          showToast("تم إنشاء رمز المزامنة — انسخه من المربع", "info");
        });
      } else {
        showToast("تم إنشاء رمز المزامنة — انسخه من المربع", "info");
      }
    });
  }

  if (btnImportSyncCode && syncCodeInput && window.AppState) {
    btnImportSyncCode.addEventListener("click", () => {
      if (window.ArcadeAudio) ArcadeAudio.playClick();
      const raw = syncCodeInput.value.trim();
      if (!raw) {
        showToast("الصق رمز GGSYNC1 أولاً", "info");
        return;
      }
      try {
        const merged = AppState.importSyncCode(raw);
        syncCodeInput.value = "";
        renderEngagementUI();
        renderStatsModal();
        showToast(`تم دمج التقدم! المستوى ${merged.levelInfo.level} · ${merged.exploredCount} لعبة`, "success");
      } catch (err) {
        showToast(err && err.message ? err.message : "رمز مزامنة غير صالح", "info");
      }
    });
  }

  renderHeroBento();
  renderEngagementUI();
  renderShelves();
  updateRecentShelf();

  if (qParam && searchInput) {
    searchInput.value = qParam;
    if (searchClear) searchClear.classList.add("active");
    applyFilter("all", qParam, sortParam || "featured");
  } else if (catParam) {
    applyFilter(catParam, "", sortParam || "featured");
  } else if (sortParam && SORT_LABELS[sortParam]) {
    applyFilter("all", "", sortParam);
  }

  if (window.PreviewEngine) {
    window.PreviewEngine.refresh();
  }
});
