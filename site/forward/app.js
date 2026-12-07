const list = document.querySelector("#forward-list");
const filterHost = document.querySelector("#platform-filters");
const sortControl = document.querySelector("#forward-sort");
const snapshotDate = document.querySelector("#snapshot-date");
const platformCount = document.querySelector("#platform-count");
const itemCount = document.querySelector("#forward-count");
let items = [];
let activePlatform = "all";

const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function ageInDays(date) {
  return Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86400000));
}

function momentumScore(item) {
  const age = ageInDays(item.published_at);
  const freshness = Math.max(0, 15 - age * 0.5);
  const coverage = Math.min(20, new Set((item.coverage || []).map(source => source.publisher)).size * 4);
  return Math.min(100, Math.round(item.stage_points + (item.primary_sources.length ? 15 : 0) + (item.code_sources.length ? 10 : 0) + coverage + freshness));
}

function dateLabel(value) {
  return new Intl.DateTimeFormat("en", {year:"numeric", month:"short", day:"numeric", timeZone:"UTC"}).format(new Date(value));
}

function linkGroup(label, sources) {
  if (!sources || !sources.length) return "";
  const links = sources.map(source => `<a href="${escapeHTML(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(source.label)} ↗</a>`).join("");
  return `<div class="evidence-group"><span class="evidence-heading">${escapeHTML(label)}</span><div class="evidence-links">${links}</div></div>`;
}

function card(item) {
  const score = momentumScore(item);
  const outlets = new Set((item.coverage || []).map(source => source.publisher)).size;
  const coverageLabel = outlets === 1 ? "1 independent publisher" : `${outlets} independent publishers`;
  const platformTags = (item.assets || []).map(asset => `<span class="progress-tag">${escapeHTML(asset)}</span>`).join("");
  return `<article class="progress-card">
    <div class="progress-top">
      <div>
        <div class="progress-meta"><span class="progress-tag">${escapeHTML(item.platform)}</span><span class="progress-tag">${escapeHTML(item.stage_label)}</span>${platformTags}<span>${dateLabel(item.published_at)}</span></div>
        <h3 class="progress-title">${escapeHTML(item.title)}</h3>
        <p class="progress-summary">${escapeHTML(item.summary)}</p>
        <p class="progress-caveat">${escapeHTML(item.caveat)}</p>
      </div>
      <div class="momentum-score" aria-label="Momentum score ${score} out of 100">
        <span class="momentum-value">+${score}</span>
        <span class="momentum-word">Positive</span>
        <div class="momentum-caption">MOMENTUM / 100</div>
      </div>
    </div>
    <div class="momentum-track" aria-hidden="true"><i style="width:${score}%"></i></div>
    <div class="progress-foot">
      <span class="progress-coverage"><strong>${coverageLabel}</strong> · ${escapeHTML(item.stage_label)}</span>
      <button class="evidence-toggle" type="button" aria-expanded="false">Evidence & score details ＋</button>
    </div>
    <div class="evidence-panel">
      ${linkGroup("First-party evidence", item.primary_sources)}
      ${linkGroup("Open code / proposals", item.code_sources)}
      ${linkGroup("Independent coverage counted", item.coverage)}
    </div>
  </article>`;
}

function render() {
  let visible = items.filter(item => activePlatform === "all" || item.platform === activePlatform);
  if (sortControl.value === "score") visible.sort((a, b) => momentumScore(b) - momentumScore(a));
  else visible.sort((a, b) => new Date(b.published_at) - new Date(a.published_at));
  itemCount.textContent = `${visible.length} ${visible.length === 1 ? "development" : "developments"}`;
  list.innerHTML = visible.length ? visible.map(card).join("") : `<div class="forward-empty">No reviewed developments for this platform yet.</div>`;
  list.querySelectorAll(".evidence-toggle").forEach(button => button.addEventListener("click", () => {
    const panel = button.closest(".progress-card").querySelector(".evidence-panel");
    const open = panel.classList.toggle("open");
    button.setAttribute("aria-expanded", String(open));
    button.textContent = open ? "Hide evidence −" : "Evidence & score details ＋";
  }));
}

function setFilter(platform) {
  activePlatform = platform;
  filterHost.querySelectorAll(".platform-filter").forEach(button => {
    const active = button.dataset.platform === platform;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  render();
}

sortControl.addEventListener("change", render);

fetch("data/updates.json", {cache: "no-store"})
  .then(response => { if (!response.ok) throw new Error("The research snapshot is unavailable."); return response.json(); })
  .then(data => {
    items = data.items || [];
    snapshotDate.textContent = `Reviewed ${dateLabel(data.reviewed_at)} · scores recalculate as stories age`;
    const platforms = [...new Set(items.map(item => item.platform))];
    platformCount.textContent = `${platforms.length} platforms · ${items.length} reviewed developments`;
    platforms.forEach(platform => {
      const button = document.createElement("button");
      button.className = "platform-filter";
      button.type = "button";
      button.dataset.platform = platform;
      button.textContent = platform;
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => setFilter(platform));
      filterHost.append(button);
    });
    filterHost.querySelector('[data-platform="all"]').addEventListener("click", () => setFilter("all"));
    render();
  })
  .catch(() => {
    snapshotDate.textContent = "Reviewed source snapshot unavailable";
    list.innerHTML = `<div class="forward-empty">We couldn't load the reviewed snapshot. Please try again later.</div>`;
  });
