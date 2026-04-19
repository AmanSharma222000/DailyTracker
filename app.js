const STORAGE_KEY = "daily-tracker-30-day-reset";
const CHALLENGE_LENGTH = 30;

const coreHabits = [
  {
    id: "gym",
    title: "Gym session",
    description: "Show up and complete your workout."
  },
  {
    id: "clean_day",
    title: "No masturbation",
    description: "Stay aligned with your discipline goal today."
  },
  {
    id: "no_porn",
    title: "No porn",
    description: "Keep your environment and inputs clean."
  },
  {
    id: "three_meals",
    title: "3 meals",
    description: "Eat three proper meals across the day."
  },
  {
    id: "home_prepared",
    title: "Meals prepared by me",
    description: "Take ownership of how your food is made."
  }
];

const optionalHabitCatalog = [
  { id: "water", title: "Enough water", description: "Hydration makes consistency easier.", enabled: true },
  { id: "sleep", title: "7-8 hours sleep", description: "Protect recovery and discipline.", enabled: true },
  { id: "walk", title: "10-minute walk", description: "An easy movement win on busy days.", enabled: true },
  { id: "stretch", title: "Stretching or mobility", description: "Keep your body loose and ready.", enabled: true },
  { id: "meditation", title: "10-minute meditation", description: "Train focus and calm under pressure.", enabled: false },
  { id: "reading", title: "Read 10 pages", description: "Build a small daily growth habit.", enabled: false },
  { id: "junk_food", title: "Avoid junk food", description: "Reduce easy setbacks around cravings.", enabled: true }
];

const baseOptionalHabitIds = new Set(optionalHabitCatalog.map((habit) => habit.id));

const weeklyPrompts = [
  "Week 1 reflection: What made your cleanest days easier to protect?",
  "Week 2 reflection: Which routines are starting to feel automatic?",
  "Week 3 reflection: Where are you still negotiating with yourself?",
  "Week 4 reflection: What do you want to carry past day 30?"
];

const encouragements = [
  "Consistency beats intensity. Protect the basics and let momentum do its work.",
  "A strong day is usually built from simple decisions repeated on time.",
  "If today was messy, reset with the next meal, the next walk, or the next hour.",
  "Discipline gets lighter when your environment supports it.",
  "Progress is not about perfection. It is about returning quickly."
];

const recoveryGuide = {
  gym: "If gym was missed, lower the barrier tomorrow. Pack clothes tonight and decide the session time now.",
  clean_day: "If the urge felt strong, shorten the gap between trigger and response. Get up, change rooms, and move your body fast.",
  no_porn: "If porn was the miss, protect your environment first. Remove triggers, limit alone scrolling, and choose a shutdown time.",
  three_meals: "If meals slipped, pre-decide tomorrow's meal times and keep one easy protein option ready.",
  home_prepared: "If you did not cook, make the next day easier with prep tonight: chop, soak, portion, or batch one item.",
  water: "Keep one bottle visible at your desk or bedside so hydration stops depending on memory.",
  sleep: "Protect the hour before bed. Dim lights, put the phone away, and aim for the same sleep window.",
  walk: "A short walk still counts. Tie it to something fixed like after lunch or right after work.",
  stretch: "Two minutes is enough to restart. Do one mobility flow before showering or bedtime.",
  meditation: "Keep meditation small and repeatable. One quiet timer is better than waiting for the perfect session.",
  reading: "Leave the book where you sit most often so reading becomes the easier option.",
  junk_food: "Remove the easy default. When possible, do not keep junk food within arm's reach at home."
};

