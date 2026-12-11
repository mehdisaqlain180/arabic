/**
 * Gravity Games — منطق صفحة اللعب المخصصة
 * arabic.gravitygamez.fun
 */

const CONTROL_KEY_LABELS = {
  mobile: "التحكم باللمس",
  movement: "الحركة",
  jump: "القفز",
  restart: "إعادة التشغيل",
  aim: "التصويب",
  shoot: "الإطلاق",
  twoPlayer: "طور لاعبين",
  boost: "التسريع",
  dash: "الاندفاع",
  attack: "الهجوم",
  flip: "قلب الجاذبية",
  slide: "الانزلاق",
  grapple: "الخطاف",
  release: "الإفلات",
  look: "الكاميرا",
  mine: "التعدين",
  build: "البناء",
  hotbar: "شريط الأدوات",
  interact: "التفاعل",
  sprint: "العدو السريع",
  pounce: "الانقضاض",
  camera: "الكاميرا",
  drag: "السحب",
  undo: "التراجع",
  drop: "الإسقاط",
  mode: "الوضع",
  spin: "الدوران",
  position: "الموضع",
  powerups: "التعزيزات",
  swap: "التبديل",
  roll: "رمي النرد",
  setup: "الإعداد",
  pour: "السكب",
  move: "التحرك",
  pause: "إيقاف مؤقت",
  slice: "التقطيع",
  combos: "الكومبو",
  place: "الوضع",
  difficulty: "الصعوبة",
  pass: "التمرير"
};

