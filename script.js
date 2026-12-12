(() => {
  const organizations = [
    {name:"Google DeepMind", logo:"images/oss/deepmind.svg", repos:["google-deepmind/formal-conjectures"]},
    {name:"LLVM", logo:"images/oss/llvm.svg", repos:["llvm/llvm-project","llvm/llvm-blog-www"]},
    {name:"Supabase", logo:"images/oss/supabase.svg", repos:["supabase/realtime","supabase/supabase"]},
    {name:"Community", logo:null, repos:["ni5arga/deanonymizer","f3d-app/f3d","mozilla-mobile/mozilla-vpn-client","Nano-Collective/nanocoder","tentse/themecp-frontend-v2"]}
  ];
  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));

  const filterRoot = document.querySelector("#org-filters");
  const orgRoot = document.querySelector("#oss-groups");
  const totalRoot = document.querySelector("#oss-total");
  if (filterRoot && orgRoot && totalRoot) {
    let pullRequests = [];
    let activeFilter = "All";
    const renderOrganizations = () => {
      const visible = organizations.filter(org => activeFilter === "All" || activeFilter === org.name);
      orgRoot.innerHTML = visible.map(org => {
        const repoCounts = org.repos.map(repo => ({
          name: repo,
          count: pullRequests.filter(item => `${item.organization}/${item.repository}`.toLowerCase() === repo.toLowerCase()).length
        })).filter(repo => repo.count > 0);
        const count = repoCounts.reduce((sum, repo) => sum + repo.count, 0);
        if (!count) return "";
        const logo = org.logo ? `<img src="${org.logo}" alt="" loading="lazy">` : `<span>⌘</span>`;
        const repoNames = repoCounts.map(repo => repo.name.split("/")[1]).join(" · ");
        return `<article class="org-card"><span class="org-logo">${logo}</span><span class="org-copy"><strong>${escapeHTML(org.name)}</strong><span>${escapeHTML(repoNames)}</span></span><span class="org-stat">${count} PR${count === 1 ? "" : "s"}</span></article>`;
      }).join("");
      const count = pullRequests.length;
      totalRoot.textContent = `${count} PRs`;
      filterRoot.querySelectorAll(".org-filter").forEach(button => {
        const pressed = button.dataset.org === activeFilter;
        button.setAttribute("aria-pressed", String(pressed));
      });
    };
    filterRoot.innerHTML = ["All", ...organizations.map(org => org.name)].map(name => `<button class="org-filter" type="button" data-org="${escapeHTML(name)}" aria-pressed="${name === activeFilter}">${escapeHTML(name)}</button>`).join("");
    filterRoot.addEventListener("click", event => {
      const button = event.target.closest("[data-org]");
      if (!button) return;
      activeFilter = button.dataset.org;
      renderOrganizations();
    });
    fetch("contributions.json").then(response => {
      if (!response.ok) throw new Error("Contribution snapshot unavailable");
      return response.json();
    }).then(data => {
      const repos = new Set(organizations.flatMap(org => org.repos.map(repo => repo.toLowerCase())));
      pullRequests = data.filter(item => item.state === "closed" && repos.has(`${item.organization}/${item.repository}`.toLowerCase()));
      renderOrganizations();
    }).catch(() => {
      totalRoot.textContent = "";
      orgRoot.innerHTML = `<p class="section-note">Contribution information is temporarily unavailable.</p>`;
    });
  }

  fetch("github-activity.json").then(response => {
    if (!response.ok) throw new Error("GitHub activity snapshot unavailable");
    return response.json();
  }).then(activity => {
    const calendar = document.querySelector("#calendar-grid");
    const months = document.querySelector("#month-labels");
    const total = document.querySelector("#activity-total");
    const profileTotal = document.querySelector("#profile-contributions");
    const updated = document.querySelector("#activity-updated");
    if (!calendar || !months) return;
    calendar.innerHTML = activity.days.map(day => `<span class="day-cell" data-level="${day.level}" title="${escapeHTML(day.label || day.date)}" aria-hidden="true"></span>`).join("");
    const monthSeen = new Set();
    const labels = [];
    activity.days.forEach((day, index) => {
      const date = new Date(`${day.date}T00:00:00Z`);
      const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
      if (date.getUTCDate() <= 7 && !monthSeen.has(key)) {
        monthSeen.add(key);
        labels.push(`<span style="left:${Math.floor(index / 7) / 53 * 100}%">${date.toLocaleString("en", {month:"short",timeZone:"UTC"})}</span>`);
      }
    });
    months.innerHTML = labels.join("");
    if (total) total.textContent = activity.count;
    if (profileTotal) profileTotal.textContent = activity.count;
    if (updated) {
      const date = new Date(`${activity.updated}T00:00:00Z`);
      updated.textContent = `Snapshot updated ${date.toLocaleDateString("en", {month:"short",day:"numeric",year:"numeric",timeZone:"UTC"})}`;
    }
  }).catch(() => {
    const updated = document.querySelector("#activity-updated");
    if (updated) updated.textContent = "GitHub activity could not be loaded.";
  });

  const themeToggle = document.querySelector("#theme-toggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const setTheme = theme => {
    document.body.classList.toggle("light", theme === "light");
    if (themeMeta) themeMeta.content = theme === "light" ? "#ffffff" : "#0f0e0e";
    if (themeToggle) themeToggle.setAttribute("aria-label", theme === "light" ? "Switch to dark mode" : "Switch to light mode");
    try { localStorage.setItem("portfolio-theme", theme); } catch {}
  };
  let preferredTheme = "dark";
  try { preferredTheme = localStorage.getItem("portfolio-theme") || "dark"; } catch {}
  setTheme(preferredTheme);
  themeToggle?.addEventListener("click", () => setTheme(document.body.classList.contains("light") ? "dark" : "light"));

  document.querySelectorAll(".menu-panel a").forEach(link => link.addEventListener("click", () => {
    const menu = link.closest("details");
    if (menu) menu.open = false;
  }));

  const coverVideo = document.querySelector(".cover-video");
  if (coverVideo && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    coverVideo.pause();
    coverVideo.removeAttribute("autoplay");
  }
})();