const els = {
  todayHeading: document.getElementById("todayHeading"),
  completionBadge: document.getElementById("completionBadge"),
  currentStreak: document.getElementById("currentStreak"),
  perfectDays: document.getElementById("perfectDays"),
  overallProgress: document.getElementById("overallProgress"),
  motivationText: document.getElementById("motivationText"),
  coreHabits: document.getElementById("coreHabits"),
  optionalHabits: document.getElementById("optionalHabits"),
  optionalHabitToggles: document.getElementById("optionalHabitToggles"),
  openHabitModalButton: document.getElementById("openHabitModalButton"),
  dailyNotes: document.getElementById("dailyNotes"),
  weeklyPrompt: document.getElementById("weeklyPrompt"),
  weeklyReflectionField: document.getElementById("weeklyReflectionField"),
  weeklyReflection: document.getElementById("weeklyReflection"),
  calendarHeading: document.getElementById("calendarHeading"),
  calendarMeta: document.getElementById("calendarMeta"),
  calendarWeekdays: document.getElementById("calendarWeekdays"),
  calendarGrid: document.getElementById("calendarGrid"),
  selectedDayDetails: document.getElementById("selectedDayDetails"),
  strongestHabit: document.getElementById("strongestHabit"),
  strongestHabitMeta: document.getElementById("strongestHabitMeta"),
  weakestHabit: document.getElementById("weakestHabit"),
  weakestHabitMeta: document.getElementById("weakestHabitMeta"),
  bestStreak: document.getElementById("bestStreak"),
  completedDays: document.getElementById("completedDays"),
  habitBars: document.getElementById("habitBars"),
  recoveryTips: document.getElementById("recoveryTips"),
  challengeSummary: document.getElementById("challengeSummary"),
  dailyForm: document.getElementById("dailyForm"),
  markRestButton: document.getElementById("markRestButton"),
  resetChallengeButton: document.getElementById("resetChallengeButton"),
  exportButton: document.getElementById("exportButton"),
  habitModal: document.getElementById("habitModal"),
  habitModalForm: document.getElementById("habitModalForm"),
  customHabitTitle: document.getElementById("customHabitTitle"),
  customHabitDescription: document.getElementById("customHabitDescription"),
  cancelHabitModalButton: document.getElementById("cancelHabitModalButton"),
  habitCardTemplate: document.getElementById("habitCardTemplate")
};

let appState = loadState();
let selectedDay = appState.currentDay;

render();
bindEvents();

function bindEvents() {
  els.dailyForm.addEventListener("submit", (event) => {
    event.preventDefault();
    saveCurrentDay();
  });

  els.markRestButton.addEventListener("click", () => {
    const day = getDay(selectedDay);
    day.habits = {};
    day.notes = "";
    persist();
    render();
  });

  els.resetChallengeButton.addEventListener("click", () => {
    const confirmed = window.confirm("Start over and clear your saved 30-day progress?");
    if (!confirmed) {
      return;
    }

    appState = createInitialState();
    selectedDay = appState.currentDay;
    persist();
    render();
  });

  els.exportButton.addEventListener("click", () => {
    const payload = JSON.stringify(appState, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "30-day-reset-progress.json";
    anchor.click();
    URL.revokeObjectURL(url);
  });

  els.openHabitModalButton.addEventListener("click", () => {
    els.customHabitTitle.value = "";
    els.customHabitDescription.value = "";
    els.habitModal.showModal();
  });

  els.cancelHabitModalButton.addEventListener("click", () => {
    els.habitModal.close();
  });

  els.habitModalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addCustomHabit();
  });
}

function render() {
  renderHabitCards();
  renderHeader();
  renderCalendar();
  renderSelectedDay();
  renderInsights();
  renderSummary();
}

function renderHabitCards() {
  renderOptionalToggles();
  renderHabitSection(els.coreHabits, coreHabits, false);
  const enabledOptionalHabits = appState.optionalHabits.filter((habit) => habit.enabled);
  renderHabitSection(els.optionalHabits, enabledOptionalHabits, true);
}

function renderOptionalToggles() {
  els.optionalHabitToggles.innerHTML = "";

  appState.optionalHabits.forEach((habit) => {
    const label = document.createElement("label");
    label.className = "toggle-pill";
    const removable = !baseOptionalHabitIds.has(habit.id);
    label.innerHTML = `
      <input type="checkbox" ${habit.enabled ? "checked" : ""}>
      <span>${habit.title}</span>
      ${removable ? "<button type='button' class='mini-remove'>Remove</button>" : ""}
    `;

    const input = label.querySelector("input");
    input.addEventListener("change", () => {
      habit.enabled = input.checked;
      appState.days.forEach((day) => {
        if (!habit.enabled) {
          delete day.habits[habit.id];
        }
      });
      persist();
      render();
    });

    if (removable) {
      const removeButton = label.querySelector(".mini-remove");
      removeButton.addEventListener("click", () => {
        appState.optionalHabits = appState.optionalHabits.filter((item) => item.id !== habit.id);
        appState.days.forEach((day) => {
          delete day.habits[habit.id];
        });
        persist();
        render();
      });
    }

    els.optionalHabitToggles.appendChild(label);
  });
}