document.addEventListener("DOMContentLoaded", () => {
  if (window.AdManager) {
    AdManager.init();
    AdManager.renderSlot("adPlayerLeftSkyscraper", "playerLeftSkyscraper", "vertical");
    AdManager.renderSlot("adPlayerRightRectangle", "playerRightRectangle", "rectangle");
    AdManager.renderSlot("adPlayerBottomBanner", "playerBottomBanner", "horizontal");
  }

  if (AppState.getTheaterMode()) {
    document.body.classList.add("theater-mode");
    const theaterLabel = document.getElementById("theaterLabel");
    if (theaterLabel) theaterLabel.textContent = "الوضع القياسي";
  }

  const urlParams = new URLSearchParams(window.location.search);
  let gameSlug = urlParams.get("game");
  let currentGame = GamesRegistry.getBySlug(gameSlug);

  if (gameSlug && gameSlug.trim() && !currentGame) {
    window.location.replace("/404.html");
    return;
  }

  if (!currentGame) {
    currentGame = GamesRegistry.getAll()[0];
    gameSlug = currentGame.slug;
  }

  const playResult = AppState.recordPlay(currentGame.slug);
  const dailyChallenge = AppState.getDailyChallenge();
  const isDailyChallengeGame = Boolean(dailyChallenge && dailyChallenge.game && dailyChallenge.game.slug === currentGame.slug);
  let pendingPlayRewards = true;

  const catLabel = GamesRegistry.getCategoryLabel ? GamesRegistry.getCategoryLabel(currentGame.category) : currentGame.category;
  const playsLabel = GamesRegistry.formatPlays ? GamesRegistry.formatPlays(currentGame.plays) : currentGame.plays;

  // بيانات السيو الديناميكية وSchema.org
  const origin = window.location.origin;
  const canonicalUrl = `${origin}/play?game=${encodeURIComponent(currentGame.slug)}`;
  const coverAbsUrl = `${origin}/${currentGame.paths.cover}`;
  const pageTitle = `العب ${currentGame.title} مجانًا أونلاين | ألعاب جرافيتي`;

  document.title = pageTitle;
  const setMeta = (selector, attr, val) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, val);
  };
  const shortMetaDesc = `${currentGame.tagline} ${currentGame.description}`.replace(/\s+/g, " ").trim().slice(0, 158);
  setMeta('meta[name="description"]', "content", shortMetaDesc);
  setMeta('link[rel="canonical"]', "href", canonicalUrl);
  setMeta('meta[property="og:title"]', "content", pageTitle);
  setMeta('meta[property="og:description"]', "content", currentGame.tagline);
  setMeta('meta[property="og:url"]', "content", canonicalUrl);
  setMeta('meta[property="og:image"]', "content", coverAbsUrl);
  setMeta('meta[name="twitter:title"]', "content", pageTitle);
  setMeta('meta[name="twitter:description"]', "content", currentGame.tagline);
  setMeta('meta[name="twitter:image"]', "content", coverAbsUrl);

  const existingSchema = document.getElementById("dynamicGameSchema");
  if (!existingSchema) {
    const schemaScript = document.createElement("script");
    schemaScript.id = "dynamicGameSchema";
    schemaScript.type = "application/ld+json";
    schemaScript.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "VideoGame",
          "name": currentGame.title,
          "description": currentGame.description,
          "genre": catLabel,
          "inLanguage": "ar",
          "image": coverAbsUrl,
          "url": canonicalUrl,
          "applicationCategory": "Game",
          "operatingSystem": "متصفح الويب، iOS، Android، Windows، macOS",
          "playMode": "SinglePlayer",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": String(currentGame.rating),
            "bestRating": "5",
            "worstRating": "1",
            "ratingCount": "1250"
          }
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "ألعاب جرافيتي", "item": `${origin}/` },
            { "@type": "ListItem", "position": 2, "name": catLabel, "item": `${origin}/games/${encodeURIComponent(currentGame.category.toLowerCase())}` },
            { "@type": "ListItem", "position": 3, "name": currentGame.title, "item": canonicalUrl }
          ]
        }
      ]
    });
    document.head.appendChild(schemaScript);
  }

  // عناصر الواجهة
  const gameStageContainer = document.getElementById("gameStageContainer");
  const gameIframe = document.getElementById("gameIframe");
  const gameSplashOverlay = document.getElementById("gameSplashOverlay");
  const splashGameTitle = document.getElementById("splashGameTitle");
  const splashProgressBar = document.getElementById("splashProgressBar");
  const btnSkipSplash = document.getElementById("btnSkipSplash");

  const gameThumbIcon = document.getElementById("gameThumbIcon");
  const gameDisplayTitle = document.getElementById("gameDisplayTitle");
  const gameDisplayTagline = document.getElementById("gameDisplayTagline");
  const gameDescriptionText = document.getElementById("gameDescriptionText");
  const gameControlsGrid = document.getElementById("gameControlsGrid");
  const gameMetaLine = document.getElementById("gameMetaLine");
  const gameGuideLink = document.getElementById("gameGuideLink");
  const gameTagsContainer = document.getElementById("gameTagsContainer");

  const btnFullscreen = document.getElementById("btnFullscreen");
  const btnExitFullscreen = document.getElementById("btnExitFullscreen");
  const fullscreenLabel = document.getElementById("fullscreenLabel");
  const btnTheater = document.getElementById("btnTheater");
  const theaterLabel = document.getElementById("theaterLabel");
  const btnRestart = document.getElementById("btnRestart");
  const btnFavorite = document.getElementById("btnFavorite");
  const favIconSvg = document.getElementById("favIconSvg");
  const favLabel = document.getElementById("favLabel");
  const btnShare = document.getElementById("btnShare");
  const btnStageSound = document.getElementById("btnStageSound");
  const stageSoundIcon = document.getElementById("stageSoundIcon");
  const stageSoundLabel = document.getElementById("stageSoundLabel");
  const mobileRotateHint = document.getElementById("mobileRotateHint");
  const btnDismissRotate = document.getElementById("btnDismissRotate");

  const playerLeftList = document.getElementById("playerLeftList");
  const playerRightList = document.getElementById("playerRightList");
  const playerRelatedGrid = document.getElementById("playerRelatedGrid");
  const mobileQuickRail = document.getElementById("mobileQuickRail");
  const searchInput = document.getElementById("searchInput");

  // تعبئة بيانات اللعبة
  const splashGameIcon = document.getElementById("splashGameIcon");
  const splashControlHint = document.getElementById("splashControlHint");
  splashGameTitle.textContent = `جاري تحميل ${currentGame.title}...`;
  gameSplashOverlay.style.backgroundImage = `url("${currentGame.paths.cover}")`;
  if (splashGameIcon) {
    splashGameIcon.src = currentGame.paths.icon;
    splashGameIcon.alt = `أيقونة ${currentGame.title}`;
  }
  if (splashControlHint && currentGame.controls) {
    const touchDevice = window.innerWidth <= 768 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    const primaryHint = touchDevice && currentGame.controls.mobile
      ? currentGame.controls.mobile
      : (currentGame.controls.movement || currentGame.controls.jump || Object.values(currentGame.controls)[0]);
    if (primaryHint) {
      splashControlHint.innerHTML = `<span>${primaryHint}</span>`;
    }
  }
  gameDisplayTitle.textContent = currentGame.title;
  gameDisplayTagline.textContent = currentGame.tagline;
  gameThumbIcon.src = currentGame.paths.icon;
  gameThumbIcon.alt = `أيقونة ${currentGame.title}`;
  gameDescriptionText.textContent = currentGame.description;

  const gameDescriptionWrap = document.getElementById("gameDescriptionWrap");
  const btnReadMoreDesc = document.getElementById("btnReadMoreDesc");
  const readMoreLabel = document.getElementById("readMoreLabel");
  if (gameDescriptionWrap && btnReadMoreDesc) {
    gameDescriptionWrap.classList.add("is-collapsed");
    btnReadMoreDesc.setAttribute("aria-expanded", "false");
    if (readMoreLabel) readMoreLabel.textContent = "اقرأ المزيد";
    btnReadMoreDesc.classList.toggle("hidden", currentGame.description.length < 220);

    btnReadMoreDesc.addEventListener("click", () => {
      if (window.ArcadeAudio) ArcadeAudio.playClick();
      const willExpand = gameDescriptionWrap.classList.contains("is-collapsed");
      gameDescriptionWrap.classList.toggle("is-collapsed", !willExpand);
      btnReadMoreDesc.setAttribute("aria-expanded", String(willExpand));
      if (readMoreLabel) {
        readMoreLabel.textContent = willExpand ? "عرض أقل" : "اقرأ المزيد";
      }
    });
  }

  if (gameMetaLine) {
    const genreSlug = encodeURIComponent(currentGame.category.toLowerCase());
    const dailyTag = isDailyChallengeGame
      ? `<span aria-hidden="true">·</span><span style="color:var(--accent-action); font-weight:700;">تم إكمال التحدي اليومي</span>`
      : "";
    gameMetaLine.innerHTML = `
      <strong>★ ${currentGame.rating}</strong>
      <span aria-hidden="true">·</span>
      <a href="/games/${genreSlug}" style="color:#C2B8FF; font-weight:600;">${catLabel}</a>
      <span aria-hidden="true">·</span>
      <span class="tabular-nums">${playsLabel} تشغيل</span>
      ${dailyTag}
    `;
  }

  // التقييم التفاعلي بالنجوم
  const ratingWidget = document.getElementById("playerRatingWidget");
  const ratingStatusText = document.getElementById("ratingStatusText");
  const btnClearRating = document.getElementById("btnClearRating");

  function updateRatingUI(hoverVal = 0) {
    if (!ratingWidget) return;
    const saved = AppState.getRating(currentGame.slug);
    const activeVal = hoverVal || saved;

    ratingWidget.querySelectorAll(".rating-star-btn").forEach((btn) => {
      const starVal = Number(btn.getAttribute("data-rating"));
      btn.classList.toggle("is-selected", saved > 0 && starVal <= saved);
      btn.classList.toggle("is-hovered", hoverVal > 0 && starVal <= activeVal);
      btn.setAttribute("aria-pressed", String(saved === starVal));
    });

    if (ratingStatusText) {
      ratingStatusText.textContent = saved > 0 ? `تقييمك: ${saved}/5 ★` : "";
      ratingStatusText.classList.toggle("hidden", saved === 0);
    }
    if (btnClearRating) {
      btnClearRating.classList.toggle("hidden", saved === 0);
    }
  }

  if (ratingWidget) {
    updateRatingUI();
    ratingWidget.querySelectorAll(".rating-star-btn").forEach((btn) => {
      const val = Number(btn.getAttribute("data-rating"));
      btn.addEventListener("mouseenter", () => updateRatingUI(val));
      btn.addEventListener("mouseleave", () => updateRatingUI(0));
      btn.addEventListener("click", () => {
        AppState.setRating(currentGame.slug, val);
        updateRatingUI(0);
        showToast(`تم تقييم "${currentGame.title}" بـ ${val}/5 ★`, "success");
      });
    });

    if (btnClearRating) {
      btnClearRating.addEventListener("click", () => {
        AppState.clearRating(currentGame.slug);
        updateRatingUI(0);
        showToast(`تم مسح تقييم "${currentGame.title}"`);
      });
    }
  }

  if (gameGuideLink && window.BLOG_ARTICLES) {
    const matchedGuide = window.BLOG_ARTICLES.find(a => a.gameSlug === currentGame.slug && !a.customUrl)
      || window.BLOG_ARTICLES.find(a => a.gameSlug === currentGame.slug);
    if (matchedGuide) {
      gameGuideLink.href = matchedGuide.customUrl || `article.html?id=${matchedGuide.id}`;
      gameGuideLink.classList.remove("hidden");
    } else {
      gameGuideLink.classList.add("hidden");
    }
  }

  // عرض عناصر التحكم
  const controls = currentGame.controls;
  const isMobileViewport = window.innerWidth <= 768 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  const controlEntries = Object.entries(controls).sort(([a], [b]) => {
    if (!isMobileViewport) return 0;
    if (a === "mobile") return -1;
    if (b === "mobile") return 1;
    return 0;
  });
  let controlsHtml = "";
  for (const [key, value] of controlEntries) {
    const formattedKey = CONTROL_KEY_LABELS[key] || key;
    controlsHtml += `
      <div class="control-item-badge">
        <span class="control-key-label">${formattedKey}</span>
        <span class="control-key-desc">${value}</span>
      </div>
    `;
  }
  gameControlsGrid.innerHTML = controlsHtml;

  // الوسوم المرتبطة
  if (gameTagsContainer) {
    gameTagsContainer.innerHTML = currentGame.tags
      .map(t => {
        const tagMeta = GamesRegistry.getTagByLabel ? GamesRegistry.getTagByLabel(t) : null;
        const href = tagMeta ? `/tags/${tagMeta.slug}` : `/index.html?q=${encodeURIComponent(t)}`;
        return `<a href="${href}">#${t}</a>`;
      })
      .join('<span aria-hidden="true">·</span>');
  }

  // تنبيه تدوير الجوال
  if (mobileRotateHint) {
    try {
      if (sessionStorage.getItem("gravity_rotate_hint_dismissed") === "1") {
        mobileRotateHint.classList.add("is-dismissed");
      }
    } catch {
      // تجاهل قيود التخزين
    }
    if (btnDismissRotate) {
      btnDismissRotate.addEventListener("click", () => {
        mobileRotateHint.classList.add("is-dismissed");
        if (window.ArcadeAudio) ArcadeAudio.playClick();
        try {
          sessionStorage.setItem("gravity_rotate_hint_dismissed", "1");
        } catch {
          // تجاهل
        }
      });
    }
  }

  // زر المؤثرات الصوتية
  function updateStageSoundUI() {
    if (!btnStageSound || !window.AppState) return;
    const enabled = AppState.isSoundEnabled();
    btnStageSound.classList.toggle("is-muted", !enabled);
    btnStageSound.setAttribute("aria-pressed", String(enabled));
    if (stageSoundLabel) {
      stageSoundLabel.textContent = enabled ? "المؤثرات" : "صامت";
    }
    if (stageSoundIcon) {
      stageSoundIcon.innerHTML = enabled
        ? `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>`
        : `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>`;
    }
  }
  updateStageSoundUI();
  if (btnStageSound) {
    btnStageSound.addEventListener("click", () => {
      const enabled = AppState.toggleSound();
      showToast(enabled ? "تم تفعيل المؤثرات الصوتية" : "تم كتم المؤثرات الصوتية");
    });
  }
  window.addEventListener("sound-updated", updateStageSoundUI);

  // زر المفضلة
  function updateFavoriteButtonState() {
    const isFav = AppState.isFavorite(currentGame.slug);
    if (isFav) {
      btnFavorite.classList.add("active-favorite");
      favLabel.textContent = "محفوظة";
      favIconSvg.setAttribute("fill", "#FF6B78");
      favIconSvg.setAttribute("stroke", "#FF6B78");
    } else {
      btnFavorite.classList.remove("active-favorite");
      favLabel.textContent = "المفضلة";
      favIconSvg.setAttribute("fill", "none");
      favIconSvg.setAttribute("stroke", "currentColor");
    }
  }
  updateFavoriteButtonState();

  btnFavorite.addEventListener("click", () => {
    const added = AppState.toggleFavorite(currentGame.slug);
    updateFavoriteButtonState();
    showToast(
      added ? `تم حفظ "${currentGame.title}" في المفضلة` : `تمت إزالة "${currentGame.title}" من المفضلة`,
      added ? "heart" : "info"
    );
  });

  btnShare.addEventListener("click", async () => {
    if (window.ArcadeAudio) ArcadeAudio.playClick();
    const shareData = {
      title: currentGame.title,
      text: currentGame.tagline,
      url: window.location.href
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // البديل عبر الحافظة
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.location.href).then(() => {
        showToast("تم نسخ الرابط إلى الحافظة", "copy");
      }).catch(() => fallbackCopy(window.location.href));
    } else {
      fallbackCopy(window.location.href);
    }
  });

  function fallbackCopy(text) {
    const tempInput = document.createElement("input");
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
      document.execCommand("copy");
      showToast("تم نسخ الرابط إلى الحافظة", "copy");
    } catch {
      showToast("انسخ الرابط من شريط العنوان");
    }
    document.body.removeChild(tempInput);
  }

  function setImmersiveFullscreen(enabled) {
    document.body.classList.toggle("immersive-fullscreen", enabled);
    if (fullscreenLabel) {
      fullscreenLabel.textContent = enabled ? "خروج من ملء الشاشة" : "ملء الشاشة";
    }
  }

  async function enterFullscreen() {
    const isSmallOrTouch = window.innerWidth <= 900 || /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isSmallOrTouch) {
      setImmersiveFullscreen(true);
    }

    const reqFs = gameStageContainer.requestFullscreen
      || gameStageContainer.webkitRequestFullscreen
      || gameStageContainer.msRequestFullscreen;

    if (reqFs && !/iPad|iPhone|iPod/.test(navigator.userAgent)) {
      try {
        const result = reqFs.call(gameStageContainer);
        if (result && typeof result.catch === "function") {
          await result;
        }
      } catch {
        setImmersiveFullscreen(true);
      }
    } else if (!isSmallOrTouch) {
      setImmersiveFullscreen(true);
    }
  }

  async function exitAllFullscreen() {
    setImmersiveFullscreen(false);
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) {
      const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
      if (exitFs) {
        try {
          await exitFs.call(document);
        } catch {
          // تجاهل
        }
      }
    }
  }

  btnFullscreen.addEventListener("click", () => {
    if (window.ArcadeAudio) ArcadeAudio.playClick();
    const isActive = document.body.classList.contains("immersive-fullscreen") || Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    if (isActive) {
      exitAllFullscreen();
    } else {
      enterFullscreen();
    }
  });

  if (btnExitFullscreen) {
    btnExitFullscreen.addEventListener("click", () => {
      if (window.ArcadeAudio) ArcadeAudio.playClick();
      exitAllFullscreen();
    });
  }

  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && !document.body.classList.contains("immersive-fullscreen")) {
      if (fullscreenLabel) fullscreenLabel.textContent = "ملء الشاشة";
    } else if (document.fullscreenElement && fullscreenLabel) {
      fullscreenLabel.textContent = "خروج من ملء الشاشة";
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("immersive-fullscreen")) {
      exitAllFullscreen();
    }
  });

  btnTheater.addEventListener("click", () => {
    if (window.ArcadeAudio) ArcadeAudio.playClick();
    const newMode = !AppState.getTheaterMode();
    AppState.setTheaterMode(newMode);
    theaterLabel.textContent = newMode ? "الوضع القياسي" : "وضع المسرح";
    showToast(newMode ? "تم تفعيل وضع المسرح" : "تمت استعادة الوضع القياسي");
  });

  // شاشة التحميل السريعة قبل اللعب
  let splashTimer = null;
  let minSettlePassed = false;
  let iframeLoaded = false;

  function dismissSplash() {
    clearTimeout(splashTimer);
    gameSplashOverlay.classList.add("fade-out");
    if (pendingPlayRewards && playResult) {
      pendingPlayRewards = false;
      let delayMs = 0;

      if (playResult.newlyCompletedDaily) {
        const streak = playResult.stats ? playResult.stats.currentStreak : 1;
        if (window.ArcadeAudio) ArcadeAudio.playDailyWin();
        showToast(`أكملت التحدي اليومي! سلسلتك: ${streak} ${streak === 1 ? "يوم" : "أيام"}`, "success");
        delayMs += 500;
      }

      if (playResult.leveledUp && playResult.levelInfo) {
        setTimeout(() => {
          showToast(`ارتقيت! المستوى ${playResult.levelInfo.level} · ${playResult.levelInfo.rankTitle}`, "badge");
        }, delayMs);
        delayMs += 500;
      }

      if (playResult.newlyUnlocked && playResult.newlyUnlocked.length) {
        setTimeout(() => {
          if (window.ArcadeAudio) ArcadeAudio.playBadgeUnlock();
          playResult.newlyUnlocked.slice(0, 2).forEach((badge, idx) => {
            setTimeout(() => {
              showToast(`فتحت شارة: ${badge.title} (+${badge.xp} XP)`, "badge");
            }, idx * 450);
          });
        }, delayMs);
      }
    }
  }

  function triggerPreGameSplash() {
    if (window.BgMusic) BgMusic.pauseForGame();
    clearTimeout(splashTimer);
    minSettlePassed = false;
    iframeLoaded = false;

    gameSplashOverlay.classList.remove("fade-out");
    splashProgressBar.style.transition = "none";
    splashProgressBar.style.width = "0%";
    void splashProgressBar.offsetWidth;

    splashProgressBar.style.transition = "width 1.2s linear";
    splashProgressBar.style.width = "100%";

    gameIframe.src = currentGame.paths.game;

    setTimeout(() => {
      minSettlePassed = true;
      if (iframeLoaded) dismissSplash();
    }, 450);

    splashTimer = setTimeout(dismissSplash, 1400);
  }

  gameIframe.addEventListener("load", () => {
    if (window.BgMusic) BgMusic.pauseForGame();
    iframeLoaded = true;
    if (minSettlePassed) dismissSplash();
  });

  if (btnSkipSplash) {
    btnSkipSplash.addEventListener("click", () => {
      if (window.ArcadeAudio) ArcadeAudio.playClick();
      if (window.BgMusic) BgMusic.pauseForGame();
      dismissSplash();
    });
  }

  triggerPreGameSplash();

  btnRestart.addEventListener("click", () => {
    if (window.ArcadeAudio) ArcadeAudio.playClick();
    triggerPreGameSplash();
    showToast(`جاري إعادة تشغيل ${currentGame.title}...`);
  });

  // الأشرطة الجانبية والألعاب المقترحة
  function renderSidebars() {
    const all = GamesRegistry.getAll().filter(g => g.slug !== currentGame.slug);
    const leftGames = all.slice(0, 6);
    const rightGames = all.slice(6, 12);

    function createSidebarItem(g) {
      const gCat = GamesRegistry.getCategoryLabel ? GamesRegistry.getCategoryLabel(g.category) : g.category;
      return `
        <a href="play.html?game=${g.slug}" class="sidebar-game-item" title="العب ${g.title}">
          <img src="${g.paths.icon}" alt="${g.title}" class="sidebar-game-thumb" loading="lazy" referrerpolicy="no-referrer">
          <div class="sidebar-game-info">
            <span class="sidebar-game-name">${g.title}</span>
            <span class="sidebar-game-cat">${gCat} · ★ ${g.rating}</span>
          </div>
        </a>
      `;
    }

    if (playerLeftList) playerLeftList.innerHTML = leftGames.map(createSidebarItem).join("");
    if (playerRightList) playerRightList.innerHTML = rightGames.map(createSidebarItem).join("");

    const related = GamesRegistry.getRelated(currentGame.slug, 6);

    if (mobileQuickRail) {
      mobileQuickRail.innerHTML = related.map(g => `
        <a href="play.html?game=${g.slug}" class="mobile-quick-item" title="العب ${g.title}">
          <img src="${g.paths.icon}" alt="${g.title}" loading="lazy" referrerpolicy="no-referrer">
          <span>${g.title}</span>
        </a>
      `).join("");
    }

    if (playerRelatedGrid) {
      playerRelatedGrid.innerHTML = related.map(g => {
        const gCat = GamesRegistry.getCategoryLabel ? GamesRegistry.getCategoryLabel(g.category) : g.category;
        const gPlays = GamesRegistry.formatPlays ? GamesRegistry.formatPlays(g.plays) : g.plays;
        return `
        <div class="game-card-slot">
          <a href="play.html?game=${g.slug}" class="game-cover-card" data-slug="${g.slug}" title="العب ${g.title}">
            <img src="${g.paths.cover}" alt="غلاف لعبة ${g.title}" class="cover-art" loading="lazy" referrerpolicy="no-referrer">
            <div class="cover-overlay">
              <div class="cover-card-header">
                <img src="${g.paths.icon}" alt="أيقونة ${g.title}" class="cover-card-icon" loading="lazy" referrerpolicy="no-referrer">
                <span class="cover-card-title">${g.title}</span>
              </div>
              <div class="cover-card-meta">
                <span class="cover-card-category">${gCat} · ${gPlays}</span>
                <span class="cover-card-rating tabular-nums">★ ${g.rating}</span>
              </div>
            </div>
          </a>
          <button type="button" class="card-peek-btn" data-peek-slug="${g.slug}" title="معاينة سريعة لـ ${g.title}" aria-label="معاينة سريعة لـ ${g.title}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>
        </div>
      `;
      }).join("");
    }
    if (window.PreviewEngine) {
      window.PreviewEngine.refresh();
    }
  }
  renderSidebars();

  if (searchInput) {
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && searchInput.value.trim()) {
        window.location.href = `index.html?q=${encodeURIComponent(searchInput.value.trim())}`;
      }
    });
  }
});
