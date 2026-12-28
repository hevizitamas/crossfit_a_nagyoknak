(() => {
  const list = document.getElementById("workout-list");
  const picker = document.getElementById("week-picker");
  const summary = document.getElementById("week-summary");
  const errorBox = document.getElementById("load-error");
  const retry = document.getElementById("retry-button");
  const year = document.getElementById("year");
  const DATA_URL = "data/workouts.json";

  if (year) year.textContent = new Date().getFullYear();

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);

  const formatRange = (start, end) => {
    const opts = {day:"numeric",month:"long"};
    const from = new Date(start + "T12:00:00");
    const to = new Date(end + "T12:00:00");
    return from.toLocaleDateString("hu-HU", opts) + " – " + to.toLocaleDateString("hu-HU", {...opts,year:"numeric"});
  };

  const renderExercise = (exercise) => {
    const href = exercise.demoUrl || "#";
    const hasDemo = href !== "#";
    return `
      <div class="exercise">
        <div class="exercise-line">
          ${exercise.detail ? `<span class="exercise-detail">${escapeHtml(exercise.detail)}</span>` : ""}
          <span class="exercise-name">${hasDemo ? `<a class="movement-link" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(exercise.name)}</a>` : escapeHtml(exercise.name)}${exercise.suffix ? ` <span class="exercise-detail">${escapeHtml(exercise.suffix)}</span>` : ""}</span>
        </div>
        ${hasDemo ? `<a class="demo-link" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">VIDEÓ ↗</a>` : ""}
      </div>`;
  };

  const renderBlock = (block) => {
    const exercises = Array.isArray(block.exercises) ? block.exercises : [];
    return `
      <details class="block">
        <summary>
          <span><span class="block-title">${escapeHtml(block.title)}</span>${block.subtitle ? `<span class="block-subtitle">${escapeHtml(block.subtitle)}</span>` : ""}</span>
          <span class="chevron">＋</span>
        </summary>
        <div class="block-content">
          ${block.instructions ? `<p class="block-note">${escapeHtml(block.instructions)}</p>` : ""}
          ${(() => {
            let html = "";
            let currentGroup = null;
            let groupOpen = false;
            exercises.forEach((exercise) => {
              const nextGroup = exercise.group || null;
              if (nextGroup !== currentGroup) {
                if (groupOpen) html += "</div>";
                currentGroup = nextGroup;
                groupOpen = Boolean(currentGroup);
                if (groupOpen) {
                  const firstInGroup = exercise;
                  html += `<div class="exercise-group">${firstInGroup.groupLabel ? `<div class="exercise-group-label">${escapeHtml(firstInGroup.groupLabel)}</div>` : ""}`;
                }
              }
              html += renderExercise(exercise);
            });
            if (groupOpen) html += "</div>";
            return html;
          })()}
        </div>
      </details>`;
  };

  const renderWorkout = (workout, index) => {
    return `
      <article class="workout-card">
        <div class="workout-top">
          <span class="day-label">${escapeHtml(workout.day || "EDZÉS")}</span>
          <span class="workout-number">SESSION 0${index + 1}</span>
        </div>
        ${(workout.blocks || []).map(renderBlock).join("")}
      </article>`;
  };

  let allWeeks = [];

  function showWeek(weekId) {
    const week = allWeeks.find(item => item.id === weekId) || allWeeks[0];
    if (!week) return;
    summary.innerHTML = `
      <strong>${escapeHtml(week.label)}</strong>
      <span class="summary-divider"></span>
      <span>${escapeHtml(formatRange(week.startDate, week.endDate))}</span>
      <span class="summary-divider"></span>
      <span>${(week.workouts || []).length} edzés</span>
      ${week.isDemo ? '<span class="demo-label">MINTA PROGRAM</span>' : ""}
    `;
    list.innerHTML = (week.workouts || []).map(renderWorkout).join("");
    picker.value = week.id;
  }

  async function load() {
    errorBox.hidden = true;
    try {
      const response = await fetch(DATA_URL + "?v=" + Date.now(), {cache:"no-store"});
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      if (!Array.isArray(data.weeks) || data.weeks.length === 0) throw new Error("Missing weeks");
      allWeeks = data.weeks.slice().sort((a,b) => b.startDate.localeCompare(a.startDate));
      picker.innerHTML = allWeeks.map(w => `<option value="${escapeHtml(w.id)}">${escapeHtml(w.label)}</option>`).join("");
      const current = allWeeks.find(w => w.isCurrent) || allWeeks[0];
      showWeek(current.id);
    } catch (error) {
      console.error("Could not load workout data:", error);
      list.innerHTML = "";
      errorBox.hidden = false;
    }
  }

  picker.addEventListener("change", () => showWeek(picker.value));
  retry.addEventListener("click", load);
  load();
})();