function renderHabitSection(container, habits, optional) {
  container.innerHTML = "";
  const day = getDay(selectedDay);

  habits.forEach((habit) => {
    const fragment = els.habitCardTemplate.content.cloneNode(true);
    const label = fragment.querySelector(".habit-card");
    const input = fragment.querySelector("input");
    const title = fragment.querySelector("strong");
    const description = fragment.querySelector("small");

    input.checked = Boolean(day.habits[habit.id]);
    input.dataset.habitId = habit.id;
    title.textContent = habit.title;
    description.textContent = optional
      ? `${habit.description} Optional habit.`
      : habit.description;

    input.addEventListener("change", () => {
      day.habits[habit.id] = input.checked;
      persist();
      renderHeader();
      renderCalendar();
      renderInsights();
      renderSummary();
      renderSelectedDay();
    });

    container.appendChild(label);
  });

  if (optional && habits.length === 0) {
    container.innerHTML = "<p class='empty-state'>No optional habits are enabled yet.</p>";
  }

  els.dailyNotes.value = day.notes || "";
  updateWeeklyPrompt(selectedDay);
}

function renderHeader() {
  const today = getDay(appState.currentDay);
  const currentHabits = getActiveHabitIds();
  const completedCoreCount = coreHabits.filter((habit) => today.habits[habit.id]).length;
  const completionRate = Math.round((completedCoreCount / coreHabits.length) * 100);
  const perfectDays = appState.days.filter((day) => isPerfectCoreDay(day)).length;
  const overallProgress = Math.round((appState.days.filter((day) => hasAnyHabitData(day)).length / CHALLENGE_LENGTH) * 100);

  els.todayHeading.textContent = `Day ${appState.currentDay} of ${CHALLENGE_LENGTH}`;
  els.completionBadge.textContent = `${completionRate}% complete`;
  els.currentStreak.textContent = `${calculateCurrentStreak()} days`;
  els.perfectDays.textContent = String(perfectDays);
  els.overallProgress.textContent = `${overallProgress}%`;
  els.motivationText.textContent = buildMotivation(today, currentHabits);
}

function renderCalendar() {
  const startDate = getChallengeStartDate();
  const calendarDays = buildCalendarDays(startDate);
  const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  els.calendarHeading.textContent = formatMonthRange(calendarDays);
  els.calendarMeta.textContent = `Challenge started on ${formatLongDate(startDate)}. Tap any date to see how many items you completed that day.`;
  els.calendarWeekdays.innerHTML = weekdayLabels.map((label) => `<span>${label}</span>`).join("");
  els.calendarGrid.innerHTML = "";

  calendarDays.forEach((entry) => {
    if (!entry.day) {
      const blankCell = document.createElement("div");
      blankCell.className = "calendar-day blank";
      blankCell.setAttribute("aria-hidden", "true");
      blankCell.innerHTML = `
        <div class="calendar-day-top">
          <span class="calendar-day-number"></span>
        </div>
      `;
      els.calendarGrid.appendChild(blankCell);
      return;
    }

    const day = entry.day;
    const coreCompleted = coreHabits.filter((habit) => day.habits[habit.id]).length;
    const enabledOptionalHabits = appState.optionalHabits.filter((habit) => habit.enabled);
    const optionalCompleted = enabledOptionalHabits.filter((habit) => day.habits[habit.id]).length;
    const totalCompleted = coreCompleted + optionalCompleted;
    const totalTracked = coreHabits.length + enabledOptionalHabits.length;
    const hasEntry = hasAnyHabitData(day) || Boolean(day.notes);
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "calendar-day";

    if (day.dayNumber === appState.currentDay) {
      cell.classList.add("today");
    }

    if (day.dayNumber === selectedDay) {
      cell.classList.add("selected");
    }

    if (coreCompleted === coreHabits.length) {
      cell.classList.add("complete");
    } else if (hasEntry) {
      cell.classList.add("missed");
    }

    cell.innerHTML = `
      <div class="calendar-day-top">
        <span class="calendar-day-number">${entry.date.getDate()}</span>
        <small>Day ${day.dayNumber}</small>
      </div>
      <div class="calendar-day-body">
        <strong>${formatShortDate(entry.date)}</strong>
        <span class="calendar-day-status">${totalCompleted}/${totalTracked} items</span>
        <small>${coreCompleted}/${coreHabits.length} core habits</small>
      </div>
    `;

    cell.addEventListener("click", () => {
      selectedDay = day.dayNumber;
      render();
    });

    els.calendarGrid.appendChild(cell);
  });
}

