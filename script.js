(() => {
  const selected = [
    {name:"Google DeepMind", logo:"images/oss/deepmind.svg", repos:["google-deepmind/formal-conjectures"]},
    {name:"LLVM", logo:"images/oss/llvm.svg", repos:["llvm/llvm-project","llvm/llvm-blog-www"]},
    {name:"Supabase", logo:"images/oss/supabase.svg", repos:["supabase/realtime","supabase/supabase"]},
    {name:"Community", logo:null, repos:["ni5arga/deanonymizer","f3d-app/f3d","mozilla-mobile/mozilla-vpn-client","Nano-Collective/nanocoder","tentse/themecp-frontend-v2"]}
  ];
  const filters = document.querySelector("#org-filters");
  const groups = document.querySelector("#oss-groups");
  const totalEl = document.querySelector("#oss-total");
  if (filters && groups && totalEl) {
    const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
    let records = [];
    let active = "All";
    const repoURL = (repo) => `https://github.com/${repo}`;
    const render = () => {
      const filtered = selected.filter(org => active === "All" || org.name === active);
      const renderGroups = filtered.map((org, index) => {
        const repos = org.repos.map(repo => {
          const matches = records.filter(item => `${item.organization}/${item.repository}`.toLowerCase() === repo.toLowerCase());
          if (!matches.length) return "";
          const closedPRURL = `https://github.com/${repo}/pulls?q=is%3Apr+author%3Asukumarsawant+state%3Aclosed`;
          return `<div class="repo-item"><a href="${closedPRURL}" target="_blank" rel="noopener">${escapeHTML(repo)}</a><span class="repo-prs">${matches.length} PR${matches.length === 1 ? "" : "s"}</span></div>`;
        }).join("");
        const includedRepos = org.repos.filter(repo => records.some(item => `${item.organization}/${item.repository}`.toLowerCase() === repo.toLowerCase()));
        if (!includedRepos.length) return "";
        const count = includedRepos.reduce((sum, repo) => sum + records.filter(item => `${item.organization}/${item.repository}`.toLowerCase() === repo.toLowerCase()).length, 0);
        const logo = org.logo ? `<img src="${org.logo}" alt="" loading="lazy">` : `<span class="community-logo">⌘</span>`;
        return `<section class="oss-group${index === 0 ? " open" : ""}"><button class="oss-group-head" type="button" aria-expanded="${index === 0}" aria-controls="repos-${index}"><span class="org-logo">${logo}</span><span class="org-name">${escapeHTML(org.name)}</span><span class="org-count">${count} PR${count === 1 ? "" : "s"}</span><span class="org-chevron" aria-hidden="true">⌄</span></button><div class="repo-list" id="repos-${index}">${repos}</div></section>`;
      }).join("");
      groups.innerHTML = renderGroups || `<p class="section-note">Contribution data is unavailable right now.</p>`;
      const allClosed = selected.reduce((sum, org) => sum + org.repos.reduce((repoSum, repo) => repoSum + records.filter(item => `${item.organization}/${item.repository}`.toLowerCase() === repo.toLowerCase()).length, 0), 0);
      totalEl.textContent = `${allClosed} PRs`;
      groups.querySelectorAll(".oss-group-head").forEach(button => button.addEventListener("click", () => {
        const group = button.closest(".oss-group");
        const open = group.classList.toggle("open");
        button.setAttribute("aria-expanded", String(open));
      }));
      filters.querySelectorAll(".filter-btn").forEach(button => {
        const isActive = button.dataset.org === active;
        button.setAttribute("aria-pressed", String(isActive));
      });
    };
    filters.innerHTML = ["All", ...selected.map(org => org.name)].map(name => `<button class="filter-btn" type="button" data-org="${escapeHTML(name)}" aria-pressed="${name === active}">${escapeHTML(name)}</button>`).join("");
    filters.addEventListener("click", event => {
      const button = event.target.closest("[data-org]");
      if (!button) return;
      active = button.dataset.org;
      render();
    });
    fetch("contributions.json").then(response => {
      if (!response.ok) throw new Error("Contribution snapshot unavailable");
      return response.json();
    }).then(data => {
      const allowed = new Set(selected.flatMap(org => org.repos.map(repo => repo.toLowerCase())));
      records = data.filter(item => item.state === "closed" && allowed.has(`${item.organization}/${item.repository}`.toLowerCase()));
      render();
    }).catch(() => {
      totalEl.textContent = "";
      groups.innerHTML = `<p class="section-note">Contribution data is temporarily unavailable.</p>`;
    });
  }

  document.querySelectorAll("[data-skill-filter]").forEach(button => button.addEventListener("click", () => {
    const category = button.dataset.skillFilter;
    document.querySelectorAll("[data-skill-filter]").forEach(item => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll("[data-skill]").forEach(skill => {
      skill.classList.toggle("is-hidden", category !== "all" && skill.dataset.skill !== category);
    });
  }));

  const coverVideo = document.querySelector(".cover-video");
  if (coverVideo && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    coverVideo.pause();
    coverVideo.removeAttribute("autoplay");
  }
})();
