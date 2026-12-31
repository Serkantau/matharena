// Logique de l'application : navigation, défis, sauvegarde et statistiques.
(() => {
  "use strict";

  const STORAGE_KEY = "dailymath-state-v1";
  const THEME_KEY = "dailymath-theme";
  const EPOCH = new Date(2026, 0, 1);
  const THEMES = ["Combinatoire", "Géométrie", "Algèbre", "Arithmétique", "Logique / Probabilités"];
  const THEME_ICONS = {
    "Combinatoire": "🔀",
    "Géométrie": "📐",
    "Algèbre": "𝑥²",
    "Arithmétique": "➗",
    "Logique / Probabilités": "🎲"
  };
  const RUSH_LIMIT_MS = 3 * 60 * 1000;
  const MAX_LIVES = 5;
  const HINT_COST = 2;
  const STREAK_COIN_REWARDS = [
    { days: 3, coins: 1 },
    { days: 7, coins: 1 },
    { days: 14, coins: 1 },
    { days: 30, coins: 3 }
  ];
  const COMMUNITY_COIN_COOLDOWN_DAYS = 7;
  const COMMUNITY_SEEDS = [{
    id: "community-welcome",
    title: "Carré malin",
    theme: "Arithmétique",
    difficulty: 1,
    statement: "Combien vaut $12^2-11^2$ ?",
    answer: 23,
    hints: ["Utilise la différence de deux carrés.", "Factorise $a^2-b^2$.", "$(12-11)(12+11)=23$."],
    solution: "La différence de deux carrés donne $(12-11)(12+11)=1\\times23=23$.",
    status: "validated",
    votes: { like: 4, hard: 0, clear: 3 },
    voted: {}
  }];
  const LEADERBOARD_SEEDS = [
    { name: "EulerFan", elo: 1642, streak: 18, contributions: 7 },
    { name: "AdaLovelace", elo: 1588, streak: 12, contributions: 12 },
    { name: "GaussJunior", elo: 1510, streak: 26, contributions: 3 },
    { name: "Pythagore", elo: 1476, streak: 9, contributions: 5 },
    { name: "Noether", elo: 1418, streak: 15, contributions: 9 },
    { name: "Fibonacci", elo: 1364, streak: 7, contributions: 4 },
    { name: "Hypatie", elo: 1329, streak: 11, contributions: 8 },
    { name: "Archimede", elo: 1280, streak: 5, contributions: 2 },
    { name: "SophieG", elo: 1244, streak: 4, contributions: 6 },
    { name: "Turing", elo: 1198, streak: 2, contributions: 10 }
  ];
  const main = document.querySelector("#main-content");
  const toast = document.querySelector("#toast");
  let state;
  let currentPage = "home";
  let selectedDate = todayKey();
  let leaderboardMode = "elo";
  let archiveTheme = "all";
  let archiveDifficulty = "all";
  let practiceTheme = "";
  let practiceIndex = 0;
  let practiceSolved = false;
  let practiceFailed = false;
  let practiceLives = MAX_LIVES;
  let practiceHints = 0;
  let toastTimer;
  let rushTimer;
  let communityImageDraft = null;
  state = loadState();
  if (state.practiceRun) {
    practiceTheme = state.practiceRun.theme;
    practiceIndex = state.practiceRun.index;
    practiceLives = state.practiceRun.lives;
    practiceHints = state.practiceRun.hints;
    practiceSolved = state.practiceRun.solved;
    practiceFailed = state.practiceRun.failed;
  }

  function todayKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function emptyState() {
    return {
      days: {},
      profile: { elo: 1200 },
      customProblems: [],
      removedProblemIds: [],
      problemEdits: {},
      scheduledProblems: {},
      practiceStats: {},
      practiceRun: null,
      rushSessions: [],
      rushHistory: [],
      rushUsedIds: [],
      coins: 0,
      claimedStreakRewards: [],
      lastCommunityCoinDate: null,
      community: [{
        ...COMMUNITY_SEEDS[0],
        votes: { ...COMMUNITY_SEEDS[0].votes },
        voted: {}
      }]
    };
  }

  function loadState() {
    // La progression du mode invité reste enregistrée sur cet appareil.
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      const loaded = isRecord(saved) ? saved : {};
      loaded.days = isRecord(loaded.days) ? loaded.days : {};
      loaded.profile = isRecord(loaded.profile) ? loaded.profile : {};
      loaded.profile.elo = Number(loaded.profile.elo) || 1200;
      delete loaded.profile.plan;
      delete loaded.profile.userId;
      delete loaded.users;
      loaded.customProblems = Array.isArray(loaded.customProblems) ? loaded.customProblems : [];
      loaded.removedProblemIds = Array.isArray(loaded.removedProblemIds) ? loaded.removedProblemIds : [];
      loaded.problemEdits = isRecord(loaded.problemEdits) ? loaded.problemEdits : {};
      loaded.scheduledProblems = isRecord(loaded.scheduledProblems) ? loaded.scheduledProblems : {};
      loaded.practiceStats = isRecord(loaded.practiceStats) ? loaded.practiceStats : {};
      loaded.practiceRun = isRecord(loaded.practiceRun) && THEMES.includes(loaded.practiceRun.theme)
        ? {
          theme: loaded.practiceRun.theme,
          index: Number.isFinite(loaded.practiceRun.index) ? Math.max(0, Math.floor(loaded.practiceRun.index)) : 0,
          lives: Number.isFinite(loaded.practiceRun.lives) ? Math.max(0, Math.min(MAX_LIVES, loaded.practiceRun.lives)) : MAX_LIVES,
          hints: Number.isFinite(loaded.practiceRun.hints) ? Math.max(0, Math.min(3, loaded.practiceRun.hints)) : 0,
          solved: loaded.practiceRun.solved === true,
          failed: loaded.practiceRun.failed === true
        }
        : null;
      loaded.rushSessions = Array.isArray(loaded.rushSessions) ? loaded.rushSessions : [];
      loaded.rushHistory = Array.isArray(loaded.rushHistory) ? loaded.rushHistory : [];
      loaded.rushUsedIds = Array.isArray(loaded.rushUsedIds) ? loaded.rushUsedIds : [];
      loaded.rush = isRecord(loaded.rush) ? loaded.rush : null;
      if (loaded.rush) {
        if (loaded.rush.maxLives !== MAX_LIVES) loaded.rush.lives = MAX_LIVES;
        loaded.rush.maxLives = MAX_LIVES;
        loaded.rush.lives = Number.isFinite(loaded.rush.lives) ? Math.max(0, Math.min(MAX_LIVES, loaded.rush.lives)) : MAX_LIVES;
        loaded.rush.hintsUsed = Number.isFinite(loaded.rush.hintsUsed) ? Math.max(0, Math.min(3, loaded.rush.hintsUsed)) : 0;
      }
      const savedCoins = Number(loaded.coins);
      loaded.coins = Number.isFinite(savedCoins) ? Math.max(0, Math.floor(savedCoins)) : 0;
      loaded.claimedStreakRewards = Array.isArray(loaded.claimedStreakRewards) ? loaded.claimedStreakRewards : [];
      loaded.lastCommunityCoinDate = typeof loaded.lastCommunityCoinDate === "string" ? loaded.lastCommunityCoinDate : null;
      loaded.community = Array.isArray(loaded.community) ? loaded.community : [];
      if (!loaded.community.some(problem => problem.id === "community-welcome")) {
        loaded.community.unshift({ ...COMMUNITY_SEEDS[0], votes: { ...COMMUNITY_SEEDS[0].votes }, voted: {} });
      }
      return loaded;
    } catch (error) {
      console.error("Impossible de lire la progression enregistrée.", error);
      showToast("Les données locales sont illisibles. Une progression vierge a été chargée.");
      return emptyState();
    }
  }

  function saveState() {
    // Toutes les données du MVP sont regroupées dans un seul objet pour simplifier la migration.
    const headerCoins = document.querySelector("#header-coins");
    if (headerCoins) headerCoins.textContent = String(state.coins);
    try {
      const { plan, userId, ...profile } = state.profile;
      const { users, ...persistedState } = state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...persistedState, profile }));
    } catch (error) {
      console.error("Impossible d'enregistrer la progression.", error);
      showToast("La sauvegarde locale est indisponible sur cet appareil.");
    }
  }

  function dayNumber(dateKey) {
    // Le même jour donne toujours le même défi, même après fermeture du navigateur.
    const date = new Date(`${dateKey}T12:00:00`);
    return Math.max(0, Math.floor((date - EPOCH) / 86400000));
  }

  function allProblems() {
    return [
      ...PROBLEMS
        .filter(problem => !state.removedProblemIds.includes(problem.id))
        .map(problem => ({ ...problem, ...(state.problemEdits[problem.id] || {}) })),
      ...state.customProblems
    ];
  }

  function problemFor(dateKey) {
    const catalogue = allProblems();
    const scheduledId = state.scheduledProblems[dateKey];
    const savedId = state.days[dateKey]?.problemId;
    return catalogue.find(problem => problem.id === scheduledId) ||
      catalogue.find(problem => problem.id === savedId) ||
      catalogue[dayNumber(dateKey) % catalogue.length] ||
      PROBLEMS[0];
  }

  function dayRecord(dateKey) {
    const problem = problemFor(dateKey);
    if (!state.days[dateKey] || state.days[dateKey].problemId !== problem.id) {
      state.days[dateKey] = {
        problemId: problem.id,
        theme: problem.theme,
        attempts: 0,
        lives: MAX_LIVES,
        hints: 0,
        status: "untried",
        failReason: "",
        points: 0,
        training: dateKey !== todayKey()
      };
    }
    const record = state.days[dateKey];
    record.attempts = Number.isFinite(record.attempts) ? Math.max(0, record.attempts) : 0;
    record.hints = Number.isFinite(record.hints) ? Math.max(0, record.hints) : 0;
    if (!Number.isFinite(record.lives)) record.lives = Math.max(0, MAX_LIVES - record.attempts);
    record.lives = Math.max(0, Math.min(MAX_LIVES, record.lives));
    if (record.status === "failed" && !record.failReason) record.failReason = "abandoned";
    return record;
  }

  function currentUser() {
    return null;
  }

  function isAdmin() {
    return false;
  }

  function userName() {
    return "Invité";
  }

  function formatDate(dateKey, options = { weekday: "long", day: "numeric", month: "long" }) {
    return new Intl.DateTimeFormat("fr-FR", options).format(new Date(`${dateKey}T12:00:00`));
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function replaceParenthesizedMathCalls(text, pattern, render) {
    let result = "";
    let lastIndex = 0;
    let match;
    pattern.lastIndex = 0;
    while ((match = pattern.exec(text))) {
      let depth = 1;
      let closingIndex = pattern.lastIndex;
      while (closingIndex < text.length && depth > 0) {
        if (text[closingIndex] === "(") depth++;
        if (text[closingIndex] === ")") depth--;
        closingIndex++;
      }
      if (depth !== 0) continue;
      result += text.slice(lastIndex, match.index)
        + render(match, text.slice(pattern.lastIndex, closingIndex - 1));
      lastIndex = closingIndex;
      pattern.lastIndex = closingIndex;
    }
    return result + text.slice(lastIndex);
  }

  // Analyse récursivement les groupes pour combiner fractions, puissances et racines.
  function parseMathExpression(text, start = 0) {
    let index = start;
    const skipSpaces = () => {
      while (text[index] === " " || text[index] === "\t") index++;
    };
    const parsePrimary = () => {
      skipSpaces();
      const initialIndex = index;
      if (text[index] === "(") {
        index++;
        const inner = parseAdditive();
        skipSpaces();
        if (!inner || text[index] !== ")") {
          index = initialIndex;
          return null;
        }
        index++;
        return { latex: `\\left(${inner.latex}\\right)`, hasMath: inner.hasMath };
      }

      const call = /^(sqrt|[A-Za-z]+)[ \t]*\(/i.exec(text.slice(index));
      if (call) {
        index += call[0].length;
        const argument = parseAdditive();
        skipSpaces();
        if (!argument || text[index] !== ")") {
          index = initialIndex;
          return null;
        }
        index++;
        const name = call[1].toLowerCase();
        const latex = name === "sqrt"
          ? `\\sqrt{${argument.latex}}`
          : `${({ sin: "\\sin", cos: "\\cos", tan: "\\tan", ln: "\\ln", log: "\\log" })[name] || name}\\left(${argument.latex}\\right)`;
        return { latex, hasMath: true };
      }

      const number = /^\d+(?:[.,]\d+)?/.exec(text.slice(index));
      if (number) {
        index += number[0].length;
        return { latex: number[0], hasMath: false };
      }

      const variable = /^[A-Za-z]/.exec(text.slice(index));
      if (variable) {
        index++;
        return { latex: variable[0], hasMath: false };
      }
      return null;
    };
    const parsePower = () => {
      const base = parsePrimary();
      if (!base) return null;
      const beforeSpaces = index;
      skipSpaces();
      if (text[index] !== "^") {
        index = beforeSpaces;
        return base;
      }
      index++;
      const exponent = parseUnary();
      if (!exponent) return null;
      return { latex: `{${base.latex}}^{${exponent.latex}}`, hasMath: true };
    };
    const parseUnary = () => {
      skipSpaces();
      if (text[index] === "+" || text[index] === "-" || text[index] === "−") {
        const sign = text[index++] === "−" ? "-" : text[index - 1];
        const value = parseUnary();
        return value ? { latex: `${sign}${value.latex}`, hasMath: value.hasMath } : null;
      }
      return parsePower();
    };
    const parseMultiplicative = () => {
      let left = parseUnary();
      if (!left) return null;
      while (true) {
        const beforeSpaces = index;
        skipSpaces();
        const operator = text[index];
        if (operator !== "/" && operator !== "*" && operator !== "×" && operator !== "÷") {
          index = beforeSpaces;
          return left;
        }
        index++;
        const right = parseUnary();
        if (!right) return null;
        const latex = operator === "/"
          ? `\\frac{${left.latex}}{${right.latex}}`
          : `${left.latex}${operator === "*" ? "\\cdot" : operator === "×" ? "\\times" : "\\div"}${right.latex}`;
        left = { latex, hasMath: true };
      }
    };
    const parseAdditive = () => {
      let left = parseMultiplicative();
      if (!left) return null;
      while (true) {
        const beforeSpaces = index;
        skipSpaces();
        const operator = text[index];
        if (operator !== "+" && operator !== "-" && operator !== "−") {
          index = beforeSpaces;
          return left;
        }
        index++;
        const right = parseMultiplicative();
        if (!right) return null;
        left = {
          latex: `${left.latex}${operator === "−" ? "-" : operator}${right.latex}`,
          hasMath: true
        };
      }
    };

    const expression = parseAdditive();
    return expression ? { ...expression, end: index } : null;
  }

  function formatMathExpression(expression) {
    const text = String(expression).trim();
    const parsed = parseMathExpression(text);
    return parsed && parsed.end === text.length ? parsed.latex : text;
  }

  function formatInlineMath(text) {
    let result = "";
    let index = 0;
    while (index < text.length) {
      const isStart = /[A-Za-z0-9(+\-−]/.test(text[index]);
      const hasLeftBoundary = index === 0 || !/[A-Za-z0-9_]/.test(text[index - 1]);
      if (isStart && hasLeftBoundary) {
        const expression = parseMathExpression(text, index);
        const hasRightBoundary = expression && !/[A-Za-z0-9_]/.test(text[expression.end] || "");
        if (expression && expression.hasMath && hasRightBoundary) {
          result += `$${expression.latex}$`;
          index = expression.end;
          continue;
        }
      }
      result += text[index++];
    }
    return result;
  }

  function formatMathText(text) {
    const withLimits = replaceParenthesizedMathCalls(
      text,
      /\blim\s+([A-Za-z])\s*>\s*([A-Za-z0-9]+)\s*\(/gi,
      (match, term) => `$\\lim_{${match[1]}\\to ${match[2]}}\\left(${formatMathExpression(term)}\\right)$`
    );
    const protectedMath = /(\$\$[\s\S]*?\$\$|\$[^$\n]*\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\])/g;
    return withLimits.split(protectedMath).map((part, index) =>
      index % 2 === 0 ? formatInlineMath(part) : part
    ).join("");
  }

  function formatMathShorthand(value) {
    return formatMathText(String(value));
  }

  function mathTypeset() {
    if (typeof renderMathInElement === "function") {
      renderMathInElement(main, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true }
        ],
        throwOnError: false
      });
    }
  }

  function stars(level) {
    return `<span class="difficulty" aria-label="Difficulté ${level} sur 5">${"★".repeat(level)}${"☆".repeat(5 - level)}</span>`;
  }

  function render() {
    if (rushTimer) {
      clearInterval(rushTimer);
      rushTimer = null;
    }
    const activePage = currentPage === "practice" ? "categories" : currentPage;
    document.querySelectorAll(".nav-link[data-page]").forEach(button => {
      button.classList.toggle("active", button.dataset.page === activePage);
    });
    const user = currentUser();
    document.querySelector("#admin-nav").hidden = !isAdmin();
    document.querySelector("#sidebar-name").textContent = user ? userName(user) : "Invité";
    document.querySelector("#sidebar-role").textContent = user
      ? (isAdmin() ? "Administrateur" : user.emailVerified ? "Email confirmé" : "Email à confirmer")
      : "Invité";
    document.querySelector("#sidebar-avatar").textContent = user ? userName(user).slice(0, 1).toUpperCase() : "?";
    document.querySelector("#header-role-badge").hidden = !isAdmin();
    document.querySelector("#header-role-badge").textContent = isAdmin() ? "ADMIN" : "";
    document.querySelector("#header-streak").textContent = currentStreak();
    document.querySelector("#header-coins").textContent = state.coins;
    document.querySelector("#header-elo").textContent = state.profile.elo;
    document.querySelector("#topbar-date").textContent = currentPage === "today"
      ? formatDate(selectedDate)
      : currentPage === "home" ? "Ton arène, tes règles" : "Entraîne-toi à ton rythme";
    if (currentPage === "home") renderHome();
    else if (currentPage === "today") renderChallenge(selectedDate);
    else if (currentPage === "archive") renderArchive();
    else if (currentPage === "profile") renderProfile();
    else if (currentPage === "rush") renderRush();
    else if (currentPage === "leaderboard") renderLeaderboard();
    else if (currentPage === "community") renderCommunity();
    else if (currentPage === "pro") renderPro();
    else if (currentPage === "categories") renderCategories();
    else if (currentPage === "practice") renderCategoryPractice();
    else if (currentPage === "admin" && isAdmin()) renderAdmin();
    else renderHome();
    main.focus({ preventScroll: true });
  }

  function categoryMetrics(theme) {
    const records = Object.values(state.days).filter(record => record.theme === theme);
    const dailySolved = records.filter(record => record.status === "solved").length;
    const dailyAttempts = records.reduce((sum, record) => sum + (record.attempts || 0), 0);
    const practice = state.practiceStats[theme] || { attempts: 0, solved: 0 };
    const rush = state.rushHistory.flatMap(session => session.results || []).filter(result => result.theme === theme);
    const solved = dailySolved + practice.solved + rush.filter(result => result.correct).length;
    const attempts = dailyAttempts + practice.attempts + rush.length;
    return {
      count: allProblems().filter(problem => problem.theme === theme).length,
      solved,
      attempts,
      rate: attempts ? Math.round((solved / attempts) * 100) : 0
    };
  }

  function renderHome() {
    const dateKey = todayKey();
    const problem = problemFor(dateKey);
    const record = state.days[dateKey];
    const user = currentUser();
    const winsToday = record?.status === "solved" ? 1 : 0;
    const shortcuts = THEMES.slice(0, 3).map(theme => {
      const metric = categoryMetrics(theme);
      return `<button class="category-shortcut" data-home-theme="${escapeHtml(theme)}"><span>${THEME_ICONS[theme]}</span><strong>${escapeHtml(theme)}</strong><small>${metric.solved} résolu${metric.solved > 1 ? "s" : ""}</small></button>`;
    }).join("");
    main.innerHTML = `<section class="hero">
      <div class="eyebrow">${user ? `Bienvenue dans l'arène, ${escapeHtml(userName(user))}` : "Prêt·e pour un nouveau défi ?"}</div>
      <h1>Entraîne ton esprit.</h1>
      <p class="hero-subtitle">Un défi par jour. Une course contre le chrono. Des maths à ta façon.</p>
    </section>
    <div class="dashboard-grid">
      <div class="dashboard-main-column">
        <article class="dashboard-card dashboard-daily">
          <div class="dashboard-title-row"><h2>Problème du Jour</h2><span class="challenge-day">${escapeHtml(formatDate(dateKey))}</span></div>
          <div class="daily-preview">
            <div class="badge-row" style="margin-top:17px"><span class="pill">${escapeHtml(problem.theme)}</span>${stars(problem.difficulty)}</div>
            <h2 class="challenge-title">${escapeHtml(problem.title)}</h2>
            <div class="statement">${escapeHtml(problem.statement)}</div>
            <button class="primary-button" data-home-action="today">${record?.status === "solved" ? "Revoir le défi" : "Ouvrir le défi"} <span aria-hidden="true">→</span></button>
          </div>
        </article>
        <section>
          <div class="dashboard-section-heading"><h2>Choisis ton terrain</h2><button class="text-button" data-home-action="categories">Toutes les catégories →</button></div>
          <div class="category-shortcuts">${shortcuts}</div>
        </section>
      </div>
      <aside class="dashboard-side-column">
        <section><div class="dashboard-section-heading"><h2>Ta progression</h2><button class="text-button" data-home-action="profile">Détails →</button></div>
          <div class="dashboard-stats">
            <div class="stat-card"><div class="stat-value gold">${state.profile.elo}</div><div class="stat-label">Elo Rush</div></div>
            <div class="stat-card"><div class="stat-value">${currentStreak()} 🔥</div><div class="stat-label">Streak actuel</div></div>
            <div class="stat-card"><div class="stat-value">${winsToday}</div><div class="stat-label">Victoires du jour</div></div>
            <div class="stat-card"><div class="stat-value">${resolvedRecords().length}</div><div class="stat-label">Défis résolus</div></div>
          </div>
        </section>
        <section class="dashboard-card"><div class="dashboard-section-heading"><h2>Accès rapide</h2></div>
          <div class="quick-actions">
            <button class="quick-action" data-home-action="rush"><span class="quick-action-icon">⚡</span><span class="quick-action-copy"><strong>Lancer un Rush</strong><small>3 minutes · ${MAX_LIVES} vies · Elo en jeu</small></span><span class="profile-arrow">›</span></button>
            <button class="quick-action" data-home-action="categories"><span class="quick-action-icon">▦</span><span class="quick-action-copy"><strong>Choisir une catégorie</strong><small>Entraîne-toi sur ton thème préféré</small></span><span class="profile-arrow">›</span></button>
          </div>
        </section>
      </aside>
    </div>`;
    main.querySelectorAll("[data-home-action]").forEach(button => button.addEventListener("click", () => {
      const action = button.dataset.homeAction;
      if (action === "today") { selectedDate = todayKey(); currentPage = "today"; }
      else if (action === "categories") currentPage = "categories";
      else if (action === "profile") currentPage = "profile";
      else if (action === "rush") currentPage = "rush";
      render();
    }));
    main.querySelectorAll("[data-home-theme]").forEach(button => button.addEventListener("click", () => startPractice(button.dataset.homeTheme)));
    mathTypeset();
  }

  function renderCategories() {
    const cards = THEMES.map(theme => {
      const metric = categoryMetrics(theme);
      return `<article class="category-card">
        <div class="category-card-top"><span class="category-icon">${THEME_ICONS[theme]}</span><span class="pill neutral">${metric.count} défi${metric.count === 1 ? "" : "s"}</span></div>
        <h2>${escapeHtml(theme)}</h2><p>${metric.count ? "Découvre des problèmes sélectionnés pour aiguiser tes réflexes." : "Aucun problème disponible pour le moment."}</p>
        <div class="category-metrics"><span><strong>${metric.solved}</strong> résolu${metric.solved > 1 ? "s" : ""}</span><span><strong>${metric.rate}%</strong> réussite</span><span><strong>${metric.attempts}</strong> essais</span></div>
        <div class="category-actions"><button class="primary-button" data-practice-theme="${escapeHtml(theme)}" ${metric.count ? "" : "disabled"}>S'entraîner</button><button class="secondary-button" data-rush-category="${escapeHtml(theme)}" ${metric.count ? "" : "disabled"}>Rush ciblé</button></div>
      </article>`;
    }).join("");
    main.innerHTML = `<section class="page-heading"><div class="eyebrow">Entraînement ciblé</div><h1>Choisis une catégorie</h1><p>Progresse à ton rythme, mesure tes résultats et lance un Rush ciblé.</p></section>
      <div class="category-grid">${cards}</div>`;
    main.querySelectorAll("[data-practice-theme]").forEach(button => button.addEventListener("click", () => startPractice(button.dataset.practiceTheme)));
    main.querySelectorAll("[data-rush-category]").forEach(button => button.addEventListener("click", () => startRush(button.dataset.rushCategory)));
  }

  function startPractice(theme) {
    if (!state.practiceRun || state.practiceRun.theme !== theme) {
      practiceTheme = theme;
      practiceIndex = 0;
      practiceSolved = false;
      practiceFailed = false;
      practiceLives = MAX_LIVES;
      practiceHints = 0;
      savePracticeRun();
    }
    currentPage = "practice";
    render();
  }

  function savePracticeRun() {
    state.practiceRun = {
      theme: practiceTheme,
      index: practiceIndex,
      lives: practiceLives,
      hints: practiceHints,
      solved: practiceSolved,
      failed: practiceFailed
    };
    saveState();
  }

  function renderCategoryPractice() {
    const problems = allProblems().filter(problem => problem.theme === practiceTheme);
    if (!problems.length) {
      currentPage = "categories";
      renderCategories();
      return;
    }
    const problem = problems[practiceIndex % problems.length];
    const stats = state.practiceStats[practiceTheme] || { attempts: 0, solved: 0 };
    const practiceFinished = practiceSolved || practiceFailed;
    main.innerHTML = `<section class="page-heading"><button class="text-button" data-practice-back>← Toutes les catégories</button><div class="eyebrow">${THEME_ICONS[practiceTheme]} Entraînement ciblé</div><h1>${escapeHtml(practiceTheme)}</h1><p>Problème ${practiceIndex % problems.length + 1} sur ${problems.length} · ${stats.solved} résolu${stats.solved > 1 ? "s" : ""}</p></section>
      <article class="challenge-card${practiceSolved ? " win" : ""}">
        <div class="challenge-topline"><span class="pill">${escapeHtml(problem.theme)}</span>${stars(problem.difficulty)}</div>
        <h2 class="challenge-title">${escapeHtml(problem.title)}</h2><div class="statement">${escapeHtml(problem.statement)}</div>
        ${problem.widget ? renderWidget(problem.widget, {}) : ""}
        <form id="practice-form" novalidate><label class="form-label" for="practice-answer">Ta réponse</label><div class="answer-row"><input id="practice-answer" class="answer-input" inputmode="decimal" autocomplete="off" placeholder="Nombre, décimal ou fraction" ${practiceFinished ? "disabled" : ""}><button class="primary-button" type="submit" ${practiceFinished ? "disabled" : ""}>Valider</button></div><p id="practice-feedback" class="feedback" aria-live="polite"></p>
          <div class="below-form"><span class="hint-count"><span id="practice-life-hearts" class="rush-lives">${"♥ ".repeat(practiceLives)}${"♡ ".repeat(MAX_LIVES - practiceLives)}</span><span id="practice-life-count">${practiceLives}/${MAX_LIVES} vies restantes</span></span></div>
        </form>
        <section class="hint-section"><div class="hint-heading"><strong>🪙 Bonus indices</strong><span class="hint-count">${practiceHints}/3 · ${HINT_COST} pièces par indice</span></div>
          ${practiceHints ? `<ol class="hint-list">${problem.hints.slice(0, practiceHints).map((hint, index) => `<li class="hint-item"><span class="hint-label">Indice ${index + 1} :</span>${escapeHtml(hint)}</li>`).join("")}</ol>` : ""}
          ${!practiceFinished && practiceHints < problem.hints.length ? `<button class="text-button" data-practice-hint>Acheter l'indice ${practiceHints + 1} · ${HINT_COST} pièces (solde : ${state.coins}) →</button>` : ""}
        </section>
        ${practiceFinished ? `<section class="solution-box"><h3>${practiceSolved ? "✓ Bonne réponse !" : "Vies épuisées — voici la correction"}</h3>${problem.solution.map((step, index) => `<p class="solution-step"><span class="step-number">${index + 1}</span><span>${escapeHtml(step)}</span></p>`).join("")}<button class="primary-button" data-practice-next>Prochain problème →</button></section>` : ""}
      </article>`;
    mathTypeset();
    if (problem.widget) bindWidget(problem.widget, {});
    document.querySelector("#practice-form").addEventListener("submit", event => {
      event.preventDefault();
      const input = document.querySelector("#practice-answer");
      const feedback = document.querySelector("#practice-feedback");
      try {
        const answer = parseExpression(input.value);
        state.practiceStats[practiceTheme] = state.practiceStats[practiceTheme] || { attempts: 0, solved: 0 };
        state.practiceStats[practiceTheme].attempts++;
        if (Math.abs(answer - problem.answer.value) <= problem.answer.tolerance) {
          state.practiceStats[practiceTheme].solved++;
          practiceSolved = true;
          savePracticeRun();
          renderCategoryPractice();
        } else {
          practiceLives--;
          if (practiceLives <= 0) {
            practiceLives = 0;
            practiceFailed = true;
            savePracticeRun();
            renderCategoryPractice();
            return;
          }
          savePracticeRun();
          feedback.textContent = "Pas encore. Reprends les données de l'énoncé et réessaie.";
          feedback.className = "feedback encourage";
          input.setAttribute("aria-invalid", "true");
          document.querySelector("#practice-life-hearts").textContent = `${"♥ ".repeat(practiceLives)}${"♡ ".repeat(MAX_LIVES - practiceLives)}`;
          document.querySelector("#practice-life-count").textContent = `${practiceLives}/${MAX_LIVES} vies restantes`;
        }
      } catch (error) {
        feedback.textContent = error.message;
      }
    });
    const back = main.querySelector("[data-practice-back]");
    if (back) back.addEventListener("click", () => { currentPage = "categories"; render(); });
    const next = main.querySelector("[data-practice-next]");
    if (next) next.addEventListener("click", () => {
      practiceIndex++;
      practiceSolved = false;
      practiceFailed = false;
      practiceLives = MAX_LIVES;
      practiceHints = 0;
      savePracticeRun();
      renderCategoryPractice();
    });
    const buyHint = main.querySelector("[data-practice-hint]");
    if (buyHint) buyHint.addEventListener("click", () => {
      if (!spendCoins(HINT_COST)) return;
      practiceHints++;
      savePracticeRun();
      renderCategoryPractice();
      showToast("Indice débloqué pour 2 pièces.");
    });
  }

  function renderChallenge(dateKey) {
    const problem = problemFor(dateKey);
    const record = dayRecord(dateKey);
    const isToday = dateKey === todayKey();
    const isSolved = record.status === "solved";
    const isFailed = record.status === "failed";
    const statusBanner = isSolved
      ? `<div class="status-banner success">Défi résolu ${isToday ? "— bravo !" : "— bien joué !"} ${record.training ? "Entraînement : aucun point ni jour de série ajouté." : `Tu as gagné ${record.points} points.`}</div>`
      : isFailed
        ? `<div class="status-banner muted">${record.failReason === "lives" ? `Tu as épuisé tes ${MAX_LIVES} vies.` : "Ce défi a été abandonné."} Tu peux toujours revoir la correction.</div>`
        : !isToday
          ? `<div class="status-banner muted">Mode entraînement — ta progression d'aujourd'hui n'est pas affectée.</div>`
          : "";

    main.innerHTML = `
      <section class="hero">
        <div class="eyebrow">${isToday ? "Ton rendez-vous quotidien" : "Un défi des archives"}</div>
        <h1>${isToday ? "Le défi du jour" : "À toi de jouer"}</h1>
        <p class="hero-subtitle">${escapeHtml(formatDate(dateKey))}${!isToday ? ` · <button class="text-button" data-action="back-today">Revenir à aujourd'hui</button>` : ""}</p>
      </section>
      <article class="challenge-card${isSolved ? " win" : ""}">
        ${statusBanner}
        <div class="challenge-topline">
          <span class="challenge-day">DÉFI #${dayNumber(dateKey) + 1}</span>
          <div class="badge-row"><span class="pill">${escapeHtml(problem.theme)}</span>${stars(problem.difficulty)}</div>
        </div>
        <h2 class="challenge-title">${escapeHtml(problem.title)}</h2>
        <div class="statement">${escapeHtml(problem.statement)}</div>
        ${problem.widget ? renderWidget(problem.widget, record) : ""}
        ${isSolved || isFailed ? "" : `
          <form id="answer-form" novalidate>
            <label class="form-label" for="answer-input">Ta réponse</label>
            <div class="answer-row">
              <input id="answer-input" class="answer-input" name="answer" autocomplete="off" inputmode="decimal" placeholder="Ex. 12, 3/4 ou 2*(5+1)" aria-describedby="answer-feedback" ${record.status === "solved" ? "disabled" : ""}>
              <button class="primary-button" type="submit">Valider</button>
            </div>
            <p class="feedback" id="answer-feedback" aria-live="polite"></p>
            <div class="below-form">
              <span class="hint-count">Essais : <strong id="attempt-count">${record.attempts}</strong> · <span id="daily-life-hearts" class="rush-lives">${"♥ ".repeat(record.lives)}${"♡ ".repeat(MAX_LIVES - record.lives)}</span> <span id="daily-life-count">${record.lives}/${MAX_LIVES} vies</span></span>
              <button class="text-button" type="button" data-action="give-up">Abandonner et voir la solution</button>
            </div>
          </form>
        `}
        <section class="hint-section" aria-label="Indices">
          <div class="hint-heading"><strong>💡 Indices progressifs</strong><span class="hint-count">${record.hints}/3 utilisés</span></div>
          ${renderHints(problem, record)}
        </section>
        ${isSolved || isFailed ? renderSolution(problem, record, isSolved) : ""}
        ${isSolved ? `<div class="result-actions"><button class="secondary-button" data-action="share">Partager mon résultat</button><span class="hint-count">${record.hints === 0 ? "🏅 Badge Sans indice obtenu" : "Continue ta série demain !"}</span></div>` : ""}
      </article>
    `;
    mathTypeset();
    bindChallenge(dateKey, problem, record);
  }

  function renderHints(problem, record) {
    return `<ol class="hint-list">${problem.hints.map((hint, index) => {
      const unlocked = index < record.hints;
      return `<li class="hint-item${unlocked ? "" : " hint-hidden"}">${unlocked
        ? `<span class="hint-label">Indice ${index + 1} :</span>${escapeHtml(hint)}`
        : `<span class="hint-label">Indice ${index + 1} :</span>Indice verrouillé`}</li>`;
    }).join("")}</ol>
    ${record.hints < 3 && record.status !== "solved" && record.status !== "failed"
      ? `<button class="text-button" data-action="hint">Acheter l'indice ${record.hints + 1} · ${HINT_COST} pièces (solde : ${state.coins}) <span aria-hidden="true">→</span></button>`
      : ""}`;
  }

  function renderSolution(problem, record, solved) {
    return `<section class="solution-box">
      <h3>${solved ? "✨ Bien joué, voici la correction" : "Correction détaillée"}</h3>
      ${problem.solution.map((step, index) => `<p class="solution-step"><span class="step-number">${index + 1}</span><span>${escapeHtml(step)}</span></p>`).join("")}
    </section>`;
  }

  function renderWidget(config, record) {
    record = record || {};
    const x = Number.isFinite(record.widgetX) ? record.widgetX : config.base / 2;
    const maxX = 400;
    const px = 55 + maxX * (x / config.base);
    const cx = 55;
    const cy = 35;
    const ax = 55;
    const ay = 215;
    const bx = 455;
    const by = 215;
    const area = (x * config.height / 2).toFixed(1).replace(/\.0$/, "");
    return `<div class="widget-box">
      <div class="widget-title">🔎 ${escapeHtml(config.label)}</div>
      <svg class="geometry-svg" id="geometry-svg" viewBox="0 0 510 260" role="img" aria-label="Triangle ABC avec le point P déplaçable sur la base">
        <polygon class="triangle" id="triangle-shape" points="${cx},${cy} ${ax},${ay} ${px},${by}"></polygon>
        <line class="base-line" x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"></line>
        <line class="height-line" x1="${cx}" y1="${cy}" x2="${ax}" y2="${ay}"></line>
        <circle cx="${ax}" cy="${ay}" r="4" fill="var(--accent)"></circle>
        <circle cx="${bx}" cy="${by}" r="4" fill="var(--accent)"></circle>
        <circle cx="${cx}" cy="${cy}" r="4" fill="var(--accent)"></circle>
        <circle class="point" id="point-p" cx="${px}" cy="${by}" r="10" tabindex="0" role="slider" aria-label="Position du point P" aria-valuemin="0" aria-valuemax="${config.base}" aria-valuenow="${x}"></circle>
        <text x="${cx - 18}" y="${cy - 10}">C</text><text x="${ax - 18}" y="${ay + 20}">A</text>
        <text x="${bx + 8}" y="${by + 5}">B</text><text class="point-label" id="point-label" x="${px - 4}" y="${by + 24}">P</text>
        <text x="14" y="130" fill="var(--muted)">${config.height} cm</text><text x="235" y="246" fill="var(--muted)">${config.base} cm</text>
      </svg>
      <div class="range-row"><span>A</span><input id="point-range" type="range" min="0" max="${config.base}" step="0.1" value="${x}" aria-label="Position du point P sur AB"><span>B</span><span class="range-value" id="area-value">AP = ${x.toFixed(1)} cm · aire = ${area} cm²</span></div>
      <p class="widget-caption">Fais glisser le point P ou utilise le curseur pour explorer.</p>
    </div>`;
  }

  function bindChallenge(dateKey, problem, record) {
    const form = document.querySelector("#answer-form");
    if (form) form.addEventListener("submit", event => {
      event.preventDefault();
      submitAnswer(dateKey, problem, record);
    });
    const input = document.querySelector("#answer-input");
    if (input) input.addEventListener("input", () => {
      document.querySelector("#answer-feedback").textContent = "";
      input.removeAttribute("aria-invalid");
    });
    main.querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", () => {
      const action = button.dataset.action;
      if (action === "hint") unlockHint(dateKey, record);
      if (action === "give-up") giveUp(dateKey, record);
      if (action === "share") shareResult(dateKey, problem, record);
      if (action === "back-today") { selectedDate = todayKey(); currentPage = "today"; render(); }
    }));
    if (problem.widget) bindWidget(problem.widget, record);
  }

  function bindWidget(config, record) {
    const svg = document.querySelector("#geometry-svg");
    const point = document.querySelector("#point-p");
    const slider = document.querySelector("#point-range");
    if (!svg || !point || !slider) return;
    const update = value => {
      const x = Math.max(0, Math.min(config.base, Number(value)));
      const px = 55 + 400 * (x / config.base);
      point.setAttribute("cx", String(px));
      point.setAttribute("aria-valuenow", x.toFixed(1));
      document.querySelector("#triangle-shape").setAttribute("points", `55,35 55,215 ${px},215`);
      document.querySelector("#point-label").setAttribute("x", String(px - 4));
      const area = (x * config.height / 2).toFixed(1).replace(/\.0$/, "");
      document.querySelector("#area-value").textContent = `AP = ${x.toFixed(1)} cm · aire = ${area} cm²`;
      slider.value = String(x);
      record.widgetX = x;
      saveState();
    };
    slider.addEventListener("input", () => update(slider.value));
    point.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        update(Number(slider.value) + (event.key === "ArrowRight" ? .5 : -.5));
      }
    });
    let dragging = false;
    point.addEventListener("pointerdown", event => {
      dragging = true;
      point.setPointerCapture(event.pointerId);
    });
    point.addEventListener("pointerup", () => { dragging = false; });
    point.addEventListener("pointermove", event => {
      if (!dragging) return;
      const rect = svg.getBoundingClientRect();
      const localX = (event.clientX - rect.left) * (510 / rect.width);
      update(((localX - 55) / 400) * config.base);
    });
  }

  function parseExpression(source) {
    // Petit parseur arithmétique : on n'exécute jamais la réponse avec eval().
    const text = source.replace(/,/g, ".").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/\s+/g, "");
    if (!text || !/^[\d.+\-*/^()]+$/.test(text)) throw new Error("Utilise un nombre, une fraction ou une expression simple.");
    let position = 0;
    function expression() {
      let value = term();
      while (text[position] === "+" || text[position] === "-") {
        const operator = text[position++];
        const next = term();
        value = operator === "+" ? value + next : value - next;
      }
      return value;
    }
    function term() {
      let value = power();
      while (text[position] === "*" || text[position] === "/") {
        const operator = text[position++];
        const next = power();
        if (operator === "/" && next === 0) throw new Error("La division par zéro n'est pas définie.");
        value = operator === "*" ? value * next : value / next;
      }
      return value;
    }
    function power() {
      let value = unary();
      if (text[position] === "^") {
        position++;
        value = Math.pow(value, power());
      }
      return value;
    }
    function unary() {
      if (text[position] === "+") { position++; return unary(); }
      if (text[position] === "-") { position++; return -unary(); }
      if (text[position] === "(") {
        position++;
        const value = expression();
        if (text[position++] !== ")") throw new Error("Vérifie les parenthèses de ton expression.");
        return value;
      }
      const match = text.slice(position).match(/^(?:\d+(?:\.\d*)?|\.\d+)/);
      if (!match) throw new Error("Vérifie le format de ta réponse.");
      position += match[0].length;
      return Number(match[0]);
    }
    const value = expression();
    if (position !== text.length || !Number.isFinite(value)) throw new Error("Vérifie le format de ta réponse.");
    return value;
  }

  function submitAnswer(dateKey, problem, record) {
    const input = document.querySelector("#answer-input");
    const feedback = document.querySelector("#answer-feedback");
    const card = document.querySelector(".challenge-card");
    try {
      const value = parseExpression(input.value);
      record.attempts += 1;
      document.querySelector("#attempt-count").textContent = record.attempts;
      if (Math.abs(value - problem.answer.value) <= problem.answer.tolerance) {
        record.status = "solved";
        record.points = record.training ? 0 : Math.max(10, problem.difficulty * 100 - record.hints * 15);
        const coinsEarned = record.training ? 0 : awardStreakCoins();
        saveState();
        render();
        if (coinsEarned) showToast(`Bravo ! Tu gagnes ${coinsEarned} pièce${coinsEarned > 1 ? "s" : ""} de série.`);
        document.querySelector(".challenge-card").classList.add("win");
      } else {
        record.lives--;
        if (record.lives <= 0) {
          record.lives = 0;
          record.status = "failed";
          record.failReason = "lives";
          saveState();
          renderChallenge(dateKey);
          return;
        }
        saveState();
        feedback.textContent = "Pas tout à fait… Vérifie tes calculs et réessaie, tu peux le faire !";
        feedback.className = "feedback encourage";
        input.setAttribute("aria-invalid", "true");
        document.querySelector("#daily-life-hearts").textContent = `${"♥ ".repeat(record.lives)}${"♡ ".repeat(MAX_LIVES - record.lives)}`;
        document.querySelector("#daily-life-count").textContent = `${record.lives}/${MAX_LIVES} vies`;
        card.classList.remove("shake");
        void card.offsetWidth;
        card.classList.add("shake");
      }
    } catch (error) {
      feedback.textContent = error.message;
      feedback.className = "feedback";
      input.setAttribute("aria-invalid", "true");
    }
  }

  function unlockHint(dateKey, record) {
    if (record.hints >= 3 || record.status === "solved" || record.status === "failed") return;
    if (!spendCoins(HINT_COST)) return;
    record.hints++;
    saveState();
    renderChallenge(dateKey);
    showToast("Indice débloqué pour 2 pièces.");
  }

  function giveUp(dateKey, record) {
    if (record.attempts < 1) {
      showToast("Fais au moins un essai avant de consulter la solution.");
      return;
    }
    record.status = "failed";
    record.failReason = "abandoned";
    saveState();
    renderChallenge(dateKey);
  }

  async function shareResult(dateKey, problem, record) {
    const text = `MathArena #${dayNumber(dateKey) + 1} - ${"⭐".repeat(problem.difficulty)} - Résolu en ${record.attempts} essai${record.attempts > 1 ? "s" : ""} (${record.hints} indice${record.hints > 1 ? "s" : ""})`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Résultat copié, sans spoiler !");
    } catch (error) {
      console.error("Le presse-papiers n'est pas disponible.", error);
      showToast("Copie indisponible : vérifie les permissions du navigateur.");
    }
  }

  function renderArchive() {
    const today = new Date();
    const rows = [];
    const numberOfDays = dayNumber(todayKey()) + 1;
    const problemPool = allProblems().filter(problem =>
      (archiveTheme === "all" || problem.theme === archiveTheme) &&
      (archiveDifficulty === "all" || problem.difficulty === Number(archiveDifficulty))
    );
    for (let offset = 0; offset < numberOfDays; offset++) {
      const date = new Date(today);
      date.setDate(today.getDate() - offset);
      const dateKey = todayKey(date);
      const record = state.days[dateKey];
      const problem = problemFor(dateKey);
      const status = record?.status || "untried";
      const label = status === "solved" ? "Résolu" : status === "failed" ? "Échoué" : "Non tenté";
      if (problemPool.some(item => item.id === problem.id)) {
        rows.push(`<button class="archive-row" data-date="${dateKey}">
          <span class="archive-date">${escapeHtml(offset === 0 ? "Aujourd'hui" : formatDate(dateKey, { day: "numeric", month: "short" }))}</span>
          <span class="archive-name">${escapeHtml(problem.title)}</span>
          <span class="archive-theme">${escapeHtml(problem.theme)} · ${"★".repeat(problem.difficulty)}</span>
          <span class="archive-status ${status}">${label}</span>
        </button>`);
      }
    }
    main.innerHTML = `<section class="page-heading"><div class="eyebrow">Tes défis</div><h1>L'archive</h1><p>Retrouve les défis passés et filtre-les par catégorie ou difficulté.</p></section>
      <div class="leaderboard-filters"><select class="field-select" id="archive-theme" aria-label="Filtrer par thème" style="width:auto"><option value="all">Tous les thèmes</option>${THEMES.map(theme => `<option value="${theme}" ${archiveTheme === theme ? "selected" : ""}>${theme}</option>`).join("")}</select><select class="field-select" id="archive-difficulty" aria-label="Filtrer par difficulté" style="width:auto"><option value="all">Toutes les difficultés</option>${[1, 2, 3, 4, 5].map(level => `<option value="${level}" ${archiveDifficulty === String(level) ? "selected" : ""}>${level} étoile${level > 1 ? "s" : ""}</option>`).join("")}</select></div>
      <section class="panel"><div class="archive-list">${rows.length ? rows.join("") : '<div class="empty-state">Aucun défi ne correspond à ces filtres.</div>'}</div></section>`;
    const themeFilter = document.querySelector("#archive-theme");
    const difficultyFilter = document.querySelector("#archive-difficulty");
    if (themeFilter) themeFilter.addEventListener("change", () => { archiveTheme = themeFilter.value; renderArchive(); });
    if (difficultyFilter) difficultyFilter.addEventListener("change", () => { archiveDifficulty = difficultyFilter.value; renderArchive(); });
    main.querySelectorAll("[data-date]").forEach(button => button.addEventListener("click", () => {
      selectedDate = button.dataset.date;
      currentPage = "today";
      render();
    }));
  }

  function rushProblem(run = state.rush) {
    return run && allProblems().find(problem => problem.id === run.problemId);
  }

  function nextRushProblem(run) {
    run.seen = Array.isArray(run.seen) ? run.seen : [];
    const target = Math.min(5, 1 + Math.floor(run.solved / 2));
    const categoryProblems = allProblems().filter(problem => !run.category || problem.theme === run.category);
    const alreadyPlayed = new Set(state.rushUsedIds);
    const unseenProblems = categoryProblems.filter(problem =>
      !run.seen.includes(problem.id) && !alreadyPlayed.has(problem.id)
    );
    let candidates = unseenProblems.filter(problem =>
      problem.difficulty >= target && problem.difficulty <= Math.min(5, target + 1)
    );
    if (!candidates.length) candidates = unseenProblems;
    if (!candidates.length) {
      candidates = categoryProblems.filter(problem => !run.seen.includes(problem.id));
    }
    if (!candidates.length) return null;
    return candidates[Math.floor(Math.random() * candidates.length)].id;
  }

  function startRush(category) {
    if (state.rush) {
      currentPage = "rush";
      render();
      return;
    }
    const startedAt = Date.now();
    state.rush = {
      date: todayKey(),
      startedAt,
      expiresAt: startedAt + RUSH_LIMIT_MS,
      lives: MAX_LIVES,
      maxLives: MAX_LIVES,
      hintsUsed: 0,
      score: 0,
      solved: 0,
      misses: 0,
      category: category || "",
      seen: [],
      results: [],
      eloStart: state.profile.elo,
      problemId: ""
    };
    state.rush.problemId = nextRushProblem(state.rush);
    if (!state.rush.problemId) {
      state.rush = null;
      showToast("Tous les problèmes disponibles ont déjà été joués dans ce Rush.");
      render();
      return;
    }
    state.rush.seen.push(state.rush.problemId);
    saveState();
    currentPage = "rush";
    render();
  }

  function renderRush() {
    if (rushTimer) {
      clearInterval(rushTimer);
      rushTimer = null;
    }
    const run = state.rush;
    if (run && Date.now() >= run.expiresAt) {
      finishRush("temps écoulé");
      renderRush();
      return;
    }
    const remaining = run ? Math.max(0, run.expiresAt - Date.now()) : RUSH_LIMIT_MS;
    const seconds = Math.ceil(remaining / 1000);
    const timeLabel = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    if (!run) {
      const last = state.lastRush;
      main.innerHTML = `<section class="page-heading"><div class="eyebrow">Mode compétition</div><h1>Puzzle Rush</h1><p>Résous autant de défis que possible avant la fin du chrono. La difficulté monte au fil de ta série.</p></section>
        ${last ? `<div class="status-banner success">Dernière session : ${last.solved} bonne${last.solved > 1 ? "s" : ""} réponse${last.solved > 1 ? "s" : ""}, ${last.score} points · Elo ${last.eloChange >= 0 ? "+" : ""}${last.eloChange}.</div>` : ""}
        <section class="panel rush-card"><div class="rush-hero"><div><div class="eyebrow">3 minutes · ${MAX_LIVES} vies</div><h2 style="margin:8px 0">Prêt·e pour le sprint ?</h2><p class="hero-subtitle">Réponds vite et juste. La difficulté module ton Elo ; aucun défi ne revient avant l'épuisement du catalogue disponible.</p></div><div class="rush-clock">03:00</div></div>
          <div class="rush-meta"><span class="rush-lives">${"♥ ".repeat(MAX_LIVES)}</span><span>Elo actuel : <strong>${state.profile.elo}</strong></span><span>🪙 ${state.coins} pièces</span></div>
          <button class="primary-button" data-action="start-rush">${run ? "Reprendre ma session" : "Lancer le Rush"}</button>
          <div class="rush-category-picker"><span class="hint-count" style="width:100%">Rush par catégorie</span>${THEMES.map(theme => `<button class="filter-chip" data-rush-theme="${escapeHtml(theme)}">${THEME_ICONS[theme]} ${escapeHtml(theme)}</button>`).join("")}</div>
        </section>`;
      const start = main.querySelector('[data-action="start-rush"]');
      if (start) start.addEventListener("click", () => startRush());
      main.querySelectorAll("[data-rush-theme]").forEach(button => button.addEventListener("click", () => startRush(button.dataset.rushTheme)));
      return;
    }
    const problem = rushProblem(run);
    if (!problem) {
      finishRush("session terminée");
      renderRush();
      return;
    }
    const progress = Math.max(0, Math.min(100, remaining / RUSH_LIMIT_MS * 100));
    main.innerHTML = `<section class="page-heading"><div class="eyebrow">Puzzle Rush · niveau ${Math.min(5, 1 + Math.floor(run.solved / 2))}</div><h1>À toi de jouer !</h1><p>Les réponses justes augmentent ton Elo, les erreurs te coûtent une vie.</p></section>
      <section class="panel rush-card">
        <div class="rush-hero"><div class="rush-meta"><span class="rush-lives" aria-label="${run.lives} vies restantes">${"♥ ".repeat(run.lives)}${"♡ ".repeat(MAX_LIVES - run.lives)}</span><span class="rush-score">Score ${run.score}</span><span>Elo ${state.profile.elo}</span><span>🪙 ${state.coins}</span></div><div id="rush-timer" class="rush-clock${seconds <= 20 ? " urgent" : ""}">${timeLabel}</div></div>
        ${run.category ? `<p class="hint-count">Rush ciblé · ${escapeHtml(run.category)}</p>` : ""}
        <div class="rush-track"><div class="rush-track-fill" style="width:${progress}%"></div></div>
        <div class="challenge-topline"><span class="pill">${problem.theme}</span>${stars(problem.difficulty)}</div>
        <h2 class="challenge-title">${escapeHtml(problem.title)}</h2><div class="statement">${problem.statement}</div>
        ${problem.widget ? renderWidget(problem.widget, run) : ""}
        <form id="rush-form" novalidate><label class="form-label" for="rush-answer">Ta réponse</label><div class="answer-row"><input id="rush-answer" class="answer-input" autocomplete="off" inputmode="decimal" placeholder="Nombre ou fraction"><button class="primary-button" type="submit">Valider</button></div><p id="rush-feedback" class="feedback" aria-live="polite"></p></form>
        <section class="hint-section"><div class="hint-heading"><strong>🪙 Bonus indices</strong><span class="hint-count">${run.hintsUsed}/3 · ${HINT_COST} pièces chacun</span></div>
          ${run.hintsUsed ? `<ol class="hint-list">${problem.hints.slice(0, run.hintsUsed).map((hint, index) => `<li class="hint-item"><span class="hint-label">Indice ${index + 1} :</span>${escapeHtml(hint)}</li>`).join("")}</ol>` : ""}
          ${run.hintsUsed < problem.hints.length ? `<button class="text-button" data-rush-hint>Acheter l'indice ${run.hintsUsed + 1} · ${HINT_COST} pièces (solde : ${state.coins}) →</button>` : ""}
        </section>
      </section>`;
    mathTypeset();
    const form = document.querySelector("#rush-form");
    form.addEventListener("submit", event => {
      event.preventDefault();
      submitRushAnswer(run, problem);
    });
    const buyHint = main.querySelector("[data-rush-hint]");
    if (buyHint) buyHint.addEventListener("click", () => {
      if (!spendCoins(HINT_COST)) return;
      run.hintsUsed++;
      saveState();
      renderRush();
      showToast("Indice débloqué pour 2 pièces.");
    });
    if (problem.widget) bindWidget(problem.widget, run);
    rushTimer = setInterval(() => {
      const left = Math.max(0, run.expiresAt - Date.now());
      const element = document.querySelector("#rush-timer");
      if (element) {
        const leftSeconds = Math.ceil(left / 1000);
        element.textContent = `${String(Math.floor(leftSeconds / 60)).padStart(2, "0")}:${String(leftSeconds % 60).padStart(2, "0")}`;
        if (leftSeconds <= 20) element.classList.add("urgent");
      }
      if (left <= 0) finishRush("temps écoulé");
    }, 250);
  }

  function calculateEloChange(currentElo, difficulty, correct) {
    // La difficulté représente un adversaire plus ou moins bien classé.
    const opponentElo = 1000 + (difficulty - 1) * 150;
    const expected = 1 / (1 + Math.pow(10, (opponentElo - currentElo) / 400));
    return Math.round(24 * ((correct ? 1 : 0) - expected));
  }

  function submitRushAnswer(run, problem) {
    const input = document.querySelector("#rush-answer");
    const feedback = document.querySelector("#rush-feedback");
    try {
      const answer = parseExpression(input.value);
      const correct = Math.abs(answer - problem.answer.value) <= problem.answer.tolerance;
      run.results.push({ correct, theme: problem.theme, difficulty: problem.difficulty });
      const eloDelta = calculateEloChange(state.profile.elo, problem.difficulty, correct);
      if (correct) {
        run.solved++;
        run.score += 50 + problem.difficulty * 25;
        state.profile.elo = Math.max(100, state.profile.elo + eloDelta);
        showToast(`Bonne réponse ! ${eloDelta >= 0 ? "+" : ""}${eloDelta} Elo`);
      } else {
        run.misses++;
        run.lives--;
        state.profile.elo = Math.max(100, state.profile.elo + eloDelta);
        showToast(`Oups, une vie en moins · ${eloDelta} Elo`);
      }
      document.querySelector("#header-elo").textContent = String(state.profile.elo);
      if (run.lives <= 0) finishRush("plus de vies");
      else {
        const nextProblemId = nextRushProblem(run);
        if (!nextProblemId) {
          finishRush("plus de problèmes sans répétition");
          return;
        }
        run.problemId = nextProblemId;
        run.seen.push(run.problemId);
        run.hintsUsed = 0;
        saveState();
        renderRush();
      }
    } catch (error) {
      feedback.textContent = error.message;
      input.setAttribute("aria-invalid", "true");
    }
  }

  function finishRush(reason) {
    const run = state.rush;
    if (!run) return;
    state.rushUsedIds = [...new Set([
      ...(Array.isArray(state.rushUsedIds) ? state.rushUsedIds : []),
      ...(Array.isArray(run.seen) ? run.seen : [])
    ])];
    const result = {
      date: run.date,
      solved: run.solved,
      misses: run.misses,
      score: run.score,
      eloChange: state.profile.elo - run.eloStart,
      elo: state.profile.elo,
      results: run.results,
      reason
    };
    state.lastRush = result;
    state.rushSessions.push({ date: run.date, solved: run.solved, score: run.score });
    state.rushHistory.push({ date: run.date, elo: state.profile.elo, solved: run.solved, results: run.results });
    state.rush = null;
    saveState();
    if (rushTimer) {
      clearInterval(rushTimer);
      rushTimer = null;
    }
    if (currentPage === "rush") renderRush();
  }

  function renderLeaderboard() {
    const currentPlayer = {
      name: "Toi",
      elo: state.profile.elo,
      streak: currentStreak(),
      contributions: state.community.filter(problem => problem.author === "Toi").length,
      isMe: true
    };
    const players = [...LEADERBOARD_SEEDS.map(player => ({ ...player })), currentPlayer];
    const key = leaderboardMode === "streak" ? "streak" : leaderboardMode === "contributors" ? "contributions" : "elo";
    players.sort((a, b) => b[key] - a[key]);
    const label = leaderboardMode === "streak" ? "jours" : leaderboardMode === "contributors" ? "problèmes" : "Elo";
    main.innerHTML = `<section class="page-heading"><div class="eyebrow">La communauté</div><h1>Classement mondial</h1><p>Des scores de démonstration pour explorer les différents tableaux.</p></section>
      <section class="panel"><div class="leaderboard-filters">
        <button class="filter-chip ${leaderboardMode === "elo" ? "active" : ""}" data-leader-mode="elo">⚡ Rush (Elo)</button>
        <button class="filter-chip ${leaderboardMode === "streak" ? "active" : ""}" data-leader-mode="streak">🔥 Série (Streak)</button>
        <button class="filter-chip ${leaderboardMode === "contributors" ? "active" : ""}" data-leader-mode="contributors">✍️ Contributeurs</button>
      </div>
      <div style="overflow-x:auto"><table class="leaderboard-table"><thead><tr><th>Rang</th><th>Joueur</th><th>${label}</th></tr></thead><tbody>${players.map((player, index) => `<tr class="${player.isMe ? "me" : ""}"><td class="leader-rank">${index + 1}</td><td class="leader-player">${escapeHtml(player.name)}</td><td>${player[key]}</td></tr>`).join("")}</tbody></table></div>
      <p class="hint-count" style="margin:14px 0 0">Les autres joueurs sont simulés localement. Un backend sera nécessaire pour un classement partagé en direct.</p></section>`;
    main.querySelectorAll("[data-leader-mode]").forEach(button => button.addEventListener("click", () => {
      leaderboardMode = button.dataset.leaderMode;
      renderLeaderboard();
    }));
  }

  function mathKeyboardMarkup(target) {
    const symbols = ["+", "−", "×", "÷", "=", "≠", "≤", "≥", "π", "∞", "°", "∠", "√", "∑", "(", ")"];
    const structures = [
      ["fraction", "a⁄b", "Fraction"],
      ["power", "xⁿ", "Exposant"],
      ["root", "√", "Racine"],
      ["integral", "∫", "Intégrale"],
      ["derivative", "d/dx", "Dérivée"]
    ];
    return `<details class="math-keyboard">
      <summary>⌨ Clavier mathématique <span>Pas besoin d'écrire en LaTeX</span></summary>
      <div class="math-keyboard-content">
        <p class="math-keyboard-help">Écris les phrases normalement. Tu peux aussi saisir a/b, a^b, sqrt(x) ou lim x>0 (f(x)) : l'aperçu les transforme automatiquement. Clique sur un symbole ou choisis un assistant pour construire une formule.</p>
        <div class="math-keyboard-row"><strong>Symboles</strong><div class="math-keyboard-keys">${symbols.map(symbol => `<button type="button" class="math-key-button" data-math-symbol="${symbol}" data-math-target="${target}" aria-label="Insérer ${symbol}">${symbol}</button>`).join("")}</div></div>
        <div class="math-keyboard-row"><strong>Formules guidées</strong><div class="math-keyboard-keys">${structures.map(([type, icon, label]) => `<button type="button" class="math-key-button math-builder-button" data-math-builder="${type}" data-math-target="${target}" aria-expanded="false">${icon}<small>${label}</small></button>`).join("")}</div></div>
        <section class="math-builder-panel" id="math-builder-${target}" hidden></section>
      </div>
    </details>`;
  }

  function mathBuilderFields(type) {
    const fields = {
      fraction: [
        { name: "numerator", label: "Numérateur (en haut)", placeholder: "Ex. x + 1" },
        { name: "denominator", label: "Dénominateur (en bas)", placeholder: "Ex. 2" }
      ],
      power: [
        { name: "base", label: "Nombre ou expression", placeholder: "Ex. x + 1" },
        { name: "exponent", label: "Exposant", placeholder: "Ex. 2" }
      ],
      root: [
        { name: "radicand", label: "Expression sous la racine", placeholder: "Ex. x + 1" }
      ],
      integral: [
        { name: "lower", label: "Borne du bas (facultative)", placeholder: "Ex. 0" },
        { name: "upper", label: "Borne du haut (facultative)", placeholder: "Ex. 1" },
        { name: "integrand", label: "Expression à intégrer", placeholder: "Ex. x^2" },
        { name: "variable", label: "Variable", placeholder: "x", value: "x" }
      ],
      derivative: [
        { name: "expression", label: "Fonction à dériver", placeholder: "Ex. x^2 + 3x" },
        { name: "variable", label: "Variable", placeholder: "x", value: "x" },
        { name: "order", label: "Ordre de dérivation", type: "select", options: [["1", "1re"], ["2", "2e"], ["3", "3e"]] }
      ]
    };
    return fields[type] || [];
  }

  function mathBuilderExpression(type, values) {
    const value = name => String(values[name] || "").trim();
    switch (type) {
      case "fraction":
        return value("numerator") && value("denominator")
          ? `\\frac{${value("numerator")}}{${value("denominator")}}`
          : "";
      case "power":
        return value("base") && value("exponent")
          ? `{${value("base")}}^{${value("exponent")}}`
          : "";
      case "root":
        return value("radicand") ? `\\sqrt{${value("radicand")}}` : "";
      case "integral": {
        const integrand = value("integrand");
        if (!integrand) return "";
        const lower = value("lower");
        const upper = value("upper");
        const variable = value("variable") || "x";
        return `\\int${lower ? `_{${lower}}` : ""}${upper ? `^{${upper}}` : ""} ${integrand}\\,d${variable}`;
      }
      case "derivative": {
        const expression = value("expression");
        if (!expression) return "";
        const variable = value("variable") || "x";
        const order = Math.max(1, Math.min(3, Number(value("order")) || 1));
        const numerator = order === 1 ? "d" : `d^{${order}}`;
        const denominator = order === 1 ? `d${variable}` : `d${variable}^{${order}}`;
        return `\\frac{${numerator}}{${denominator}}\\left(${expression}\\right)`;
      }
      default:
        return "";
    }
  }

  function mathBuilderMarkup(type, target) {
    const titles = {
      fraction: "Construire une fraction",
      power: "Construire une puissance",
      root: "Construire une racine carrée",
      integral: "Construire une intégrale",
      derivative: "Construire une dérivée"
    };
    const fields = mathBuilderFields(type);
    return `<div class="math-builder-heading"><div><strong>${titles[type]}</strong><p>Remplis les cases : la formule se met à jour toute seule.</p></div><button type="button" class="icon-button math-builder-close" data-builder-close aria-label="Fermer l'assistant">×</button></div>
      <div class="math-builder-grid">${fields.map(field => {
        const id = `math-${target}-${type}-${field.name}`;
        const control = field.type === "select"
          ? `<select class="field-select" id="${id}" data-builder-field="${field.name}">${field.options.map(([value, label]) => `<option value="${value}">${label}</option>`).join("")}</select>`
          : `<input class="field-input" id="${id}" data-builder-field="${field.name}" type="text" placeholder="${field.placeholder}" value="${field.value || ""}">`;
        return `<div class="field-group"><label for="${id}">${field.label}</label>${control}</div>`;
      }).join("")}</div>
      <div class="math-builder-preview"><span>Aperçu</span><div class="math-builder-formula">Complète les champs pour voir la formule.</div></div>
      <button type="button" class="primary-button math-builder-insert" data-builder-insert disabled>Insérer la formule dans le texte</button>`;
  }

  function insertMathAtCursor(textarea, text) {
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    textarea.setRangeText(text, start, end, "end");
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    textarea.focus();
  }

  function toggleMathBuilder(target, type, button) {
    const panel = document.querySelector(`#math-builder-${target}`);
    if (!panel) return;
    if (!panel.hidden && panel.dataset.builder === type) {
      panel.hidden = true;
      button.setAttribute("aria-expanded", "false");
      return;
    }
    panel.innerHTML = mathBuilderMarkup(type, target);
    panel.dataset.builder = type;
    panel.hidden = false;
    button.setAttribute("aria-expanded", "true");
    const formulaPreview = panel.querySelector(".math-builder-formula");
    const insertButton = panel.querySelector("[data-builder-insert]");
    const updateBuilder = () => {
      const values = {};
      panel.querySelectorAll("[data-builder-field]").forEach(field => {
        values[field.dataset.builderField] = field.value;
      });
      const expression = mathBuilderExpression(type, values);
      formulaPreview.textContent = expression ? `$${expression}$` : "Complète les champs pour voir la formule.";
      insertButton.disabled = !expression;
      mathTypeset();
    };
    panel.querySelectorAll("[data-builder-field]").forEach(field => field.addEventListener("input", updateBuilder));
    panel.querySelector("[data-builder-close]").addEventListener("click", () => {
      panel.hidden = true;
      button.setAttribute("aria-expanded", "false");
    });
    insertButton.addEventListener("click", () => {
      const values = {};
      panel.querySelectorAll("[data-builder-field]").forEach(field => {
        values[field.dataset.builderField] = field.value;
      });
      const expression = mathBuilderExpression(type, values);
      if (!expression) return;
      const textarea = document.querySelector(`#community-${target}`);
      insertMathAtCursor(textarea, `$${expression}$`);
      panel.hidden = true;
      button.setAttribute("aria-expanded", "false");
    });
    updateBuilder();
  }

  function compileGraphExpression(source) {
    const text = String(source).replace(/^y\s*=\s*/i, "").replace(/\s+/g, "").toLowerCase();
    if (!text || text.length > 120 || !/^[a-z0-9.+\-*/^(),]+$/.test(text)) {
      throw new Error("Écris une fonction courte avec x, des nombres et les opérations usuelles.");
    }
    let position = 0;
    const functions = {
      sqrt: Math.sqrt,
      sin: Math.sin,
      cos: Math.cos,
      tan: Math.tan,
      asin: Math.asin,
      acos: Math.acos,
      atan: Math.atan,
      ln: Math.log,
      log: Math.log10,
      abs: Math.abs,
      exp: Math.exp
    };
    function additive() {
      let value = multiplicative();
      while (text[position] === "+" || text[position] === "-") {
        const operator = text[position++];
        const right = multiplicative();
        const left = value;
        value = x => operator === "+" ? left(x) + right(x) : left(x) - right(x);
      }
      return value;
    }
    function multiplicative() {
      let value = unary();
      while (true) {
        const operator = text[position];
        if (operator === "*" || operator === "/") {
          position++;
          const right = unary();
          const left = value;
          value = x => {
            const numerator = left(x);
            const denominator = right(x);
            if (operator === "/" && denominator === 0) return NaN;
            return operator === "*" ? numerator * denominator : numerator / denominator;
          };
          continue;
        }
        if (/[a-z0-9.(]/.test(operator || "")) {
          const right = unary();
          const left = value;
          value = x => left(x) * right(x);
          continue;
        }
        return value;
      }
    }
    function power() {
      let base = primary();
      if (text[position] === "^") {
        position++;
        const exponent = unary();
        const left = base;
        base = x => Math.pow(left(x), exponent(x));
      }
      return base;
    }
    function unary() {
      if (text[position] === "+" || text[position] === "-") {
        const negative = text[position++] === "-";
        const value = unary();
        return x => (negative ? -1 : 1) * value(x);
      }
      return power();
    }
    function primary() {
      if (text[position] === "(") {
        position++;
        const value = additive();
        if (text[position++] !== ")") throw new Error("Vérifie les parenthèses du graphique.");
        return value;
      }
      const number = /^\d+(?:\.\d+)?|^\.\d+/.exec(text.slice(position));
      if (number) {
        position += number[0].length;
        const value = Number(number[0]);
        return () => value;
      }
      const identifier = /^[a-z]+/.exec(text.slice(position));
      if (identifier) {
        position += identifier[0].length;
        const name = identifier[0];
        if (name === "x") return x => x;
        if (name === "pi") return () => Math.PI;
        if (name === "e") return () => Math.E;
        const operation = functions[name];
        if (!operation || text[position++] !== "(") {
          throw new Error(`Fonction inconnue : ${name}.`);
        }
        const argument = additive();
        if (text[position++] !== ")") throw new Error("Vérifie les parenthèses du graphique.");
        return x => operation(argument(x));
      }
      throw new Error("Impossible de lire la fonction. Exemple accepté : x^2 ou sin(x).");
    }

    const evaluator = additive();
    if (position !== text.length) throw new Error("Vérifie les opérateurs et les parenthèses du graphique.");
    return evaluator;
  }

  function readCommunityGraph() {
    const expressions = document.querySelector("#community-graph-expressions").value
      .split("\n").map(line => line.trim()).filter(Boolean)
      .map(line => line.replace(/^y\s*=\s*/i, ""));
    if (!expressions.length) return null;
    if (expressions.length > 5) throw new Error("Ajoute au maximum cinq fonctions au graphique.");
    const minX = Number(document.querySelector("#community-graph-min").value);
    const maxX = Number(document.querySelector("#community-graph-max").value);
    if (!Number.isFinite(minX) || !Number.isFinite(maxX) || minX >= maxX) {
      throw new Error("La borne minimale de x doit être inférieure à la borne maximale.");
    }
    if (minX < -1000 || maxX > 1000) throw new Error("Utilise un intervalle entre −1000 et 1000.");
    expressions.forEach(compileGraphExpression);
    return { expressions, minX, maxX };
  }

  function renderCommunityGraph(graph) {
    if (!isRecord(graph) || !Array.isArray(graph.expressions) || !graph.expressions.length) return "";
    const expressions = graph.expressions.slice(0, 5).map(String);
    const minX = Number(graph.minX);
    const maxX = Number(graph.maxX);
    if (!Number.isFinite(minX) || !Number.isFinite(maxX) || minX >= maxX) {
      throw new Error("Les bornes de l’axe x sont invalides.");
    }
    const evaluators = expressions.map(compileGraphExpression);
    const width = 560;
    const height = 320;
    const left = 54;
    const right = 18;
    const top = 18;
    const bottom = 34;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;
    const samples = 240;
    const colors = ["#81b64c", "#e7b84b", "#56b6c2", "#cb7bd5", "#e17970"];
    const series = evaluators.map(evaluate => {
      const points = [];
      for (let i = 0; i <= samples; i++) {
        const x = minX + (maxX - minX) * i / samples;
        let y;
        try { y = evaluate(x); } catch { y = NaN; }
        points.push(Number.isFinite(y) && Math.abs(y) < 1e6 ? { x, y } : null);
      }
      return points;
    });
    const yValues = series.flat().filter(Boolean).map(point => point.y);
    if (!yValues.length) throw new Error("Aucun point du graphique ne peut être affiché sur cet intervalle.");
    let minY = Math.min(0, ...yValues);
    let maxY = Math.max(0, ...yValues);
    if (maxY - minY < 1e-8) { minY -= 1; maxY += 1; }
    const yPadding = (maxY - minY) * .08;
    minY -= yPadding;
    maxY += yPadding;
    const xPosition = x => left + (x - minX) / (maxX - minX) * plotWidth;
    const yPosition = y => top + (maxY - y) / (maxY - minY) * plotHeight;
    const tickText = value => String(Number(value.toFixed(2)));
    let grid = "";
    for (let i = 0; i <= 5; i++) {
      const x = left + plotWidth * i / 5;
      const xValue = minX + (maxX - minX) * i / 5;
      const y = top + plotHeight * i / 5;
      const yValue = maxY - (maxY - minY) * i / 5;
      grid += `<line class="graph-grid-line" x1="${x}" y1="${top}" x2="${x}" y2="${top + plotHeight}"></line>
        <line class="graph-grid-line" x1="${left}" y1="${y}" x2="${left + plotWidth}" y2="${y}"></line>
        <text class="graph-tick" x="${x}" y="${height - 10}" text-anchor="middle">${tickText(xValue)}</text>
        <text class="graph-tick" x="${left - 8}" y="${y + 3}" text-anchor="end">${tickText(yValue)}</text>`;
    }
    const xAxis = minX <= 0 && maxX >= 0
      ? `<line class="graph-axis" x1="${xPosition(0)}" y1="${top}" x2="${xPosition(0)}" y2="${top + plotHeight}"></line>` : "";
    const yAxis = minY <= 0 && maxY >= 0
      ? `<line class="graph-axis" x1="${left}" y1="${yPosition(0)}" x2="${left + plotWidth}" y2="${yPosition(0)}"></line>` : "";
    const paths = series.map((points, index) => {
      let drawing = false;
      let path = "";
      points.forEach(point => {
        if (!point) { drawing = false; return; }
        path += `${drawing ? "L" : "M"}${xPosition(point.x).toFixed(2)},${yPosition(point.y).toFixed(2)} `;
        drawing = true;
      });
      return `<path class="graph-curve" d="${path.trim()}" stroke="${colors[index]}"></path>`;
    }).join("");
    const legend = expressions.map((expression, index) =>
      `<span class="graph-legend-item"><i style="--graph-color:${colors[index]}"></i>${escapeHtml(`y = ${expression}`)}</span>`
    ).join("");
    return `<div class="community-graph-wrap">
      <svg class="community-graph" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(`Graphique : ${expressions.join(", ")}`)}">
        <title>Graphique des fonctions</title><rect class="graph-background" x="${left}" y="${top}" width="${plotWidth}" height="${plotHeight}" rx="4"></rect>
        <g>${grid}</g><g>${xAxis}${yAxis}</g><g>${paths}</g>
      </svg><div class="graph-legend">${legend}</div>
    </div>`;
  }

  function renderCommunityVisual(visual) {
    if (!isRecord(visual)) return "";
    const pieces = [];
    if (isRecord(visual.graph)) {
      try {
        pieces.push(renderCommunityGraph(visual.graph));
      } catch (error) {
        console.error("Graphique communautaire invalide.", error);
        pieces.push(`<p class="visual-error">Graphique indisponible : ${escapeHtml(error.message)}</p>`);
      }
    }
    const image = isRecord(visual.image) ? visual.image : null;
    if (image && typeof image.dataUrl === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(image.dataUrl)) {
      pieces.push(`<figure class="community-image"><img src="${image.dataUrl}" alt="${escapeHtml(image.name || "Illustration du problème")}" loading="lazy"><figcaption>${escapeHtml(image.name || "Image jointe")}</figcaption></figure>`);
    }
    return pieces.length ? `<div class="community-visual">${pieces.join("")}</div>` : "";
  }

  function compressCommunityImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        try {
          if (!image.naturalWidth || image.naturalWidth * image.naturalHeight > 40000000) {
            throw new Error("Les dimensions de cette image sont trop grandes.");
          }
          const scale = Math.min(1, 1000 / Math.max(image.naturalWidth, image.naturalHeight));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Le navigateur ne peut pas traiter cette image.");
          context.fillStyle = "#fff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL("image/jpeg", .76);
          if (dataUrl.length > 900000) throw new Error("L’image reste trop volumineuse après compression.");
          resolve(dataUrl);
        } catch (error) {
          reject(error);
        } finally {
          URL.revokeObjectURL(url);
        }
      };
      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Le fichier sélectionné ne peut pas être lu comme une image."));
      };
      image.src = url;
    });
  }

  function renderCommunity() {
    const statusOrder = { validated: 0, pending: 1, rejected: 2 };
    const community = state.community.slice().sort((a, b) =>
      (statusOrder[a.status] ?? 3) - (statusOrder[b.status] ?? 3)
    );
    main.innerHTML = `<section class="page-heading"><div class="eyebrow">Atelier des idées</div><h1>Communauté</h1><p>Propose un problème et aide les autres à progresser.</p></section>
      <section class="panel"><h2>Proposer un problème</h2>
        <form id="community-form" class="community-form">
          <div class="field-group"><label for="community-title">Titre</label><input class="field-input" id="community-title" required maxlength="70" placeholder="Ex. Le nombre mystérieux"></div>
          <div class="field-group"><label for="community-theme">Thème</label><select class="field-select" id="community-theme">${THEMES.map(theme => `<option>${theme}</option>`).join("")}</select></div>
          <div class="field-group"><label for="community-difficulty">Difficulté estimée</label><select class="field-select" id="community-difficulty">${[1, 2, 3, 4, 5].map(level => `<option value="${level}">${level} étoile${level > 1 ? "s" : ""}</option>`).join("")}</select></div>
          <div class="field-group"><label for="community-answer">Réponse attendue</label><input class="field-input" id="community-answer" required placeholder="Ex. 42 ou 3/4"></div>
          <div class="field-group full"><label for="community-statement">Énoncé</label>${mathKeyboardMarkup("statement")}<textarea class="field-textarea" id="community-statement" required placeholder="Écris ton problème en français, comme dans un message."></textarea></div>
          <div class="field-group full"><label>Aperçu de l'énoncé</label><div id="community-preview" class="preview-box">Ton aperçu mathématique apparaîtra ici…</div></div>
          <div class="field-group full"><label for="community-hints">Trois indices (un par ligne)</label>${mathKeyboardMarkup("hints")}<textarea class="field-textarea" id="community-hints" required placeholder="Indice 1&#10;Indice 2&#10;Indice 3"></textarea></div>
          <div class="field-group full"><label for="community-solution">Correction détaillée</label>${mathKeyboardMarkup("solution")}<textarea class="field-textarea" id="community-solution" required placeholder="Explique la résolution étape par étape, en français."></textarea></div>
          <div class="field-group full">
            <details class="visual-editor">
              <summary>📊 Ajouter un graphique ou une image <span>facultatif</span></summary>
              <div class="visual-editor-content">
                <section class="graph-editor">
                  <div><strong>Tracer des fonctions</strong><p>Une fonction par ligne : x^2, sin(x), sqrt(x) ou 2*x+1.</p></div>
                  <div class="graph-builder-grid">
                    <div class="field-group"><label for="community-graph-expressions">Fonctions y = f(x)</label><textarea class="field-textarea" id="community-graph-expressions" maxlength="600" placeholder="x^2&#10;sin(x)"></textarea></div>
                    <div class="graph-range-fields">
                      <div class="field-group"><label for="community-graph-min">x minimum</label><input class="field-input" type="number" step="any" id="community-graph-min" value="-5"></div>
                      <div class="field-group"><label for="community-graph-max">x maximum</label><input class="field-input" type="number" step="any" id="community-graph-max" value="5"></div>
                    </div>
                  </div>
                  <div id="community-graph-preview" class="visual-preview">Ton graphique facultatif apparaîtra ici.</div>
                  <p id="community-graph-error" class="visual-error" role="status" hidden></p>
                </section>
                <section class="image-editor">
                  <div class="field-group"><label for="community-image">Importer une image</label><input class="field-input" id="community-image" type="file" accept=".png,.jpg,.jpeg,.webp,.gif"><small>PNG, JPG, WebP ou GIF · 6 Mo maximum · l’image sera réduite pour la sauvegarde locale.</small></div>
                  <div id="community-image-preview" class="community-image-preview" hidden><img alt="Aperçu de l’image importée"><button class="secondary-button" type="button" data-remove-community-image>Supprimer l’image</button></div>
                  <p id="community-image-status" class="visual-status" role="status"></p>
                </section>
              </div>
            </details>
          </div>
          <div class="field-group full"><button class="primary-button" type="submit">Soumettre à la communauté</button><span class="hint-count">Les nouvelles propositions apparaissent « En attente ».</span></div>
        </form>
      </section>
      <section style="margin-top:24px"><div class="page-heading"><h2>Problèmes de la communauté</h2></div><div class="community-list">${community.map(problem => renderCommunityCard(problem)).join("")}</div></section>`;
    const statementInput = document.querySelector("#community-statement");
    const preview = document.querySelector("#community-preview");
    statementInput.addEventListener("input", () => {
      preview.textContent = statementInput.value
        ? formatMathShorthand(statementInput.value)
        : "Ton aperçu mathématique apparaîtra ici…";
      mathTypeset();
    });
    const graphPreview = document.querySelector("#community-graph-preview");
    const graphError = document.querySelector("#community-graph-error");
    const updateGraphPreview = () => {
      const expressions = document.querySelector("#community-graph-expressions").value.trim();
      if (!expressions) {
        graphPreview.textContent = "Ton graphique facultatif apparaîtra ici.";
        graphError.hidden = true;
        return;
      }
      try {
        graphPreview.innerHTML = renderCommunityGraph(readCommunityGraph());
        graphError.hidden = true;
      } catch (error) {
        graphPreview.textContent = "Corrige les paramètres pour afficher le graphique.";
        graphError.textContent = error.message;
        graphError.hidden = false;
      }
    };
    ["#community-graph-expressions", "#community-graph-min", "#community-graph-max"].forEach(selector => {
      document.querySelector(selector).addEventListener("input", updateGraphPreview);
    });
    const imageInput = document.querySelector("#community-image");
    const imagePreview = document.querySelector("#community-image-preview");
    const imageStatus = document.querySelector("#community-image-status");
    imageInput.addEventListener("change", async () => {
      const file = imageInput.files && imageInput.files[0];
      if (!file) return;
      communityImageDraft = null;
      imagePreview.hidden = true;
      const extensionIsSupported = /\.(png|jpe?g|webp|gif)$/i.test(file.name);
      if (!extensionIsSupported || (file.type && !file.type.startsWith("image/"))) {
        imageInput.value = "";
        imageStatus.textContent = "Choisis une image PNG, JPG, WebP ou GIF.";
        return;
      }
      if (file.size > 6 * 1024 * 1024) {
        imageInput.value = "";
        imageStatus.textContent = "L’image doit faire 6 Mo ou moins.";
        return;
      }
      const submitButton = document.querySelector("#community-form [type=submit]");
      submitButton.disabled = true;
      imageStatus.textContent = "Préparation de l’image…";
      try {
        const dataUrl = await compressCommunityImage(file);
        communityImageDraft = { dataUrl, name: file.name.slice(0, 100) };
        imagePreview.querySelector("img").src = dataUrl;
        imagePreview.hidden = false;
        imageStatus.textContent = "Image prête à être jointe à la proposition.";
      } catch (error) {
        imageInput.value = "";
        imageStatus.textContent = error.message;
      } finally {
        submitButton.disabled = false;
      }
    });
    main.querySelector("[data-remove-community-image]").addEventListener("click", () => {
      communityImageDraft = null;
      imageInput.value = "";
      imagePreview.querySelector("img").removeAttribute("src");
      imagePreview.hidden = true;
      imageStatus.textContent = "Image supprimée.";
    });
    main.querySelectorAll("[data-math-symbol]").forEach(button => button.addEventListener("click", () => {
      const input = document.querySelector(`#community-${button.dataset.mathTarget}`);
      insertMathAtCursor(input, button.dataset.mathSymbol);
    }));
    main.querySelectorAll("[data-math-builder]").forEach(button => button.addEventListener("click", () => {
      toggleMathBuilder(button.dataset.mathTarget, button.dataset.mathBuilder, button);
    }));
    document.querySelector("#community-form").addEventListener("submit", event => {
      event.preventDefault();
      submitCommunityProblem();
    });
    main.querySelectorAll("[data-vote]").forEach(button => button.addEventListener("click", () => voteCommunity(button.dataset.problem, button.dataset.vote)));
    mathTypeset();
  }

  function renderCommunityCard(problem) {
    const status = problem.status === "validated" ? "Validé" : problem.status === "rejected" ? "Refusé" : "En attente";
    const votes = problem.votes || { like: 0, hard: 0, clear: 0 };
    const voted = problem.voted || {};
    return `<article class="community-card"><div class="challenge-topline"><div><h3>${escapeHtml(problem.title)}</h3><span class="pill">${escapeHtml(problem.theme)} · ${problem.difficulty} ★</span></div><span class="archive-status ${problem.status === "validated" ? "solved" : problem.status === "rejected" ? "failed" : ""}">${status}</span></div>
      <p>${escapeHtml(formatMathShorthand(problem.statement))}</p>
      ${renderCommunityVisual(problem.visual)}
      <div class="vote-row"><button class="vote-button ${voted.like ? "voted" : ""}" data-vote="like" data-problem="${escapeHtml(problem.id)}">👍 Bien aimé · ${votes.like || 0}</button><button class="vote-button ${voted.hard ? "voted" : ""}" data-vote="hard" data-problem="${escapeHtml(problem.id)}">🥵 Difficile · ${votes.hard || 0}</button><button class="vote-button ${voted.clear ? "voted" : ""}" data-vote="clear" data-problem="${escapeHtml(problem.id)}">✍️ Bien posé · ${votes.clear || 0}</button></div></article>`;
  }

  function submitCommunityProblem() {
    const title = document.querySelector("#community-title").value.trim();
    const statement = document.querySelector("#community-statement").value.trim();
    const rawAnswer = document.querySelector("#community-answer").value.trim();
    const hints = document.querySelector("#community-hints").value.split("\n").map(line => line.trim()).filter(Boolean);
    const solution = document.querySelector("#community-solution").value.trim();
    if (!title || !statement || !rawAnswer || !solution || hints.length !== 3) {
      showToast("Complète tous les champs et indique exactement trois indices.");
      return;
    }
    let answer;
    try { answer = parseExpression(rawAnswer); } catch (error) {
      showToast("La réponse doit être un nombre ou une expression simple valide.");
      return;
    }
    let graph;
    try { graph = readCommunityGraph(); } catch (error) {
      showToast(error.message);
      return;
    }
    const normalize = value => value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
    const formattedStatement = formatMathShorthand(statement);
    const duplicate = state.community.some(problem =>
      normalize(problem.title) === normalize(title) &&
      normalize(formatMathShorthand(problem.statement)) === normalize(formattedStatement)
    );
    if (duplicate) {
      showToast("Cette proposition existe déjà dans la communauté.");
      return;
    }
    state.community.unshift({
      id: `community-${Date.now()}`,
      title,
      theme: document.querySelector("#community-theme").value,
      difficulty: Number(document.querySelector("#community-difficulty").value),
      statement: formattedStatement,
      answer,
      hints: hints.map(formatMathShorthand),
      solution: formatMathShorthand(solution),
      visual: graph || communityImageDraft
        ? {
          ...(graph ? { graph } : {}),
          ...(communityImageDraft ? { image: communityImageDraft } : {})
        }
        : null,
      status: "pending",
      author: "Toi",
      votes: { like: 0, hard: 0, clear: 0 },
      voted: {}
    });
    communityImageDraft = null;
    const coinEarned = awardCommunityCoin();
    saveState();
    showToast(coinEarned
      ? "Problème soumis ! Tu gagnes 1 pièce (récompense disponible une fois tous les 7 jours)."
      : "Problème soumis : il est en attente de validation. La récompense de contribution est limitée à une fois tous les 7 jours.");
    renderCommunity();
  }

  function voteCommunity(problemId, voteType) {
    const problem = state.community.find(item => item.id === problemId);
    if (!problem) return;
    problem.votes = problem.votes || { like: 0, hard: 0, clear: 0 };
    problem.voted = problem.voted || {};
    if (problem.voted[voteType]) {
      showToast("Tu as déjà voté sur ce critère.");
      return;
    }
    problem.voted[voteType] = true;
    problem.votes[voteType] = (problem.votes[voteType] || 0) + 1;
    saveState();
    renderCommunity();
  }

  function renderPro() {
    main.innerHTML = `<section class="pro-hero"><div class="eyebrow">MathArena · Mode invité</div><h1>Tout est ouvert.</h1><p>Joue, entraîne-toi par catégorie et consulte tes statistiques sans créer de compte ni souscrire d’abonnement.</p></section>
      <div class="pro-grid">
        <div class="pro-feature"><span>⚡</span><strong>Rush sans limite</strong><span>Enchaîne les parties chronométrées, seul ou par catégorie.</span></div>
        <div class="pro-feature"><span>🗂️</span><strong>Archive complète</strong><span>Retrouve les défis passés et filtre-les par thème ou difficulté.</span></div>
        <div class="pro-feature"><span>📈</span><strong>Statistiques incluses</strong><span>Consulte ta progression et tes résultats par thème sur cet appareil.</span></div>
      </div>
      <section class="panel"><h2>Progression locale</h2><p>Ta progression est enregistrée dans le navigateur de cet appareil. Elle n’est pas synchronisée avec un compte en ligne.</p><div class="result-actions"><button class="primary-button" data-open-rush>Lancer un Rush</button><button class="secondary-button" data-open-archive>Ouvrir l’archive</button></div></section>`;
    main.querySelector("[data-open-rush]").addEventListener("click", () => { currentPage = "rush"; render(); });
    main.querySelector("[data-open-archive]").addEventListener("click", () => { currentPage = "archive"; render(); });
  }

  function renderAdmin() {
    const catalogue = allProblems();
    const pending = state.community.filter(problem => problem.status === "pending");
    const schedule = Object.entries(state.scheduledProblems).sort(([a], [b]) => a.localeCompare(b));
    main.innerHTML = `<section class="page-heading"><div class="eyebrow"><span class="pro-badge">ADMIN</span> Console de modération</div><h1>Administration</h1><p>Programme les défis quotidiens, modère les propositions et maintiens le catalogue local.</p></section>
      <div class="admin-grid">
        <section class="panel"><h2>Programmer le Problème du Jour</h2><form id="schedule-form" class="auth-form">
          <div class="field-group"><label for="schedule-date">Date</label><input class="field-input" type="date" id="schedule-date" required value="${todayKey()}"></div>
          <div class="field-group"><label for="schedule-problem">Problème à afficher</label><select class="field-select" id="schedule-problem">${catalogue.map(problem => `<option value="${escapeHtml(problem.id)}">${escapeHtml(problem.title)} · ${escapeHtml(problem.theme)}</option>`).join("")}</select></div>
          <button class="primary-button" type="submit">Enregistrer la programmation</button>
        </form>
        <div class="admin-list">${schedule.length ? schedule.map(([date, id]) => {
          const problem = catalogue.find(item => item.id === id);
          return `<div class="admin-row"><div class="admin-row-copy"><strong>${escapeHtml(date)}</strong><small>${escapeHtml(problem?.title || "Défi supprimé")}</small></div><button class="danger-button" data-unschedule="${escapeHtml(date)}">Retirer</button></div>`;
        }).join("") : '<p class="hint-count">Aucune programmation spéciale.</p>'}</div></section>
        <section class="panel"><h2>Modération communauté <span class="pill neutral">${pending.length} en attente</span></h2>
          <div class="admin-list">${pending.length ? pending.map(problem => `<article class="admin-card"><h3>${escapeHtml(problem.title)} · ${escapeHtml(problem.theme)}</h3><p>${escapeHtml(formatMathShorthand(problem.statement))}</p>${renderCommunityVisual(problem.visual)}<div class="admin-row-controls"><button class="primary-button" data-moderate="validated" data-community-id="${escapeHtml(problem.id)}">Approuver</button><button class="danger-button" data-moderate="rejected" data-community-id="${escapeHtml(problem.id)}">Refuser</button></div></article>`).join("") : '<div class="empty-state">Aucune proposition à modérer.</div>'}</div>
        </section>
        <section class="panel"><h2>Ajouter au catalogue</h2><form id="admin-problem-form" class="community-form">
          <div class="field-group"><label for="admin-title">Titre</label><input class="field-input" id="admin-title" required maxlength="70"></div>
          <div class="field-group"><label for="admin-theme">Catégorie</label><select class="field-select" id="admin-theme">${THEMES.map(theme => `<option>${escapeHtml(theme)}</option>`).join("")}</select></div>
          <div class="field-group"><label for="admin-difficulty">Difficulté</label><select class="field-select" id="admin-difficulty">${[1, 2, 3, 4, 5].map(level => `<option value="${level}">${level} étoile${level > 1 ? "s" : ""}</option>`).join("")}</select></div>
          <div class="field-group"><label for="admin-answer">Réponse numérique</label><input class="field-input" id="admin-answer" required></div>
          <div class="field-group full"><label for="admin-statement">Énoncé LaTeX</label><textarea class="field-textarea" id="admin-statement" required></textarea></div>
          <div class="field-group full"><label for="admin-hints">Trois indices, un par ligne</label><textarea class="field-textarea" id="admin-hints" required></textarea></div>
          <div class="field-group full"><label for="admin-solution">Correction, une étape par ligne</label><textarea class="field-textarea" id="admin-solution" required></textarea></div>
          <div class="field-group full"><button class="primary-button" type="submit">Ajouter le problème</button></div>
        </form></section>
        <section class="panel"><h2>Catalogue (${catalogue.length})</h2><div class="admin-list">${catalogue.map(problem => `<div class="admin-row">
          <div class="admin-row-copy"><strong>${escapeHtml(problem.title)}</strong><small>${escapeHtml(problem.id)}</small></div>
          <div class="admin-row-controls"><select class="field-select" aria-label="Catégorie de ${escapeHtml(problem.title)}" data-edit-theme="${escapeHtml(problem.id)}">${THEMES.map(theme => `<option ${theme === problem.theme ? "selected" : ""}>${escapeHtml(theme)}</option>`).join("")}</select>
          <select class="field-select" aria-label="Difficulté de ${escapeHtml(problem.title)}" data-edit-difficulty="${escapeHtml(problem.id)}">${[1, 2, 3, 4, 5].map(level => `<option value="${level}" ${level === problem.difficulty ? "selected" : ""}>${level}★</option>`).join("")}</select><button class="danger-button" data-delete-problem="${escapeHtml(problem.id)}" ${catalogue.length <= 1 ? "disabled" : ""}>Supprimer</button></div>
        </div>`).join("")}</div></section>
      </div>
      <p class="auth-note" style="margin-top:16px">Les outils d’administration ne sont pas disponibles en mode invité.</p>`;
    mathTypeset();
    document.querySelector("#schedule-form").addEventListener("submit", event => {
      event.preventDefault();
      const date = document.querySelector("#schedule-date").value;
      const problemId = document.querySelector("#schedule-problem").value;
      if (!date || !allProblems().some(problem => problem.id === problemId)) {
        showToast("Choisis une date et un problème du catalogue.");
        return;
      }
      state.scheduledProblems[date] = problemId;
      delete state.days[date];
      saveState();
      showToast(`Problème programmé pour le ${date}.`);
      renderAdmin();
    });
    document.querySelector("#admin-problem-form").addEventListener("submit", event => {
      event.preventDefault();
      createAdminProblem();
    });
    main.querySelectorAll("[data-unschedule]").forEach(button => button.addEventListener("click", () => {
      delete state.scheduledProblems[button.dataset.unschedule];
      saveState();
      renderAdmin();
    }));
    main.querySelectorAll("[data-moderate]").forEach(button => button.addEventListener("click", () => {
      const problem = state.community.find(item => item.id === button.dataset.communityId);
      if (!problem || problem.status !== "pending") return;
      problem.status = button.dataset.moderate;
      saveState();
      showToast(problem.status === "validated" ? "Problème approuvé." : "Problème refusé.");
      renderAdmin();
    }));
    main.querySelectorAll("[data-edit-theme]").forEach(select => select.addEventListener("change", () => {
      updateProblem(select.dataset.editTheme, "theme", select.value);
    }));
    main.querySelectorAll("[data-edit-difficulty]").forEach(select => select.addEventListener("change", () => {
      updateProblem(select.dataset.editDifficulty, "difficulty", Number(select.value));
    }));
    main.querySelectorAll("[data-delete-problem]").forEach(button => button.addEventListener("click", () => deleteCatalogProblem(button.dataset.deleteProblem)));
  }

  function createAdminProblem() {
    const title = document.querySelector("#admin-title").value.trim();
    const statement = document.querySelector("#admin-statement").value.trim();
    const answerText = document.querySelector("#admin-answer").value.trim();
    const hints = document.querySelector("#admin-hints").value.split("\n").map(line => line.trim()).filter(Boolean);
    const solution = document.querySelector("#admin-solution").value.split("\n").map(line => line.trim()).filter(Boolean);
    let answer;
    try { answer = parseExpression(answerText); } catch (error) {
      showToast("La réponse doit être un nombre ou une expression valide.");
      return;
    }
    if (!title || !statement || hints.length !== 3 || !solution.length) {
      showToast("Complète les champs et indique exactement trois indices.");
      return;
    }
    state.customProblems.push({
      id: `admin-${Date.now()}`,
      title,
      theme: document.querySelector("#admin-theme").value,
      difficulty: Number(document.querySelector("#admin-difficulty").value),
      statement,
      hints,
      answer: { value: answer, tolerance: 0 },
      solution
    });
    saveState();
    showToast("Problème ajouté au catalogue.");
    renderAdmin();
  }

  function updateProblem(problemId, field, value) {
    const custom = state.customProblems.find(problem => problem.id === problemId);
    if (custom) custom[field] = value;
    else {
      state.problemEdits[problemId] = { ...(state.problemEdits[problemId] || {}), [field]: value };
    }
    if (field === "theme") {
      Object.values(state.days).forEach(record => {
        if (record.problemId === problemId) record.theme = value;
      });
    }
    saveState();
    showToast("Catalogue mis à jour.");
    renderAdmin();
  }

  function deleteCatalogProblem(problemId) {
    if (allProblems().length <= 1) {
      showToast("Le catalogue doit garder au moins un problème.");
      return;
    }
    state.customProblems = state.customProblems.filter(problem => problem.id !== problemId);
    if (PROBLEMS.some(problem => problem.id === problemId)) state.removedProblemIds.push(problemId);
    Object.keys(state.scheduledProblems).forEach(date => {
      if (state.scheduledProblems[date] === problemId) delete state.scheduledProblems[date];
    });
    Object.keys(state.days).forEach(date => {
      if (state.days[date].problemId === problemId) delete state.days[date];
    });
    saveState();
    showToast("Problème supprimé du catalogue.");
    renderAdmin();
  }

  function resolvedRecords() {
    return Object.entries(state.days).filter(([, record]) => record.status === "solved");
  }

  function currentStreak() {
    const solved = new Set(resolvedRecords().filter(([, record]) => !record.training).map(([date]) => date));
    let cursor = new Date();
    if (!solved.has(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    let count = 0;
    while (solved.has(todayKey(cursor))) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }

  function addCoins(amount) {
    const added = Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;
    state.coins += added;
    return added;
  }

  function spendCoins(amount) {
    if (state.coins < amount) {
      showToast(`Il te faut ${amount} pièces pour acheter cet indice.`);
      return false;
    }
    state.coins -= amount;
    return true;
  }

  function awardStreakCoins() {
    const streak = currentStreak();
    const streakStart = new Date();
    streakStart.setDate(streakStart.getDate() - streak + 1);
    const cycleStart = todayKey(streakStart);
    const claimed = new Set(state.claimedStreakRewards);
    let earned = 0;
    for (const reward of STREAK_COIN_REWARDS) {
      const rewardKey = `${cycleStart}:${reward.days}`;
      if (streak >= reward.days && !claimed.has(rewardKey)) {
        claimed.add(rewardKey);
        earned += addCoins(reward.coins);
      }
    }
    state.claimedStreakRewards = [...claimed];
    return earned;
  }

  function awardCommunityCoin() {
    if (state.lastCommunityCoinDate &&
        dayNumber(todayKey()) - dayNumber(state.lastCommunityCoinDate) < COMMUNITY_COIN_COOLDOWN_DAYS) {
      return false;
    }
    if (addCoins(1) !== 1) return false;
    state.lastCommunityCoinDate = todayKey();
    return true;
  }

  function bestStreak() {
    const dates = resolvedRecords().filter(([, record]) => !record.training).map(([date]) => date).sort();
    let best = 0;
    let run = 0;
    let previous;
    dates.forEach(date => {
      const current = new Date(`${date}T12:00:00`);
      const isNextDay = previous && Math.round((current - previous) / 86400000) === 1;
      run = isNextDay ? run + 1 : 1;
      best = Math.max(best, run);
      previous = current;
    });
    return best;
  }

  function renderProfile() {
    const solved = resolvedRecords();
    const points = solved.reduce((sum, [, record]) => sum + (record.points || 0), 0);
    const usedHints = solved.filter(([, record]) => record.hints > 0).length;
    const themes = THEMES.map(theme => {
      const total = allProblems().filter(problem => problem.theme === theme).length;
      const count = solved.filter(([, record]) => record.theme === theme).length;
      const percent = total ? Math.min(100, Math.round(count / total * 100)) : 0;
      return `<div class="theme-progress"><div class="progress-label"><strong>${theme}</strong><span>${count}/${total} défi${total > 1 ? "s" : ""}</span></div><div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div></div>`;
    }).join("");
    const recent = solved.slice().sort(([a], [b]) => b.localeCompare(a)).slice(0, 5);
    const rushResults = state.rushHistory;
    const chartResults = rushResults.length ? rushResults.slice(-8) : [{ elo: 1200 }, { elo: 1200 }];
    const eloValues = chartResults.map(item => item.elo);
    const lowElo = Math.min(...eloValues, 1100);
    const highElo = Math.max(...eloValues, 1300);
    const eloPoints = eloValues.map((elo, index) => {
      const x = 12 + index * (376 / Math.max(1, eloValues.length - 1));
      const y = 110 - ((elo - lowElo) / Math.max(1, highElo - lowElo)) * 88;
      return `${x},${y}`;
    }).join(" ");
    const rushByTheme = THEMES.map(theme => {
      const results = rushResults.flatMap(session => session.results || []).filter(result => result.theme === theme);
      const right = results.filter(result => result.correct).length;
      const rate = results.length ? Math.round(right / results.length * 100) : 0;
      return `<div class="theme-progress"><div class="progress-label"><strong>${theme}</strong><span>${rate}% (${right}/${results.length})</span></div><div class="progress-track"><div class="progress-fill" style="width:${rate}%"></div></div></div>`;
    }).join("");
    main.innerHTML = `<section class="page-heading"><div class="eyebrow">Ta progression</div><h1>Profil &amp; statistiques</h1><p>Chaque tentative te rapproche d'une nouvelle idée.</p></section>
      <section class="panel"><h2>Mode invité</h2><p>Tu joues sans compte. Tes résultats restent enregistrés dans le navigateur de cet appareil.</p></section>
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-value">${currentStreak()} 🔥</div><div class="stat-label">Série actuelle</div></div>
        <div class="stat-card"><div class="stat-value">${bestStreak()}</div><div class="stat-label">Meilleure série</div></div>
        <div class="stat-card"><div class="stat-value">${points}</div><div class="stat-label">Points gagnés</div></div>
        <div class="stat-card"><div class="stat-value">${solved.length}</div><div class="stat-label">Défis résolus</div></div>
      </div>
      <section class="panel wallet-panel"><div class="wallet-heading"><div><div class="eyebrow">Récompenses</div><h2>Portefeuille de pièces</h2></div><div class="wallet-balance">🪙 ${state.coins}<small> pièces</small></div></div>
        <p>Les indices coûtent ${HINT_COST} pièces chacun, dans le défi du jour, les archives et Rush. Le solde n'a pas de plafond. Une mauvaise réponse consomme une vie ; une réponse au format invalide n'en consomme pas.</p>
        <ul class="wallet-rules"><li>Défi quotidien : +1 pièce aux jours 3, 7 et 14, puis +3 au jour 30.</li><li>30 jours consécutifs donnent 6 pièces cumulées sur les jalons, soit 3 indices.</li><li>Proposer un problème rapporte 1 pièce, au plus une fois tous les 7 jours.</li></ul>
      </section>
      <div class="profile-columns">
        <section class="panel"><h2>Progression par thème</h2>${themes}</section>
        <section class="panel"><h2>Tes habitudes</h2>
          <div class="theme-progress"><div class="progress-label"><span>Défis résolus sans indice</span><strong>${solved.length - usedHints}</strong></div></div>
          ${recent.length ? `<h2 style="margin-top:24px">Dernières réussites</h2>${recent.map(([date, record]) => `<div class="progress-label"><span>${escapeHtml(formatDate(date, { day: "numeric", month: "short" }))} · ${escapeHtml(record.theme || "")}</span><strong>+${record.points || 0} pts</strong></div>`).join("")}` : `<div class="empty-state"><div class="empty-icon">🧠</div>Ton premier défi t'attend aujourd'hui !</div>`}
        </section>
      </div>
      <div class="profile-columns" style="margin-top:18px">
        <section class="panel"><h2>Progression Rush</h2><div class="progress-label"><span>Elo actuel</span><strong>${state.profile.elo}</strong></div><svg class="elo-chart" viewBox="0 0 400 130" role="img" aria-label="Graphique de progression Elo"><line class="chart-axis" x1="10" y1="110" x2="390" y2="110"></line><line class="chart-axis" x1="10" y1="20" x2="10" y2="110"></line><polyline points="${eloPoints}"></polyline></svg><span class="hint-count">${rushResults.length} session${rushResults.length === 1 ? "" : "s"} jouée${rushResults.length === 1 ? "" : "s"}</span></section>
        <section class="panel"><h2>Réussite par thème</h2>${rushByTheme}</section>
      </div>`;
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 2600);
  }

  document.querySelectorAll(".nav-link, .brand").forEach(button => button.addEventListener("click", event => {
    event.preventDefault();
    const requestedPage = button.dataset.page;
    if (requestedPage === "admin" && !isAdmin()) {
      showToast("Les outils d’administration ne sont pas disponibles en mode invité.");
      return;
    }
    currentPage = requestedPage;
    if (currentPage === "today") selectedDate = todayKey();
    document.querySelector("#sidebar").classList.remove("open");
    document.querySelector("#sidebar-scrim").classList.remove("visible");
    render();
  }));
  document.querySelector("#menu-toggle").addEventListener("click", () => {
    document.querySelector("#sidebar").classList.add("open");
    document.querySelector("#sidebar-scrim").classList.add("visible");
  });
  document.querySelector("#sidebar-scrim").addEventListener("click", () => {
    document.querySelector("#sidebar").classList.remove("open");
    document.querySelector("#sidebar-scrim").classList.remove("visible");
  });
  document.querySelector("#theme-toggle").addEventListener("click", () => {
    const light = document.body.classList.toggle("light");
    localStorage.setItem(THEME_KEY, light ? "light" : "dark");
    document.querySelector("#theme-toggle").setAttribute("aria-label", light ? "Activer le thème sombre" : "Activer le thème clair");
  });
  if (localStorage.getItem(THEME_KEY) === "light") {
    document.body.classList.add("light");
    document.querySelector("#theme-toggle").setAttribute("aria-label", "Activer le thème sombre");
  }
  render();
})();