function renderSelectedDay() {
  const day = getDay(selectedDay);
  const date = getDateForDay(day.dayNumber);
  const enabledOptionalHabits = appState.optionalHabits.filter((habit) => habit.enabled);
  const totalCompleted = [...coreHabits, ...enabledOptionalHabits].filter((habit) => day.habits[habit.id]).length;
  const totalTracked = coreHabits.length + enabledOptionalHabits.length;
  const allHabits = [...coreHabits, ...appState.optionalHabits.filter((habit) => habit.enabled)];
  const chips = allHabits.map((habit) => {
    const on = Boolean(day.habits[habit.id]);
    return `<span class="chip ${on ? "" : "off"}">${habit.title}: ${on ? "Done" : "Missed"}</span>`;
  }).join("");

  const notes = day.notes ? `<p class="day-note"><strong>Notes:</strong> ${escapeHtml(day.notes)}</p>` : "<p class='day-note'>No notes for this day yet.</p>";
  const weekly = day.weeklyReflection ? `<p class="day-note"><strong>Weekly reflection:</strong> ${escapeHtml(day.weeklyReflection)}</p>` : "";

  els.selectedDayDetails.innerHTML = `
    <h3>${formatLongDate(date)}</h3>
    <p><strong>Day ${day.dayNumber}</strong> with ${totalCompleted}/${totalTracked} completed items.</p>
    <p>${isPerfectCoreDay(day) ? "Perfect core day. Keep protecting the basics." : "Progress over perfection. Use the misses as feedback, not identity."}</p>
    <div class="detail-habits">${chips}</div>
    ${notes}
    ${weekly}
  `;
}

function renderInsights() {
  const stats = buildHabitStats();
  const entries = Object.values(stats);
  const sorted = [...entries].sort((left, right) => right.rate - left.rate);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];
  const completedDays = appState.days.filter((day) => hasAnyHabitData(day) || Boolean(day.notes)).length;

  if (strongest) {
    els.strongestHabit.textContent = strongest.title;
    els.strongestHabitMeta.textContent = `${strongest.rate}% completion`;
    els.weakestHabit.textContent = weakest.title;
    els.weakestHabitMeta.textContent = `${weakest.rate}% completion`;
  }

  els.bestStreak.textContent = `${calculateBestOverallStreak()} days`;
  els.completedDays.textContent = String(completedDays);

  els.habitBars.innerHTML = "";
  entries.forEach((entry) => {
    const bar = document.createElement("div");
    bar.className = "habit-bar";
    bar.innerHTML = `
      <div class="habit-bar-top">
        <span>${entry.title}</span>
        <span>${entry.rate}%</span>
      </div>
      <div class="habit-bar-track">
        <div class="habit-bar-fill" style="width: ${entry.rate}%"></div>
      </div>
    `;
    els.habitBars.appendChild(bar);
  });

  renderRecoveryTips(stats);
}

function renderRecoveryTips(stats) {
  const today = getDay(appState.currentDay);
  const missedToday = Object.keys(stats).filter((habitId) => stats[habitId].tracked && !today.habits[habitId]);
  const tips = missedToday.length ? missedToday.slice(0, 3) : getLowestHabitIds(stats, 3);

  els.recoveryTips.innerHTML = "";
  tips.forEach((habitId) => {
    const card = document.createElement("div");
    card.className = "tip-card";
    card.innerHTML = `
      <strong>${stats[habitId].title}</strong>
      <span>${recoveryGuide[habitId]}</span>
    `;
    els.recoveryTips.appendChild(card);
  });
}

