(function () {
  const DATA = window.RESUME_DATA;
  if (!DATA) return;

  const state = {
    lang: localStorage.getItem("hlw_lang") || "en",
    theme: localStorage.getItem("hlw_theme") || "light",
    courseFilter: "all"
  };

  const els = {
    html: document.documentElement,
    langToggle: document.getElementById("langToggle"),
    themeToggle: document.getElementById("themeToggle"),
    printBtn: document.getElementById("printBtn"),
    brandName: document.getElementById("brandName"),
    heroName: document.getElementById("heroName"),
    heroSubtitle: document.getElementById("heroSubtitle"),
    heroBio: document.getElementById("heroBio"),
    locationText: document.getElementById("locationText"),
    projectsGrid: document.getElementById("projectsGrid"),
    pubList: document.getElementById("pubList"),
    eduSchool: document.getElementById("eduSchool"),
    eduDegree: document.getElementById("eduDegree"),
    eduPeriod: document.getElementById("eduPeriod"),
    courseFilters: document.getElementById("courseFilters"),
    courseGrid: document.getElementById("courseGrid"),
    certAwardList: document.getElementById("certAwardList"),
    certOfficialList: document.getElementById("certOfficialList"),
    certOnlineList: document.getElementById("certOnlineList"),
    skillsGrid: document.getElementById("skillsGrid"),
    leadershipGrid: document.getElementById("leadershipGrid"),
    modalBackdrop: document.getElementById("modalBackdrop"),
    modalTitle: document.getElementById("modalTitle"),
    modalBody: document.getElementById("modalBody"),
    modalClose: document.getElementById("modalClose"),
  };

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
    const activeTrack = DATA.tracks[0];
    const isZh = state.lang === "zh";
    els.heroSubtitle.textContent = isZh ? activeTrack.subtitleZh : activeTrack.subtitleEn;
    els.heroBio.textContent = isZh ? activeTrack.bioZh : activeTrack.bioEn;
  }

  function renderProjects() {
    const isZh = state.lang === "zh";
    const items = DATA.projects;

    els.projectsGrid.innerHTML = items
      .map((p) => {
        const bullets = isZh ? p.bulletsZh : p.bulletsEn;
        return `
        <article class="project-card">
          <div>
            <div class="project-meta">
              <span class="project-period">${p.period}</span>
              <span class="metric-pill">${p.metric}</span>
            </div>
            <h3 class="project-title">${isZh ? p.titleZh : p.titleEn}</h3>
            <div class="project-role">${isZh ? p.roleZh : p.roleEn}</div>
            ${p.awardZh ? `<div class="project-award">🏆 ${isZh ? p.awardZh : p.awardEn}</div>` : ""}
            <ul class="project-bullets">
              ${bullets.map((b) => `<li>${b}</li>`).join("")}
            </ul>
          </div>
          <div class="project-footer">
            <div class="tag-list">
              ${p.tags.slice(0, 4).map((tag) => `<span class="tag">${tag}</span>`).join("")}
            </div>
            <div class="project-actions">
              <button type="button" class="btn-detail" data-project-id="${p.id}">
                ${t("viewDetail")} →
              </button>
              ${p.url ? `<a class="btn-detail" href="${p.url}" target="_blank" rel="noopener noreferrer">${t("viewProject")} ↗</a>` : ""}
              ${p.githubUrl ? `<a class="btn-detail" href="${p.githubUrl}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : ""}
              ${p.extraUrl ? `<a class="btn-detail" href="${p.extraUrl}" target="_blank" rel="noopener noreferrer">${state.lang === "en" ? p.extraLabelEn : p.extraLabelZh} ↗</a>` : ""}
            </div>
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

    const filteredCourses = DATA.coursework.filter((c) => {
      const numericScore = Number(c.score);
      return (
        Number.isFinite(numericScore) &&
        numericScore >= 75 &&
        (state.courseFilter === "all" || c.type === state.courseFilter)
      );
    });

    els.courseGrid.innerHTML = filteredCourses
      .map((c) => {
        const score = `<span class="course-score">${c.score}</span>`;
        return `
      <div class="course-item">
        <span>${isZh ? c.nameZh : c.nameEn}</span>
        ${score}
      </div>`
      })
      .join("");

    els.certAwardList.innerHTML = DATA.awards
      .map(
        (award) => `
      <li class="cert-item">
        <span>${isZh ? award.nameZh : award.nameEn}${award.url ? ` · <a class="award-link" href="${award.url}" target="_blank" rel="noopener noreferrer">${t("viewAward")} ↗</a>` : ""}</span>
        <span class="cert-year">${award.year}</span>
      </li>`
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
          ${grp.items.map((item) => `<span class="tag">${typeof item === "string" ? item : isZh ? item.zh : item.en}</span>`).join("")}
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
      ${proj.awardZh ? `<div class="project-award">🏆 ${isZh ? proj.awardZh : proj.awardEn}</div>` : ""}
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

  function closeModal() {
    els.modalBackdrop.classList.remove("open");
    els.modalBody.innerHTML = "";
  }

  function renderAll() {
    renderI18n();
    renderHeroTrack();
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
