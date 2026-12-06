/**
 * Gravity Games — محرك المعاينات المتحركة ونافذة المعاينة السريعة
 * arabic.gravitygamez.fun
 */
(function () {
  const MAX_ACTIVE = 2;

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
    difficulty: "الصعوبة"
  };

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function isTouchPrimary() {
    return Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  }

  function getPreviewProfile(game) {
    if (!game) return "arcade-neon";
    const cat = String(game.category || "").toLowerCase();
    const tags = (game.tags || []).map((t) => String(t).toLowerCase());
    if (
      tags.includes("3d") ||
      tags.includes("ثلاثي الأبعاد") ||
      tags.includes("cyberpunk") ||
      tags.includes("سايبربانك") ||
      tags.includes("rhythm") ||
      tags.includes("إيقاع") ||
      cat === "arcade"
    ) {
      return "arcade-neon";
    }
    if (
      cat === "action" ||
      cat === "skill" ||
      tags.includes("rage") ||
      tags.includes("تحدي الأعصاب") ||
      tags.includes("platformer") ||
      tags.includes("منصات")
    ) {
      return "action-kinetic";
    }
    if (
      cat === "puzzle" ||
      tags.includes("strategy") ||
      tags.includes("استراتيجية") ||
      tags.includes("chess") ||
      tags.includes("شطرنج") ||
      tags.includes("merge") ||
      tags.includes("دمج")
    ) {
      return "puzzle-shimmer";
    }
    return "adventure-drift";
  }

  function createParticles(profile, width, height) {
    const count = profile === "puzzle-shimmer" ? 12 : 16;
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: profile === "action-kinetic" ? (Math.random() - 0.5) * 0.6 : (Math.random() - 0.5) * 0.45,
        vy: profile === "action-kinetic" ? -(0.65 + Math.random() * 1.1) : (Math.random() - 0.5) * 0.45,
        size: 1.5 + Math.random() * 2.6,
        alpha: 0.22 + Math.random() * 0.5,
        accent: i % 3 === 0,
        phase: Math.random() * Math.PI * 2
      });
    }
    return list;
  }

  function drawFrame(ctx, w, h, profile, particles, tick) {
    ctx.clearRect(0, 0, w, h);

    if (profile === "arcade-neon") {
      const sweepY = ((tick * 1.1) % (h + 40)) - 20;
      const grad = ctx.createLinearGradient(0, sweepY - 18, 0, sweepY + 18);
      grad.addColorStop(0, "rgba(115, 87, 255, 0)");
      grad.addColorStop(0.5, "rgba(184, 255, 54, 0.14)");
      grad.addColorStop(1, "rgba(115, 87, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, sweepY - 18, w, 36);
    } else if (profile === "puzzle-shimmer") {
      const sweepX = ((tick * 1.35) % (w + 120)) - 60;
      const grad = ctx.createLinearGradient(sweepX - 45, 0, sweepX + 45, h);
      grad.addColorStop(0, "rgba(255, 255, 255, 0)");
      grad.addColorStop(0.5, "rgba(115, 87, 255, 0.13)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.phase += 0.04;

      if (p.y < -6) p.y = h + 6;
      if (p.y > h + 6) p.y = -6;
      if (p.x < -6) p.x = w + 6;
      if (p.x > w + 6) p.x = -6;

      const pulseAlpha = Math.max(0.08, p.alpha * (0.65 + 0.35 * Math.sin(p.phase)));
      if (profile === "action-kinetic") {
        ctx.fillStyle = p.accent
          ? `rgba(184, 255, 54, ${pulseAlpha.toFixed(2)})`
          : `rgba(255, 118, 72, ${pulseAlpha.toFixed(2)})`;
        ctx.fillRect(p.x, p.y, p.size * 1.1, p.size * 2.2);
      } else if (profile === "puzzle-shimmer") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = p.accent
          ? `rgba(184, 255, 54, ${pulseAlpha.toFixed(2)})`
          : `rgba(148, 128, 255, ${pulseAlpha.toFixed(2)})`;
        ctx.fillRect(-p.size, -p.size, p.size * 2, p.size * 2);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.accent
          ? `rgba(184, 255, 54, ${pulseAlpha.toFixed(2)})`
          : `rgba(115, 87, 255, ${pulseAlpha.toFixed(2)})`;
        ctx.fill();
      }
    }
  }

  const PreviewEngine = {
    _activeMap: new Map(),
    _observer: null,
    _rafId: null,
    _tick: 0,
    _initialized: false,

    _getCardHost(el) {
      if (!el) return null;
      return el.querySelector(".game-cover-card, .game-poster-card, .bento-card") || el;
    },

    activate(targetEl, profileOverride = null) {
      if (!targetEl || prefersReducedMotion() || document.hidden) return;
      const host = this._getCardHost(targetEl);
      if (!host || this._activeMap.has(host)) return;

      if (this._activeMap.size >= MAX_ACTIVE) {
        const oldestKey = this._activeMap.keys().next().value;
        if (oldestKey) this.deactivate(oldestKey);
      }

      const slug = host.getAttribute("data-slug") || targetEl.getAttribute("data-slug") || "";
      const game = slug && window.GamesRegistry ? window.GamesRegistry.getBySlug(slug) : null;
      const profile = profileOverride || host.getAttribute("data-preview-profile") || getPreviewProfile(game);

      const rect = host.getBoundingClientRect();
      const width = Math.max(180, Math.round(rect.width || 300));
      const height = Math.max(100, Math.round(rect.height || 170));

      const canvas = document.createElement("canvas");
      canvas.className = "preview-fx-canvas";
      canvas.width = Math.min(480, width);
      canvas.height = Math.min(320, height);
      canvas.setAttribute("aria-hidden", "true");

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      host.classList.add("is-preview-active");
      host.appendChild(canvas);

      this._activeMap.set(host, {
        canvas,
        ctx,
        profile,
        particles: createParticles(profile, canvas.width, canvas.height)
      });

      this._ensureLoop();
    },

    deactivate(targetEl) {
      const host = this._getCardHost(targetEl) || targetEl;
      const entry = this._activeMap.get(host);
      if (!entry) return;
      if (entry.canvas && entry.canvas.parentNode) {
        entry.canvas.parentNode.removeChild(entry.canvas);
      }
      host.classList.remove("is-preview-active");
      this._activeMap.delete(host);

      if (this._activeMap.size === 0 && this._rafId !== null) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
    },

    deactivateAll() {
      Array.from(this._activeMap.keys()).forEach((host) => this.deactivate(host));
    },

    _ensureLoop() {
      if (this._rafId !== null || this._activeMap.size === 0) return;
      const step = () => {
        if (this._activeMap.size === 0 || document.hidden || prefersReducedMotion()) {
          this._rafId = null;
          return;
        }
        this._tick += 1;
        this._activeMap.forEach((entry) => {
          drawFrame(entry.ctx, entry.canvas.width, entry.canvas.height, entry.profile, entry.particles, this._tick);
        });
        this._rafId = requestAnimationFrame(step);
      };
      this._rafId = requestAnimationFrame(step);
    },

    _setupIntersectionObserver() {
      if (this._observer) {
        this._observer.disconnect();
        this._observer = null;
      }
      if (!isTouchPrimary() || prefersReducedMotion() || !("IntersectionObserver" in window)) return;

      this._observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.72) {
              this.activate(entry.target);
            } else {
              this.deactivate(entry.target);
            }
          });
        },
        { threshold: [0.2, 0.72] }
      );

      document
        .querySelectorAll(".posters-grid .game-poster-card, .hero-bento-grid .bento-card")
        .forEach((card) => {
          this._observer.observe(card);
        });
    },

    refresh() {
      this._setupIntersectionObserver();
    },

    init() {
      if (this._initialized) {
        this.refresh();
        return;
      }
      this._initialized = true;

      document.addEventListener(
        "pointerenter",
        (e) => {
          if (e.pointerType && e.pointerType !== "mouse") return;
          const card = e.target && e.target.closest
            ? e.target.closest(".game-card-slot, .bento-slot, .game-cover-card, .game-poster-card, .bento-card")
            : null;
          if (card) this.activate(card);
        },
        true
      );

      document.addEventListener(
        "pointerleave",
        (e) => {
          if (e.pointerType && e.pointerType !== "mouse") return;
          const card = e.target && e.target.closest
            ? e.target.closest(".game-card-slot, .bento-slot, .game-cover-card, .game-poster-card, .bento-card")
            : null;
          if (card && !card.contains(e.relatedTarget)) {
            this.deactivate(card);
          }
        },
        true
      );

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          this.deactivateAll();
        }
      });

      this.refresh();
    }
  };

  /**
   * وحدة التحكم بنافذة المعاينة السريعة
   */
  const QuickPeek = {
    _currentSlug: null,
    _lastTrigger: null,
    _initialized: false,

    _ensureMarkup() {
      if (document.getElementById("quickPeekBackdrop")) return;
      const wrapper = document.createElement("div");
      wrapper.innerHTML = `
        <div class="stats-sheet-backdrop hidden" id="quickPeekBackdrop" role="dialog" aria-modal="true" aria-labelledby="quickPeekTitle">
          <div class="stats-sheet quick-peek-sheet" id="quickPeekSheet">
            <div class="stats-sheet-handle" aria-hidden="true"></div>
            <div class="quick-peek-media" id="quickPeekMedia" data-preview-profile="arcade-neon">
              <img id="quickPeekCover" src="" alt="" class="quick-peek-cover">
              <button type="button" class="quick-peek-close-btn" id="btnCloseQuickPeek" aria-label="إغلاق المعاينة">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
              <div class="quick-peek-media-overlay">
                <span class="quick-peek-kicker tabular-nums" id="quickPeekKicker"></span>
                <h2 class="quick-peek-title" id="quickPeekTitle"></h2>
              </div>
            </div>
            <p class="quick-peek-tagline" id="quickPeekTagline"></p>
            <div class="quick-peek-controls-wrap">
              <h3 class="stats-section-heading" style="margin-bottom:6px;">عناصر التحكم</h3>
              <div class="quick-peek-controls" id="quickPeekControls"></div>
            </div>
            <div class="quick-peek-tags game-tags-line" id="quickPeekTags"></div>
            <div class="quick-peek-footer">
              <button type="button" class="quick-peek-fav-btn" id="quickPeekFavBtn" aria-pressed="false">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
                <span id="quickPeekFavLabel">حفظ</span>
              </button>
              <a href="#" class="quick-peek-guide-btn hidden" id="quickPeekGuideLink">دليل اللعب</a>
              <a href="#" class="quick-peek-play-btn" id="quickPeekPlayLink">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                <span>العب الآن</span>
              </a>
            </div>
          </div>
        </div>
      `;
      if (wrapper.firstElementChild) {
        document.body.appendChild(wrapper.firstElementChild);
      }
    },

    _syncFavUI() {
      const favBtn = document.getElementById("quickPeekFavBtn");
      const favLabel = document.getElementById("quickPeekFavLabel");
      if (!favBtn || !this._currentSlug || !window.AppState) return;
      const isFav = AppState.isFavorite(this._currentSlug);
      favBtn.classList.toggle("is-saved", isFav);
      favBtn.setAttribute("aria-pressed", String(isFav));
      if (favLabel) favLabel.textContent = isFav ? "محفوظة" : "حفظ";
    },

    open(slug, triggerEl = null) {
      if (!slug || !window.GamesRegistry) return;
      const game = GamesRegistry.getBySlug(slug);
      if (!game) return;

      this._ensureMarkup();
      this._currentSlug = slug;
      this._lastTrigger = triggerEl;

      const backdrop = document.getElementById("quickPeekBackdrop");
      const media = document.getElementById("quickPeekMedia");
      const cover = document.getElementById("quickPeekCover");
      const kicker = document.getElementById("quickPeekKicker");
      const title = document.getElementById("quickPeekTitle");
      const tagline = document.getElementById("quickPeekTagline");
      const controlsEl = document.getElementById("quickPeekControls");
      const tagsEl = document.getElementById("quickPeekTags");
      const guideLink = document.getElementById("quickPeekGuideLink");
      const playLink = document.getElementById("quickPeekPlayLink");

      const personalRating = window.AppState ? AppState.getRating(game.slug) : 0;
      const ratingStr = personalRating ? `★ ${personalRating}/5 (تقييمك)` : `★ ${game.rating}`;
      const catLabel = GamesRegistry.getCategoryLabel ? GamesRegistry.getCategoryLabel(game.category) : game.category;
      const playsLabel = GamesRegistry.formatPlays ? GamesRegistry.formatPlays(game.plays) : game.plays;
      const profile = getPreviewProfile(game);

      if (media) media.setAttribute("data-preview-profile", profile);
      if (cover) {
        cover.src = `/${game.paths.cover}`;
        cover.alt = `معاينة لعبة ${game.title}`;
      }
      if (kicker) kicker.textContent = `${catLabel} · ${ratingStr} · ${playsLabel} تشغيل`;
      if (title) title.textContent = game.title;
      if (tagline) tagline.textContent = game.tagline;
      if (playLink) playLink.href = `/play.html?game=${encodeURIComponent(game.slug)}`;

      if (controlsEl && game.controls) {
        const touchFirst = isTouchPrimary() || window.innerWidth <= 768;
        const entries = Object.entries(game.controls).sort(([a], [b]) => {
          if (!touchFirst) return 0;
          if (a === "mobile") return -1;
          if (b === "mobile") return 1;
          return 0;
        });
        controlsEl.innerHTML = entries
          .slice(0, 4)
          .map(([k, v]) => {
            const label = CONTROL_KEY_LABELS[k] || k;
            return `<div class="quick-peek-control-item"><strong>${label}</strong><span>${v}</span></div>`;
          })
          .join("");
      }

      if (tagsEl && Array.isArray(game.tags)) {
        tagsEl.innerHTML = game.tags
          .map((t) => {
            const meta = GamesRegistry.getTagByLabel ? GamesRegistry.getTagByLabel(t) : null;
            const href = meta ? `/tags/${meta.slug}` : `/index.html?q=${encodeURIComponent(t)}`;
            return `<a href="${href}">#${t}</a>`;
          })
          .join('<span aria-hidden="true">·</span>');
      }

      if (guideLink) {
        const articles = window.BLOG_ARTICLES || [];
        const matched = articles.find((a) => a.gameSlug === game.slug && !a.customUrl)
          || articles.find((a) => a.gameSlug === game.slug);
        if (matched) {
          guideLink.href = matched.customUrl ? `/${matched.customUrl}` : `/article.html?id=${encodeURIComponent(matched.id)}`;
          guideLink.classList.remove("hidden");
        } else {
          guideLink.classList.add("hidden");
        }
      }

      this._syncFavUI();
      backdrop.classList.remove("hidden");
      document.body.style.overflow = "hidden";

      if (window.ArcadeAudio) ArcadeAudio.playClick();
      if (media) PreviewEngine.activate(media, profile);

      const closeBtn = document.getElementById("btnCloseQuickPeek");
      if (closeBtn) closeBtn.focus();
    },

    close() {
      const backdrop = document.getElementById("quickPeekBackdrop");
      const media = document.getElementById("quickPeekMedia");
      if (!backdrop || backdrop.classList.contains("hidden")) return;

      if (media) PreviewEngine.deactivate(media);
      backdrop.classList.add("hidden");
      document.body.style.overflow = "";
      if (window.ArcadeAudio) ArcadeAudio.playClick();

      if (this._lastTrigger && typeof this._lastTrigger.focus === "function") {
        this._lastTrigger.focus();
      }
      this._currentSlug = null;
      this._lastTrigger = null;
    },

    init() {
      if (this._initialized) return;
      this._initialized = true;
      this._ensureMarkup();

      document.addEventListener("click", (e) => {
        const peekBtn = e.target.closest("[data-peek-slug]");
        if (peekBtn) {
          e.preventDefault();
          e.stopPropagation();
          this.open(peekBtn.getAttribute("data-peek-slug"), peekBtn);
          return;
        }

        if (e.target.closest("#btnCloseQuickPeek") || e.target.id === "quickPeekBackdrop") {
          this.close();
          return;
        }

        if (e.target.closest("#quickPeekFavBtn") && this._currentSlug && window.AppState) {
          const added = AppState.toggleFavorite(this._currentSlug);
          this._syncFavUI();
          if (window.showToast) {
            const game = window.GamesRegistry ? GamesRegistry.getBySlug(this._currentSlug) : null;
            const title = game ? game.title : this._currentSlug;
            showToast(added ? `تم حفظ "${title}" في المفضلة` : `تمت إزالة "${title}" من المفضلة`, added ? "heart" : "info");
          }
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          this.close();
        }
      });
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    PreviewEngine.init();
    QuickPeek.init();
  });

  window.PreviewEngine = PreviewEngine;
  window.QuickPeek = QuickPeek;
  window.getPreviewProfile = getPreviewProfile;
})();