function renderSummary() {
  const completionCount = appState.days.filter((day) => isPerfectCoreDay(day)).length;
  const strongest = topHabitByRate("desc");
  const weakest = topHabitByRate("asc");
  const avgCore = averageCoreCompletion();
  const reflectionCount = appState.days.filter((day) => day.notes.trim()).length;

  els.challengeSummary.innerHTML = `
    <div class="summary-grid">
      <div class="summary-metric">
        <span>Perfect days</span>
        <strong>${completionCount}</strong>
      </div>
      <div class="summary-metric">
        <span>Average core completion</span>
        <strong>${avgCore}%</strong>
      </div>
      <div class="summary-metric">
        <span>Days with notes</span>
        <strong>${reflectionCount}</strong>
      </div>
    </div>
    <p><strong>Strongest habit:</strong> ${strongest.title} at ${strongest.rate}%.</p>
    <p><strong>Weakest habit:</strong> ${weakest.title} at ${weakest.rate}%. This is a useful place to simplify your environment and reduce friction.</p>
    <p>${buildEndSummaryMessage(completionCount, avgCore)}</p>
  `;
}

function saveCurrentDay() {
  const day = getDay(selectedDay);
  day.notes = els.dailyNotes.value.trim();
  day.weeklyReflection = els.weeklyReflection.value.trim();

  if (selectedDay === appState.currentDay && appState.currentDay < CHALLENGE_LENGTH) {
    appState.currentDay += 1;
    selectedDay = appState.currentDay;
  }

  persist();
  render();
}

function updateWeeklyPrompt(dayNumber) {
  if (dayNumber % 7 !== 0) {
    els.weeklyPrompt.classList.add("hidden");
    els.weeklyPrompt.textContent = "";
    els.weeklyReflectionField.classList.add("hidden");
    els.weeklyReflection.value = "";
    return;
  }

  const promptIndex = Math.min(Math.floor(dayNumber / 7) - 1, weeklyPrompts.length - 1);
  const day = getDay(dayNumber);
  els.weeklyPrompt.classList.remove("hidden");
  els.weeklyPrompt.textContent = weeklyPrompts[promptIndex];
  els.weeklyReflectionField.classList.remove("hidden");
  els.weeklyReflection.value = day.weeklyReflection || "";
}

function buildMotivation(today) {
  const coreDone = coreHabits.filter((habit) => today.habits[habit.id]).length;

  if (coreDone === coreHabits.length) {
    return "Perfect day. Protect the evening, write a short reflection, and come back tomorrow with the same standards.";
  }

  if (coreDone >= 3) {
    return "You are moving well today. Finish strong with the remaining basics and keep the day clean.";
  }

  return encouragements[(appState.currentDay + coreDone) % encouragements.length];
}

function buildHabitStats() {
  const trackedHabits = [...coreHabits, ...appState.optionalHabits.filter((habit) => habit.enabled)];
  const stats = {};

  trackedHabits.forEach((habit) => {
    let completed = 0;
    let tracked = 0;

    appState.days.forEach((day) => {
      if (habit.id in day.habits) {
        tracked += 1;
        if (day.habits[habit.id]) {
          completed += 1;
        }
      }
    });

    stats[habit.id] = {
      id: habit.id,
      title: habit.title,
      completed,
      tracked,
      rate: tracked === 0 ? 0 : Math.round((completed / tracked) * 100)
    };
  });

  return stats;
}

function addCustomHabit() {
  const title = els.customHabitTitle.value.trim();
  const description = els.customHabitDescription.value.trim();

  if (!title) {
    window.alert("Please enter a habit name.");
    return;
  }

  const id = slugifyHabit(title);
  const exists = appState.optionalHabits.some((habit) => habit.id === id)
    || coreHabits.some((habit) => habit.id === id);

  if (exists) {
    window.alert("A habit with a very similar name already exists.");
    return;
  }

  appState.optionalHabits.push({
    id,
    title,
    description: description || "Custom habit added by you.",
    enabled: true
  });

  persist();
  els.habitModal.close();
  render();
}

function calculateCurrentStreak() {
  let streak = 0;

  for (let index = appState.currentDay - 1; index >= 1; index -= 1) {
    const day = getDay(index);
    if (!isPerfectCoreDay(day)) {
      break;
    }
    streak += 1;
  }

  return streak;
}

