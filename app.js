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
  const ADMIN_INVITE_CODE = "ADMIN-2026";
  const RUSH_LIMIT_MS = 3 * 60 * 1000;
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
  let authMode = "signup";
  let practiceTheme = "";
  let practiceIndex = 0;
  let practiceSolved = false;
  let toastTimer;
  let rushTimer;
  state = loadState();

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
      profile: { plan: "free", elo: 1200 },
      users: [],
      customProblems: [],
      removedProblemIds: [],
      problemEdits: {},
      scheduledProblems: {},
      practiceStats: {},
      rushSessions: [],
      rushHistory: [],
      community: [{
        ...COMMUNITY_SEEDS[0],
        votes: { ...COMMUNITY_SEEDS[0].votes },
        voted: {}
      }]
    };
  }

  function loadState() {
    // Cette frontière de stockage pourra plus tard être remplacée par un client Supabase.
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      const loaded = isRecord(saved) ? saved : {};
      loaded.days = isRecord(loaded.days) ? loaded.days : {};
      loaded.profile = isRecord(loaded.profile) ? loaded.profile : {};
      loaded.profile.plan = loaded.profile.plan === "pro" ? "pro" : "free";
      loaded.profile.elo = Number(loaded.profile.elo) || 1200;
      loaded.users = Array.isArray(loaded.users) ? loaded.users : [];
      loaded.customProblems = Array.isArray(loaded.customProblems) ? loaded.customProblems : [];
      loaded.removedProblemIds = Array.isArray(loaded.removedProblemIds) ? loaded.removedProblemIds : [];
      loaded.problemEdits = isRecord(loaded.problemEdits) ? loaded.problemEdits : {};
      loaded.scheduledProblems = isRecord(loaded.scheduledProblems) ? loaded.scheduledProblems : {};
      loaded.practiceStats = isRecord(loaded.practiceStats) ? loaded.practiceStats : {};
      if (!loaded.users.some(user => user.id === loaded.profile.userId)) loaded.profile.userId = null;
      loaded.rushSessions = Array.isArray(loaded.rushSessions) ? loaded.rushSessions : [];
      loaded.rushHistory = Array.isArray(loaded.rushHistory) ? loaded.rushHistory : [];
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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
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
        hints: 0,
        status: "untried",
        points: 0,
        training: dateKey !== todayKey()
      };
    }
    return state.days[dateKey];
  }

  function currentUser() {
    return state.users.find(user => user.id === state.profile.userId) || null;
  }

  function isAdmin() {
    return currentUser()?.role === "admin";
  }

  function formatDate(dateKey, options = { weekday: "long", day: "numeric", month: "long" }) {
    return new Intl.DateTimeFormat("fr-FR", options).format(new Date(`${dateKey}T12:00:00`));
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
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
    document.querySelector("#admin-nav").hidden = !user || user.role !== "admin";
    document.querySelector("#sidebar-name").textContent = user ? user.username : "Invité";
    document.querySelector("#sidebar-role").textContent = user ? (user.role === "admin" ? "Administrateur" : "Joueur") : "Compte local";
    document.querySelector("#sidebar-avatar").textContent = user ? user.username.slice(0, 1).toUpperCase() : "?";
    document.querySelector("#header-role-badge").hidden = !user || user.role !== "admin";
    document.querySelector("#header-role-badge").textContent = user?.role === "admin" ? "ADMIN" : "";
    document.querySelector("#header-streak").textContent = currentStreak();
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
      <div class="eyebrow">${user ? `Bienvenue dans l'arène, ${escapeHtml(user.username)}` : "Prêt·e pour un nouveau défi ?"}</div>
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
            <button class="quick-action" data-home-action="rush"><span class="quick-action-icon">⚡</span><span class="quick-action-copy"><strong>Lancer un Rush</strong><small>3 minutes · 3 vies · Elo en jeu</small></span><span class="profile-arrow">›</span></button>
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
        <div class="category-actions"><button class="primary-button" data-practice-theme="${escapeHtml(theme)}" ${metric.count ? "" : "disabled"}>S'entraîner</button><button class="secondary-button" data-rush-category="${escapeHtml(theme)}" ${metric.count ? "" : "disabled"}>Rush ciblé${state.profile.plan === "pro" ? "" : " · Pro"}</button></div>
      </article>`;
    }).join("");
    main.innerHTML = `<section class="page-heading"><div class="eyebrow">Entraînement ciblé</div><h1>Choisis une catégorie</h1><p>Progresse à ton rythme, mesure tes résultats et lance un Rush ciblé avec Pro.</p></section>
      <div class="category-grid">${cards}</div>`;
    main.querySelectorAll("[data-practice-theme]").forEach(button => button.addEventListener("click", () => startPractice(button.dataset.practiceTheme)));
    main.querySelectorAll("[data-rush-category]").forEach(button => button.addEventListener("click", () => startRush(button.dataset.rushCategory)));
  }

  function startPractice(theme) {
    practiceTheme = theme;
    practiceIndex = 0;
    practiceSolved = false;
    currentPage = "practice";
    render();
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
    main.innerHTML = `<section class="page-heading"><button class="text-button" data-practice-back>← Toutes les catégories</button><div class="eyebrow">${THEME_ICONS[practiceTheme]} Entraînement ciblé</div><h1>${escapeHtml(practiceTheme)}</h1><p>Problème ${practiceIndex % problems.length + 1} sur ${problems.length} · ${stats.solved} résolu${stats.solved > 1 ? "s" : ""}</p></section>
      <article class="challenge-card${practiceSolved ? " win" : ""}">
        <div class="challenge-topline"><span class="pill">${escapeHtml(problem.theme)}</span>${stars(problem.difficulty)}</div>
        <h2 class="challenge-title">${escapeHtml(problem.title)}</h2><div class="statement">${escapeHtml(problem.statement)}</div>
        ${problem.widget ? renderWidget(problem.widget, {}) : ""}
        <form id="practice-form" novalidate><label class="form-label" for="practice-answer">Ta réponse</label><div class="answer-row"><input id="practice-answer" class="answer-input" inputmode="decimal" autocomplete="off" placeholder="Nombre, décimal ou fraction" ${practiceSolved ? "disabled" : ""}><button class="primary-button" type="submit" ${practiceSolved ? "disabled" : ""}>Valider</button></div><p id="practice-feedback" class="feedback" aria-live="polite"></p></form>
        ${practiceSolved ? `<section class="solution-box"><h3>✓ Bonne réponse !</h3>${problem.solution.map((step, index) => `<p class="solution-step"><span class="step-number">${index + 1}</span><span>${escapeHtml(step)}</span></p>`).join("")}<button class="primary-button" data-practice-next>Prochain problème →</button></section>` : ""}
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
          saveState();
          renderCategoryPractice();
        } else {
          saveState();
          feedback.textContent = "Pas encore. Reprends les données de l'énoncé et réessaie.";
          feedback.className = "feedback encourage";
          input.setAttribute("aria-invalid", "true");
        }
      } catch (error) {
        feedback.textContent = error.message;
      }
    });
    const back = main.querySelector("[data-practice-back]");
    if (back) back.addEventListener("click", () => { currentPage = "categories"; render(); });
    const next = main.querySelector("[data-practice-next]");
    if (next) next.addEventListener("click", () => { practiceIndex++; practiceSolved = false; renderCategoryPractice(); });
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
        ? `<div class="status-banner muted">Ce défi a été abandonné. Tu peux toujours revoir la correction.</div>`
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
              <span class="hint-count">Essais : <strong id="attempt-count">${record.attempts}</strong></span>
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
      ? `<button class="text-button" data-action="hint">Débloquer l'indice ${record.hints + 1} <span aria-hidden="true">→</span></button>`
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
        <circle class="point" id="point-p" cx="${px}" cy="${by}" r="10" tabindex="0" role="slider" aria-label="Position du point P" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${x}"></circle>
        <text x="${cx - 18}" y="${cy - 10}">C</text><text x="${ax - 18}" y="${ay + 20}">A</text>
        <text x="${bx + 8}" y="${by + 5}">B</text><text class="point-label" id="point-label" x="${px - 4}" y="${by + 24}">P</text>
        <text x="14" y="130" fill="var(--muted)">6 cm</text><text x="235" y="246" fill="var(--muted)">10 cm</text>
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
        saveState();
        render();
        document.querySelector(".challenge-card").classList.add("win");
      } else {
        saveState();
        feedback.textContent = "Pas tout à fait… Vérifie tes calculs et réessaie, tu peux le faire !";
        feedback.className = "feedback encourage";
        input.setAttribute("aria-invalid", "true");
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
    record.hints++;
    saveState();
    renderChallenge(dateKey);
  }

  function giveUp(dateKey, record) {
    if (record.attempts < 1) {
      showToast("Fais au moins un essai avant de consulter la solution.");
      return;
    }
    record.status = "failed";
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
    const isPro = state.profile.plan === "pro";
    const numberOfDays = isPro ? dayNumber(todayKey()) + 1 : 5;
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
    main.innerHTML = `<section class="page-heading"><div class="eyebrow">Tes défis ${isPro ? '<span class="pro-badge">PRO</span>' : ""}</div><h1>L'archive</h1><p>${isPro ? "Archive complète, filtrable par catégorie et difficulté." : "Les 5 derniers jours sont inclus avec le compte gratuit."}</p></section>
      ${isPro ? `<div class="leaderboard-filters"><select class="field-select" id="archive-theme" aria-label="Filtrer par thème" style="width:auto"><option value="all">Tous les thèmes</option>${THEMES.map(theme => `<option value="${theme}" ${archiveTheme === theme ? "selected" : ""}>${theme}</option>`).join("")}</select><select class="field-select" id="archive-difficulty" aria-label="Filtrer par difficulté" style="width:auto"><option value="all">Toutes les difficultés</option>${[1, 2, 3, 4, 5].map(level => `<option value="${level}" ${archiveDifficulty === String(level) ? "selected" : ""}>${level} étoile${level > 1 ? "s" : ""}</option>`).join("")}</select></div>` : `<div class="status-banner muted">Passe à MathArena Pro pour consulter l'archive complète et utiliser les filtres.</div>`}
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
    const target = Math.min(4, 1 + Math.floor(run.solved / 2));
    const categoryProblems = allProblems().filter(problem => !run.category || problem.theme === run.category);
    let candidates = categoryProblems.filter(problem =>
      problem.difficulty >= target && problem.difficulty <= Math.min(4, target + 1) &&
      !run.seen.includes(problem.id)
    );
    if (!candidates.length) {
      candidates = categoryProblems.filter(problem => !run.seen.includes(problem.id));
      if (!candidates.length) {
        run.seen = [];
        candidates = categoryProblems.length ? categoryProblems : allProblems();
      }
    }
    return candidates[Math.floor(Math.random() * candidates.length)].id;
  }

  function canStartRush() {
    return state.profile.plan === "pro" ||
      !state.rushSessions.some(session => session.date === todayKey());
  }

  function startRush(category) {
    if (state.rush) {
      currentPage = "rush";
      render();
      return;
    }
    if (category && state.profile.plan !== "pro") {
      openProModal("Les sessions Rush par catégorie sont réservées à MathArena Pro.");
      return;
    }
    if (!canStartRush()) {
      openProModal("Tu as déjà joué ta session Rush gratuite aujourd'hui.");
      return;
    }
    const startedAt = Date.now();
    state.rush = {
      date: todayKey(),
      startedAt,
      expiresAt: startedAt + RUSH_LIMIT_MS,
      lives: 3,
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
    state.rush.seen.push(state.rush.problemId);
    saveState();
    currentPage = "rush";
    render();
  }

  function renderRush() {
    const run = state.rush;
    const completedToday = state.rushSessions.some(session => session.date === todayKey());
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
      main.innerHTML = `<section class="page-heading"><div class="eyebrow">Mode compétition ${state.profile.plan === "pro" ? '<span class="pro-badge">PRO</span>' : ""}</div><h1>Puzzle Rush</h1><p>Résous autant de défis que possible avant la fin du chrono. La difficulté monte au fil de ta série.</p></section>
        ${last ? `<div class="status-banner success">Dernière session : ${last.solved} bonne${last.solved > 1 ? "s" : ""} réponse${last.solved > 1 ? "s" : ""}, ${last.score} points · Elo ${last.eloChange >= 0 ? "+" : ""}${last.eloChange}.</div>` : ""}
        <section class="panel rush-card"><div class="rush-hero"><div><div class="eyebrow">3 minutes · 3 vies</div><h2 style="margin:8px 0">Prêt·e pour le sprint ?</h2><p class="hero-subtitle">Réponds vite et juste. Chaque erreur coûte une vie et fait baisser ton Elo.</p></div><div class="rush-clock">03:00</div></div>
          <div class="rush-meta"><span>❤️ ❤️ ❤️</span><span>Elo actuel : <strong>${state.profile.elo}</strong></span></div>
          ${state.profile.plan !== "pro" && completedToday ? `<div class="status-banner muted" style="margin-top:18px">Ta session gratuite du jour est terminée. MathArena Pro débloque le Rush illimité.</div><button class="primary-button" data-action="open-pro">Découvrir Pro</button>` : `<button class="primary-button" data-action="start-rush">${run ? "Reprendre ma session" : "Lancer le Rush"}</button>${state.profile.plan !== "pro" ? '<p class="hint-count" style="margin-top:12px">1 session gratuite par jour · abonnement Pro pour jouer sans limite</p>' : ""}`}
          ${state.profile.plan === "pro" ? `<div class="rush-category-picker"><span class="hint-count" style="width:100%">Rush par catégorie</span>${THEMES.map(theme => `<button class="filter-chip" data-rush-theme="${escapeHtml(theme)}">${THEME_ICONS[theme]} ${escapeHtml(theme)}</button>`).join("")}</div>` : `<p class="hint-count" style="margin-top:13px">Le Rush ciblé par catégorie est inclus dans MathArena Pro.</p>`}
        </section>`;
      const start = main.querySelector('[data-action="start-rush"]');
      if (start) start.addEventListener("click", () => startRush());
      const pro = main.querySelector('[data-action="open-pro"]');
      if (pro) pro.addEventListener("click", () => openProModal("Le Rush illimité fait partie de MathArena Pro."));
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
    main.innerHTML = `<section class="page-heading"><div class="eyebrow">Puzzle Rush · niveau ${Math.min(4, 1 + Math.floor(run.solved / 2))}</div><h1>À toi de jouer !</h1><p>Les réponses justes augmentent ton Elo, les erreurs te coûtent une vie.</p></section>
      <section class="panel rush-card">
        <div class="rush-hero"><div class="rush-meta"><span class="rush-lives" aria-label="${run.lives} vies restantes">${"♥ ".repeat(run.lives)}${"♡ ".repeat(3 - run.lives)}</span><span class="rush-score">Score ${run.score}</span><span>Elo ${state.profile.elo}</span></div><div id="rush-timer" class="rush-clock${seconds <= 20 ? " urgent" : ""}">${timeLabel}</div></div>
        ${run.category ? `<p class="hint-count">Rush ciblé · ${escapeHtml(run.category)}</p>` : ""}
        <div class="rush-track"><div class="rush-track-fill" style="width:${progress}%"></div></div>
        <div class="challenge-topline"><span class="pill">${problem.theme}</span>${stars(problem.difficulty)}</div>
        <h2 class="challenge-title">${escapeHtml(problem.title)}</h2><div class="statement">${problem.statement}</div>
        ${problem.widget ? renderWidget(problem.widget, run) : ""}
        <form id="rush-form" novalidate><label class="form-label" for="rush-answer">Ta réponse</label><div class="answer-row"><input id="rush-answer" class="answer-input" autocomplete="off" inputmode="decimal" placeholder="Nombre ou fraction"><button class="primary-button" type="submit">Valider</button></div><p id="rush-feedback" class="feedback" aria-live="polite"></p></form>
      </section>`;
    mathTypeset();
    const form = document.querySelector("#rush-form");
    form.addEventListener("submit", event => {
      event.preventDefault();
      submitRushAnswer(run, problem);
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

  function submitRushAnswer(run, problem) {
    const input = document.querySelector("#rush-answer");
    const feedback = document.querySelector("#rush-feedback");
    try {
      const answer = parseExpression(input.value);
      const correct = Math.abs(answer - problem.answer.value) <= problem.answer.tolerance;
      run.results.push({ correct, theme: problem.theme });
      const expected = 1 / (1 + Math.pow(10, (1200 - state.profile.elo) / 400));
      const eloDelta = Math.round((20 + problem.difficulty * 4) * ((correct ? 1 : 0) - expected));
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
      if (run.lives <= 0) finishRush("plus de vies");
      else {
        run.problemId = nextRushProblem(run);
        run.seen.push(run.problemId);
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
      <div style="overflow-x:auto"><table class="leaderboard-table"><thead><tr><th>Rang</th><th>Joueur</th><th>${label}</th></tr></thead><tbody>${players.map((player, index) => `<tr class="${player.isMe ? "me" : ""}"><td class="leader-rank">${index + 1}</td><td class="leader-player">${escapeHtml(player.name)}${player.isMe && state.profile.plan === "pro" ? ' <span class="pro-badge">PRO</span>' : ""}</td><td>${player[key]}</td></tr>`).join("")}</tbody></table></div>
      <p class="hint-count" style="margin:14px 0 0">Les autres joueurs sont simulés localement. Un backend sera nécessaire pour un classement partagé en direct.</p></section>`;
    main.querySelectorAll("[data-leader-mode]").forEach(button => button.addEventListener("click", () => {
      leaderboardMode = button.dataset.leaderMode;
      renderLeaderboard();
    }));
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
          <div class="field-group full"><label for="community-statement">Énoncé (LaTeX entre $...$)</label><textarea class="field-textarea" id="community-statement" required placeholder="Écris ton énoncé et entoure les formules de $...$."></textarea></div>
          <div class="field-group full"><label>Aperçu de l'énoncé</label><div id="community-preview" class="preview-box">Ton aperçu mathématique apparaîtra ici…</div></div>
          <div class="field-group full"><label for="community-hints">Trois indices (un par ligne)</label><textarea class="field-textarea" id="community-hints" required placeholder="Indice 1&#10;Indice 2&#10;Indice 3"></textarea></div>
          <div class="field-group full"><label for="community-solution">Correction détaillée</label><textarea class="field-textarea" id="community-solution" required placeholder="Explique la résolution étape par étape."></textarea></div>
          <div class="field-group full"><button class="primary-button" type="submit">Soumettre à la communauté</button><span class="hint-count">Les nouvelles propositions apparaissent « En attente ».</span></div>
        </form>
      </section>
      <section style="margin-top:24px"><div class="page-heading"><h2>Problèmes de la communauté</h2></div><div class="community-list">${community.map(problem => renderCommunityCard(problem)).join("")}</div></section>`;
    const statementInput = document.querySelector("#community-statement");
    const preview = document.querySelector("#community-preview");
    statementInput.addEventListener("input", () => {
      preview.innerHTML = escapeHtml(statementInput.value) || "Ton aperçu mathématique apparaîtra ici…";
      mathTypeset();
    });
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
      <p>${escapeHtml(problem.statement)}</p>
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
    state.community.unshift({
      id: `community-${Date.now()}`,
      title,
      theme: document.querySelector("#community-theme").value,
      difficulty: Number(document.querySelector("#community-difficulty").value),
      statement,
      answer,
      hints,
      solution,
      status: "pending",
      author: "Toi",
      votes: { like: 0, hard: 0, clear: 0 },
      voted: {}
    });
    saveState();
    showToast("Problème soumis : il est maintenant en attente de validation.");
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
    const isPro = state.profile.plan === "pro";
    main.innerHTML = `<section class="pro-hero"><div class="eyebrow">MathArena ${isPro ? '<span class="pro-badge">PRO ACTIF</span>' : "Pro"}</div><h1>Plus de défis. Plus de progression.</h1><p>Une expérience pensée pour celles et ceux qui veulent s'entraîner sans limite, explorer leurs statistiques et retrouver tous leurs défis.</p>
      <div class="plan-switch" aria-label="Simuler un abonnement"><button class="${!isPro ? "active" : ""}" data-plan="free">Gratuit</button><button class="${isPro ? "active" : ""}" data-plan="pro">MathArena Pro</button></div>
      <p class="hint-count" style="margin:12px auto 0">Mode démo : aucun paiement n'est effectué. Le bouton pourra être relié à Stripe Checkout ultérieurement.</p></section>
      <div class="pro-grid">
        <div class="pro-feature"><span>♾️</span><strong>Rush illimité</strong><span>Enchaîne les sessions et fais évoluer ton Elo à chaque partie.</span></div>
        <div class="pro-feature"><span>🗂️</span><strong>Archive complète</strong><span>Explore les défis passés avec des filtres par thème et difficulté.</span></div>
        <div class="pro-feature"><span>📈</span><strong>Stats avancées</strong><span>Visualise ton Elo et ton taux de réussite par thème.</span></div>
      </div>
      <section class="panel"><h2>Ce qui est inclus</h2><div class="profile-columns"><div><p>✓ Problème quotidien et progression locale</p><p>✓ Un Rush par jour et archive des 5 derniers jours</p><p>✓ Classement de démonstration et communauté</p></div><div><p>✓ Toutes les fonctions gratuites</p><p>✓ Sessions Rush sans limite</p><p>✓ Historique complet et statistiques détaillées</p></div></div><button class="primary-button" data-plan="${isPro ? "free" : "pro"}">${isPro ? "Revenir au compte gratuit (démo)" : "Activer Pro (démo)"}</button></section>`;
    main.querySelectorAll("[data-plan]").forEach(button => button.addEventListener("click", () => setPlan(button.dataset.plan)));
  }

  function openProModal(message = "Débloque toutes les façons de t'entraîner avec MathArena Pro.") {
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `<section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="pro-modal-title"><div class="eyebrow">MathArena Pro</div><h2 id="pro-modal-title">Passe au niveau supérieur</h2><p>${escapeHtml(message)}</p><ul><li>Rush illimité et progression Elo</li><li>Archive complète avec filtres</li><li>Graphiques avancés de progression</li></ul><p class="hint-count">Abonnement simulé — aucun paiement réel.</p><div class="modal-actions"><button class="secondary-button" data-close>Plus tard</button><button class="primary-button" data-activate>Activer Pro</button></div></section>`;
    document.body.appendChild(backdrop);
    backdrop.addEventListener("click", event => {
      if (event.target === backdrop || event.target.closest("[data-close]")) backdrop.remove();
      if (event.target.closest("[data-activate]")) { backdrop.remove(); setPlan("pro"); }
    });
  }

  function setPlan(plan) {
    state.profile.plan = plan === "pro" ? "pro" : "free";
    saveState();
    showToast(state.profile.plan === "pro" ? "Mode Pro activé pour cette démonstration !" : "Compte gratuit activé.");
    render();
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
          <div class="admin-list">${pending.length ? pending.map(problem => `<article class="admin-card"><h3>${escapeHtml(problem.title)} · ${escapeHtml(problem.theme)}</h3><p>${escapeHtml(problem.statement)}</p><div class="admin-row-controls"><button class="primary-button" data-moderate="validated" data-community-id="${escapeHtml(problem.id)}">Approuver</button><button class="danger-button" data-moderate="rejected" data-community-id="${escapeHtml(problem.id)}">Refuser</button></div></article>`).join("") : '<div class="empty-state">Aucune proposition à modérer.</div>'}</div>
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
      <p class="auth-note" style="margin-top:16px">Le rôle Admin et le code d'invitation sont simulés côté navigateur : ils ne constituent pas une protection réelle. En production, applique les droits dans Supabase (RLS) et déplace les clés côté serveur.</p>`;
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
    const user = currentUser();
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
    const isPro = state.profile.plan === "pro";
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
    const accountPanel = user
      ? `<section class="panel"><div class="account-summary"><span class="profile-avatar">${escapeHtml(user.username.slice(0, 1).toUpperCase())}</span><div><h2 style="margin:0 0 4px">${escapeHtml(user.username)} ${user.role === "admin" ? '<span class="pro-badge">ADMIN</span>' : ""}</h2><span class="hint-count">${escapeHtml(user.email)} · ${user.role === "admin" ? "Administrateur" : "Joueur"}</span></div></div><p class="auth-note">Compte de démonstration conservé dans ce navigateur. Pour un vrai service, délègue l'authentification à Supabase Auth.</p><button class="secondary-button" data-logout>Se déconnecter</button></section>`
      : `<section class="panel"><h2>Connexion / Inscription</h2><div class="auth-tabs"><button class="${authMode === "signup" ? "active" : ""}" data-auth-mode="signup">Créer un compte</button><button class="${authMode === "login" ? "active" : ""}" data-auth-mode="login">Se connecter</button></div>
        <form class="auth-form" id="auth-form">
          ${authMode === "signup" ? `<div class="field-group"><label for="auth-username">Nom d'utilisateur</label><input class="field-input" id="auth-username" name="username" required maxlength="24" autocomplete="username" placeholder="Ex. Ada"></div>` : ""}
          <div class="field-group"><label for="auth-email">Email</label><input class="field-input" id="auth-email" name="email" type="email" required autocomplete="email" placeholder="toi@exemple.fr"></div>
          <div class="field-group"><label for="auth-password">Mot de passe de démonstration</label><input class="field-input" id="auth-password" name="password" type="password" required minlength="4" autocomplete="${authMode === "signup" ? "new-password" : "current-password"}" placeholder="4 caractères minimum"></div>
          ${authMode === "signup" ? `<div class="field-group"><label for="auth-invite">Code d'invitation Administrateur (facultatif)</label><input class="field-input" id="auth-invite" name="invite" placeholder="Laisser vide pour un compte joueur"></div>` : ""}
          <button class="primary-button" type="submit">${authMode === "signup" ? "Créer mon compte local" : "Connexion"}</button>
          <p id="auth-feedback" class="feedback" aria-live="polite"></p>
        </form>
        <p class="auth-note">Démo locale uniquement : ne saisis pas un vrai mot de passe. Le code de test Admin est <strong>ADMIN-2026</strong> ; en production, cette autorisation devra être vérifiée côté serveur.</p>
      </section>`;
    main.innerHTML = `<section class="page-heading"><div class="eyebrow">Ta progression</div><h1>Profil &amp; statistiques</h1><p>Chaque tentative te rapproche d'une nouvelle idée.</p></section>
      <div class="profile-columns">${accountPanel}<section class="panel"><h2>Abonnement</h2><p class="hero-subtitle">Les avantages Pro sont simulés pour ce prototype.</p><div class="plan-switch" style="margin-top:13px"><button class="${!isPro ? "active" : ""}" data-plan="free">Gratuit</button><button class="${isPro ? "active" : ""}" data-plan="pro">MathArena Pro</button></div>${isPro ? '<span class="pro-badge" style="margin-left:9px">PRO ACTIF</span>' : ""}</section></div>
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-value">${currentStreak()} 🔥</div><div class="stat-label">Série actuelle</div></div>
        <div class="stat-card"><div class="stat-value">${bestStreak()}</div><div class="stat-label">Meilleure série</div></div>
        <div class="stat-card"><div class="stat-value">${points}</div><div class="stat-label">Points gagnés</div></div>
        <div class="stat-card"><div class="stat-value">${solved.length}</div><div class="stat-label">Défis résolus</div></div>
      </div>
      <div class="profile-columns">
        <section class="panel"><h2>Progression par thème</h2>${themes}</section>
        <section class="panel"><h2>Tes habitudes</h2>
          <div class="theme-progress"><div class="progress-label"><span>Défis résolus sans indice</span><strong>${solved.length - usedHints}</strong></div></div>
          ${recent.length ? `<h2 style="margin-top:24px">Dernières réussites</h2>${recent.map(([date, record]) => `<div class="progress-label"><span>${escapeHtml(formatDate(date, { day: "numeric", month: "short" }))} · ${escapeHtml(record.theme || "")}</span><strong>+${record.points || 0} pts</strong></div>`).join("")}` : `<div class="empty-state"><div class="empty-icon">🧠</div>Ton premier défi t'attend aujourd'hui !</div>`}
        </section>
      </div>
      ${isPro ? `<div class="profile-columns" style="margin-top:18px"><section class="panel"><h2>Progression Elo <span class="pro-badge">PRO</span></h2><div class="progress-label"><span>Rush rating</span><strong>${state.profile.elo}</strong></div><svg class="elo-chart" viewBox="0 0 400 130" role="img" aria-label="Graphique de progression Elo"><line class="chart-axis" x1="10" y1="110" x2="390" y2="110"></line><line class="chart-axis" x1="10" y1="20" x2="10" y2="110"></line><polyline points="${eloPoints}"></polyline></svg><span class="hint-count">${rushResults.length} session${rushResults.length === 1 ? "" : "s"} enregistrée${rushResults.length === 1 ? "" : "s"}</span></section><section class="panel"><h2>Taux de réussite par thème <span class="pro-badge">PRO</span></h2>${rushByTheme}</section></div>` : `<section class="panel" style="margin-top:18px"><h2>Statistiques avancées <span class="pro-badge">PRO</span></h2><p class="hero-subtitle">Débloque le graphique Elo et ton taux de réussite par thème avec MathArena Pro.</p><button class="secondary-button" data-open-pro>Découvrir Pro</button></section>`}`;
    main.querySelectorAll("[data-plan]").forEach(button => button.addEventListener("click", () => setPlan(button.dataset.plan)));
    main.querySelectorAll("[data-auth-mode]").forEach(button => button.addEventListener("click", () => {
      authMode = button.dataset.authMode;
      renderProfile();
    }));
    const authForm = main.querySelector("#auth-form");
    if (authForm) authForm.addEventListener("submit", event => {
      event.preventDefault();
      submitAuth();
    });
    const logout = main.querySelector("[data-logout]");
    if (logout) logout.addEventListener("click", logoutUser);
    const openPro = main.querySelector("[data-open-pro]");
    if (openPro) openPro.addEventListener("click", () => openProModal());
  }

  async function passwordDigest(password) {
    if (!globalThis.crypto?.subtle || typeof TextEncoder === "undefined") {
      throw new Error("Le navigateur ne permet pas de vérifier ce compte local. Essaie une version récente de Chrome ou Edge.");
    }
    const bytes = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  async function submitAuth() {
    const form = document.querySelector("#auth-form");
    const feedback = document.querySelector("#auth-feedback");
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim().toLowerCase();
    const password = String(data.get("password") || "");
    try {
      const passwordHash = await passwordDigest(password);
      if (authMode === "signup") {
        const username = String(data.get("username") || "").trim();
        if (state.users.some(user => user.email === email)) {
          feedback.textContent = "Cette adresse est déjà liée à un compte local.";
          return;
        }
        const invite = String(data.get("invite") || "").trim();
        const role = invite === ADMIN_INVITE_CODE ? "admin" : "user";
        const newUser = {
          id: `user-${Date.now()}`,
          username,
          email,
          passwordHash,
          role,
          createdAt: todayKey()
        };
        state.users.push(newUser);
        state.profile.userId = newUser.id;
        state.profile.plan = "free";
        saveState();
        showToast(role === "admin" ? "Compte Admin créé. Les outils de modération sont activés." : "Compte joueur créé. Bienvenue dans l'arène !");
      } else {
        const user = state.users.find(account => account.email === email && account.passwordHash === passwordHash);
        if (!user) {
          feedback.textContent = "Email ou mot de passe incorrect.";
          return;
        }
        state.profile.userId = user.id;
        saveState();
        showToast(`Content de te revoir, ${user.username} !`);
      }
      currentPage = "home";
      render();
    } catch (error) {
      feedback.textContent = error.message;
      console.error("Échec de l'authentification locale.", error);
    }
  }

  function logoutUser() {
    state.profile.userId = null;
    state.profile.plan = "free";
    authMode = "login";
    saveState();
    showToast("Tu es déconnecté·e.");
    render();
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
      showToast("Le panneau d'administration est réservé aux comptes Admin.");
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
