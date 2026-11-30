(function () {
  const DATA = window.RESUME_DATA;
  if (!DATA) return;

  const state = {
    lang: localStorage.getItem("hlw_lang") || "zh",
    theme: localStorage.getItem("hlw_theme") || "light",
    track: "all",
    projectCategory: "all",
    courseFilter: "all"
  };

  const els = {
    html: document.documentElement,
    langToggle: document.getElementById("langToggle"),
    themeToggle: document.getElementById("themeToggle"),
    printBtn: document.getElementById("printBtn"),
    copyEmailBtn: document.getElementById("copyEmailBtn"),
    brandName: document.getElementById("brandName"),
    heroName: document.getElementById("heroName"),
    heroSubtitle: document.getElementById("heroSubtitle"),
    heroBio: document.getElementById("heroBio"),
    locationText: document.getElementById("locationText"),
    trackBar: document.getElementById("trackBar"),
    resumeGrid: document.getElementById("resumeGrid"),
    projectFilters: document.getElementById("projectFilters"),
    projectsGrid: document.getElementById("projectsGrid"),
    pubList: document.getElementById("pubList"),
    eduSchool: document.getElementById("eduSchool"),
    eduDegree: document.getElementById("eduDegree"),
    eduPeriod: document.getElementById("eduPeriod"),
    courseFilters: document.getElementById("courseFilters"),
    courseGrid: document.getElementById("courseGrid"),
    certOfficialList: document.getElementById("certOfficialList"),
    certOnlineList: document.getElementById("certOnlineList"),
    skillsGrid: document.getElementById("skillsGrid"),
    leadershipGrid: document.getElementById("leadershipGrid"),
    modalBackdrop: document.getElementById("modalBackdrop"),
    modalTitle: document.getElementById("modalTitle"),
    modalBody: document.getElementById("modalBody"),
    modalClose: document.getElementById("modalClose"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2200);
  }

  function t(key) {
    return DATA.ui[state.lang][key] || key;
  }

  function applyTheme() {
    els.html.setAttribute("data-theme", state.theme);
    els.themeToggle.textContent = state.theme === "dark" ? "☀️" : "🌙";
    localStorage.setItem("hlw_theme", state.theme);
  }

  function renderI18n() {
    const isZh = state.lang === "zh";
    els.html.lang = isZh ? "zh-Hant" : "en";
    els.langToggle.textContent = isZh ? "EN" : "中文";
    els.brandName.textContent = isZh ? DATA.profile.nameZh : DATA.profile.nameEn;
    els.locationText.textContent = isZh ? DATA.profile.locationZh : DATA.profile.locationEn;
    els.heroName.innerHTML = isZh
      ? `${DATA.profile.nameZh} <span class="brand-sub" style="font-size:0.58em;font-weight:700;">${DATA.profile.nameEn}</span>`
      : `${DATA.profile.nameEn} <span class="brand-sub" style="font-size:0.58em;font-weight:700;">${DATA.profile.nameZh}</span>`;

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (DATA.ui[state.lang][key]) {
        node.textContent = DATA.ui[state.lang][key];
      }
    });
  }

  function renderHeroTrack() {
    const activeTrack = DATA.tracks.find((tr) => tr.id === state.track) || DATA.tracks[0];
    const isZh = state.lang === "zh";
    els.heroSubtitle.textContent = isZh ? activeTrack.subtitleZh : activeTrack.subtitleEn;
    els.heroBio.textContent = isZh ? activeTrack.bioZh : activeTrack.bioEn;
  }

  function renderTracksAndResumes() {
    const isZh = state.lang === "zh";
    els.trackBar.innerHTML = DATA.tracks
      .map(
        (tr) => `
      <button
        type="button"
        role="tab"
        aria-selected="${state.track === tr.id}"
        class="track-btn ${state.track === tr.id ? "active" : ""}"
        data-track="${tr.id}">
        ${isZh ? tr.labelZh : tr.labelEn}
      </button>`
      )
      .join("");

    els.trackBar.querySelectorAll("[data-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.track = btn.getAttribute("data-track");
        renderHeroTrack();
        renderTracksAndResumes();
        renderProjects();
      });
    });

    els.resumeGrid.innerHTML = DATA.resumes
      .map((res) => {
        const isMatched = state.track === res.trackId;
        const encodedFile = encodeURI(res.file);
        return `
        <article class="resume-card ${isMatched ? "highlighted" : ""}">
          <div>
            <div class="resume-card-top">
              <span class="track-tag ${res.tagClass}">${isZh ? res.tagLabelZh : res.tagLabelEn}</span>
              <span class="lang-badge">${isMatched ? `★ ${t("highlightedBadge")} · ` : ""}${res.langBadge}</span>
            </div>
            <h3>${isZh ? res.titleZh : res.titleEn}</h3>
            <p>${isZh ? res.descZh : res.descEn}</p>
            <div class="tag-list">
              ${res.highlights.map((h) => `<span class="tag">${h}</span>`).join("")}
            </div>
          </div>
          <div class="resume-actions">
            <button type="button" class="btn-outline" data-preview-pdf="${encodedFile}" data-preview-title="${isZh ? res.titleZh : res.titleEn}">
              👁️ ${t("previewPdf")}
            </button>
            <a class="btn-primary" href="${encodedFile}" download>
              ⬇️ ${t("downloadPdf")}
            </a>
          </div>
        </article>`;
      })
      .join("");

    els.resumeGrid.querySelectorAll("[data-preview-pdf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openPdfModal(btn.getAttribute("data-preview-title"), btn.getAttribute("data-preview-pdf"));
      });
    });
  }

  function renderProjectFilters() {
    const categories = [
      { id: "all", label: t("filterAll") },
      { id: "ai", label: t("filterAi") },
      { id: "finance", label: t("filterFinance") },
      { id: "system", label: t("filterSystem") }
    ];

    els.projectFilters.innerHTML = categories
      .map(
        (cat) => `
      <button type="button" class="filter-pill ${state.projectCategory === cat.id ? "active" : ""}" data-cat="${cat.id}">
        ${cat.label}
      </button>`
      )
      .join("");

    els.projectFilters.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.projectCategory = btn.getAttribute("data-cat");
        renderProjectFilters();
        renderProjects();
      });
    });
  }

  function renderProjects() {
    const isZh = state.lang === "zh";
    let items = DATA.projects.filter(
      (p) => state.projectCategory === "all" || p.categories.includes(state.projectCategory)
    );

    // Put track-matching projects first when a specific track is selected
    if (state.track !== "all") {
      items = [...items].sort((a, b) => {
        const aMatch = a.tracks.includes(state.track) ? 0 : 1;
        const bMatch = b.tracks.includes(state.track) ? 0 : 1;
        return aMatch - bMatch;
      });
    }

    els.projectsGrid.innerHTML = items
      .map((p) => {
        const dimmed = state.track !== "all" && !p.tracks.includes(state.track);
        const bullets = isZh ? p.bulletsZh : p.bulletsEn;
        return `
        <article class="project-card ${dimmed ? "dimmed" : ""}">
          <div>
            <div class="project-meta">
              <span class="project-period">${p.period}</span>
              <span class="metric-pill">${p.metric}</span>
            </div>
            <h3 class="project-title">${isZh ? p.titleZh : p.titleEn}</h3>
            <div class="project-role">${isZh ? p.roleZh : p.roleEn}</div>
            <ul class="project-bullets">
              ${bullets.map((b) => `<li>${b}</li>`).join("")}
            </ul>
          </div>
          <div class="project-footer">
            <div class="tag-list">
              ${p.tags.slice(0, 4).map((tag) => `<span class="tag">${tag}</span>`).join("")}
            </div>
            <button type="button" class="btn-detail" data-project-id="${p.id}">
              ${t("viewDetail")} →
            </button>
          </div>
        </article>`;
      })
      .join("");

    els.projectsGrid.querySelectorAll("[data-project-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const proj = DATA.projects.find((item) => item.id === btn.getAttribute("data-project-id"));
        if (proj) openProjectModal(proj);
      });
    });
  }

  function renderPublications() {
    const isZh = state.lang === "zh";
    els.pubList.innerHTML = DATA.publications
      .map(
        (pub) => `
      <article class="pub-card">
        <div class="pub-venue">${pub.venue}</div>
        <h3 class="pub-title">${pub.title}</h3>
        <div class="pub-meta" style="font-weight:600;margin-bottom:6px;">
          ${isZh ? pub.roleZh : pub.roleEn} · ${isZh ? pub.dateLocationZh : pub.dateLocationEn}
        </div>
        <p class="pub-meta">${isZh ? pub.summaryZh : pub.summaryEn}</p>
      </article>`
      )
      .join("");
  }

  function renderEducationAndCerts() {
    const isZh = state.lang === "zh";
    els.eduSchool.textContent = isZh ? DATA.profile.schoolZh : DATA.profile.schoolEn;
    els.eduDegree.textContent = `${isZh ? DATA.profile.degreeZh : DATA.profile.degreeEn} · GPA ${DATA.profile.gpa}`;
    els.eduPeriod.textContent = isZh ? DATA.profile.gradPeriodZh : DATA.profile.gradPeriodEn;

    const courseBtns = [
      { id: "all", label: t("courseAll") },
      { id: "tech", label: t("courseTech") },
      { id: "fin", label: t("courseFin") }
    ];

    els.courseFilters.innerHTML = courseBtns
      .map(
        (btn) => `
      <button type="button" class="filter-pill ${state.courseFilter === btn.id ? "active" : ""}" data-cfilter="${btn.id}">
        ${btn.label}
      </button>`
      )
      .join("");

    els.courseFilters.querySelectorAll("[data-cfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.courseFilter = btn.getAttribute("data-cfilter");
        renderEducationAndCerts();
      });
    });

    const filteredCourses = DATA.coursework.filter(
      (c) => state.courseFilter === "all" || c.type === state.courseFilter
    );

    els.courseGrid.innerHTML = filteredCourses
      .map(
        (c) => `
      <div class="course-item">
        <span>${isZh ? c.nameZh : c.nameEn}</span>
        <span class="course-score">${c.score}</span>
      </div>`
      )
      .join("");

    els.certOfficialList.innerHTML = DATA.certificatesOfficial
      .map(
        (cert) => `
      <li class="cert-item">
        <span>${isZh ? cert.nameZh : cert.nameEn}</span>
        <span class="cert-year">${cert.year}</span>
      </li>`
      )
      .join("");

    els.certOnlineList.innerHTML = DATA.certificatesOnline
      .map(
        (cert) => `
      <li class="cert-item">
        <span>${isZh ? cert.nameZh : cert.nameEn}</span>
        <span class="cert-year">${cert.year}</span>
      </li>`
      )
      .join("");
  }

  function renderSkillsAndLeadership() {
    const isZh = state.lang === "zh";
    els.skillsGrid.innerHTML = DATA.skills
      .map(
        (grp) => `
      <div class="skill-box">
        <h3>${isZh ? grp.titleZh : grp.titleEn}</h3>
        <div class="tag-list" style="margin-bottom:0;">
          ${grp.items.map((item) => `<span class="tag">${item}</span>`).join("")}
        </div>
      </div>`
      )
      .join("");

    els.leadershipGrid.innerHTML = DATA.leadership
      .map(
        (lead) => `
      <article class="lead-card">
        <h3>${isZh ? lead.titleZh : lead.titleEn}</h3>
        <div class="lead-org">${isZh ? lead.orgZh : lead.orgEn}</div>
        <p>${isZh ? lead.descZh : lead.descEn}</p>
      </article>`
      )
      .join("");
  }

  function openProjectModal(proj) {
    const isZh = state.lang === "zh";
    const detail = isZh ? proj.detailZh : proj.detailEn;
    els.modalTitle.textContent = isZh ? proj.titleZh : proj.titleEn;
    els.modalBody.innerHTML = `
      <div class="project-meta" style="margin-bottom:16px;">
        <span class="project-role" style="margin:0;">${isZh ? proj.roleZh : proj.roleEn} · ${proj.period}</span>
        <span class="metric-pill">${proj.metric}</span>
      </div>
      <div class="detail-section">
        <h4>${t("modalChallenge")}</h4>
        <p>${detail.challenge}</p>
      </div>
      <div class="detail-section">
        <h4>${t("modalApproach")}</h4>
        <p>${detail.approach}</p>
      </div>
      <div class="detail-section">
        <h4>${t("modalImpact")}</h4>
        <p>${detail.impact}</p>
      </div>
      <div class="detail-section" style="margin-bottom:0;">
        <h4>${t("modalTech")}</h4>
        <div class="tag-list" style="margin-bottom:0;">
          ${proj.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}
        </div>
      </div>
    `;
    els.modalBackdrop.classList.add("open");
  }

  function openPdfModal(title, url) {
    els.modalTitle.textContent = title;
    els.modalBody.innerHTML = `
      <div style="display:flex;justify-content:flex-end;gap:10px;margin-bottom:12px;">
        <a class="btn-outline" href="${url}" target="_blank" rel="noopener noreferrer">↗️ ${t("openInNewTab")}</a>
        <a class="btn-primary" href="${url}" download>⬇️ ${t("downloadPdf")}</a>
      </div>
      <iframe class="pdf-frame" src="${url}" title="${title}"></iframe>
    `;
    els.modalBackdrop.classList.add("open");
  }

  function closeModal() {
    els.modalBackdrop.classList.remove("open");
    els.modalBody.innerHTML = "";
  }

  function renderAll() {
    renderI18n();
    renderHeroTrack();
    renderTracksAndResumes();
    renderProjectFilters();
    renderProjects();
    renderPublications();
    renderEducationAndCerts();
    renderSkillsAndLeadership();
  }

  // Event Listeners
  els.langToggle.addEventListener("click", () => {
    state.lang = state.lang === "zh" ? "en" : "zh";
    localStorage.setItem("hlw_lang", state.lang);
    renderAll();
  });

  els.themeToggle.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
  });

  els.printBtn.addEventListener("click", () => window.print());

  els.copyEmailBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(DATA.profile.email);
      showToast(t("copiedEmail"));
    } catch {
      showToast(DATA.profile.email);
    }
  });

  els.modalClose.addEventListener("click", closeModal);
  els.modalBackdrop.addEventListener("click", (e) => {
    if (e.target === els.modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && els.modalBackdrop.classList.contains("open")) {
      closeModal();
    }
  });

  applyTheme();
  renderAll();
})();