function calculateBestOverallStreak() {
  let best = 0;
  let running = 0;

  appState.days.forEach((day) => {
    if (isPerfectCoreDay(day)) {
      running += 1;
      best = Math.max(best, running);
    } else {
      running = 0;
    }
  });

  return best;
}

function averageCoreCompletion() {
  const rates = appState.days.map((day) => {
    const done = coreHabits.filter((habit) => day.habits[habit.id]).length;
    return Math.round((done / coreHabits.length) * 100);
  });

  return Math.round(rates.reduce((sum, value) => sum + value, 0) / rates.length);
}

function topHabitByRate(direction) {
  const stats = Object.values(buildHabitStats());
  const sorted = stats.sort((left, right) => direction === "desc" ? right.rate - left.rate : left.rate - right.rate);
  return sorted[0] || { title: "-", rate: 0 };
}

function getLowestHabitIds(stats, count) {
  return Object.values(stats)
    .sort((left, right) => left.rate - right.rate)
    .slice(0, count)
    .map((entry) => entry.id);
}

function getDay(dayNumber) {
  return appState.days.find((day) => day.dayNumber === dayNumber);
}

function getActiveHabitIds() {
  return [...coreHabits.map((habit) => habit.id), ...appState.optionalHabits.filter((habit) => habit.enabled).map((habit) => habit.id)];
}

function isPerfectCoreDay(day) {
  return coreHabits.every((habit) => Boolean(day.habits[habit.id]));
}

function hasAnyHabitData(day) {
  return Object.keys(day.habits).length > 0;
}

function buildEndSummaryMessage(perfectDays, averageCompletion) {
  if (perfectDays >= 20) {
    return `You built real momentum across these 30 days. ${perfectDays} perfect days and an average core completion of ${averageCompletion}% shows a system worth keeping.`;
  }

  if (perfectDays >= 10) {
    return `This challenge created a base to build on. You do not need to restart from zero, only tighten the weak spots and continue the structure that worked.`;
  }

  return `This was still useful data. The next version should reduce friction, simplify routines, and focus on winning more ordinary days instead of chasing perfect ones.`;
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function persist() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function loadState() {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return createInitialState();
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.days) || !Array.isArray(parsed.optionalHabits)) {
      return createInitialState();
    }
    if (!parsed.startedAt) {
      parsed.startedAt = new Date().toISOString();
    }
    return parsed;
  } catch (error) {
    return createInitialState();
  }
}

function createInitialState() {
  return {
    currentDay: 1,
    startedAt: new Date().toISOString(),
    optionalHabits: optionalHabitCatalog.map((habit) => ({ ...habit })),
    days: Array.from({ length: CHALLENGE_LENGTH }, (_, index) => ({
      dayNumber: index + 1,
      habits: {},
      notes: "",
      weeklyReflection: ""
    }))
  };
}

function slugifyHabit(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);
}

function getChallengeStartDate() {
  const date = new Date(appState.startedAt);
  if (Number.isNaN(date.getTime())) {
    return new Date();
  }
  date.setHours(0, 0, 0, 0);
  return date;
}

function getDateForDay(dayNumber) {
  const date = new Date(getChallengeStartDate());
  date.setDate(date.getDate() + (dayNumber - 1));
  return date;
}

function buildCalendarDays(startDate) {
  const entries = [];
  const startWeekday = startDate.getDay();

  for (let index = 0; index < startWeekday; index += 1) {
    entries.push({ day: null, date: null });
  }

  appState.days.forEach((day) => {
    entries.push({
      day,
      date: getDateForDay(day.dayNumber)
    });
  });

  return entries;
}

function formatLongDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function formatShortDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric"
  }).format(date);
}

function formatMonthRange(calendarDays) {
  const activeDates = calendarDays.filter((entry) => entry.date).map((entry) => entry.date);
  if (!activeDates.length) {
    return "Progress Calendar";
  }

  const first = activeDates[0];
  const last = activeDates[activeDates.length - 1];
  const firstLabel = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(first);
  const lastLabel = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(last);

  return firstLabel === lastLabel ? firstLabel : `${firstLabel} - ${lastLabel}`;
}
