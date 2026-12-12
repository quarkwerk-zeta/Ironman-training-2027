
// ROAD TO IRONMAN
// Persönliches Trainingsarchiv

const sports = [
    { name: "Radfahren", distance: true },
    { name: "Laufen", distance: true },
    { name: "Schwimmen", distance: true },
    { name: "Krafttraining", distance: false },
    { name: "Mobility", distance: false }
];

const STORAGE_KEY = "ironman_trainings";
const main = document.querySelector("main");

let selectedYear = String(new Date().getFullYear());
let storageError = false;

// DATENSPEICHERUNG

function loadTrainings() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const data = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(data)) {
            throw new Error("Ungültige Trainingsdaten");
        }

        return data;
    } catch (error) {
        storageError = true;
        alert("Trainingsdaten konnten nicht geladen werden. Die Originaldaten bleiben erhalten.");
        return [];
    }
}

let trainings = loadTrainings();

function saveTrainings(data) {
    if (storageError) {
        throw new Error("Datenspeicher gesperrt");
    }

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
    );
}

// DATUM UND FORMATIERUNG

function todayDate() {
    const now = new Date();

    return new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
}

function formatDate(date) {
    return new Date(date + "T00:00:00")
        .toLocaleDateString("de-DE");
}

function formatNumber(number) {
    return number.toLocaleString("de-DE", {
        maximumFractionDigits: 2
    });
}

// JAHRESAUSWAHL

function getYears() {
    const currentYear = new Date().getFullYear();

    return [...new Set([
        String(currentYear),
        "2027",
        ...trainings.map(t => t.date.slice(0, 4))
    ])].sort((a, b) => Number(b) - Number(a));
}

function yearSelector(sportIndex = null) {
    return `
        <label for="year-select">Zeitraum</label>

        <select id="year-select"
            onchange="changeYear(this.value, ${sportIndex})"
            style="width:100%; padding:14px;
            margin:10px 0 20px;
            background:#1c1e23; color:white;
            border:1px solid #393c44;
            border-radius:12px; font-size:16px;">

            <option value="all"
                ${selectedYear === "all" ? "selected" : ""}>
                Gesamt – alle Jahre
            </option>

            ${getYears().map(year => `
                <option value="${year}"
                    ${selectedYear === year ? "selected" : ""}>
                    ${year}
                </option>
            `).join("")}

        </select>
    `;
}

function changeYear(year, sportIndex) {
    selectedYear = year;

    if (sportIndex === null) {
        showDashboard();
    } else {
        showSport(sportIndex);
    }
}

// STATISTIKEN

function getStats(sportName = null) {
    const all = trainings.filter(t =>
        sportName === null || t.sport === sportName
    );

    const history = all.filter(t =>
        selectedYear === "all" ||
        t.date.startsWith(selectedYear + "-")
    ).sort((a, b) => b.date.localeCompare(a.date));

    const completed = history.filter(
        t => t.date <= todayDate()
    );

    const monday = new Date();
    monday.setHours(0, 0, 0, 0);

    monday.setDate(
        monday.getDate() -
        ((monday.getDay() + 6) % 7)
    );

    const week = all.filter(t => {
        const date = new Date(t.date + "T00:00:00");

        return date >= monday &&
            t.date <= todayDate();
    });

    return {
        count: completed.length,

        distance: completed.reduce(
            (sum, t) => sum + (t.distanceKm || 0), 0
        ),

        hours: completed.reduce(
            (sum, t) => sum + t.durationMinutes, 0
        ) / 60,

        weekHours: week.reduce(
            (sum, t) => sum + t.durationMinutes, 0
        ) / 60,

        lastDate: completed.length
            ? formatDate(completed[0].date)
            : "–",

        history
    };
}

function statCard(label, value) {
    return `
        <div class="stat-card">
            <small>${label}</small>
            <strong>${value}</strong>
        </div>
    `;
}
function getSelectedPeriodLabel() {
    return selectedYear === "all"
        ? "Gesamt – alle Jahre"
        : `Jahresrückblick ${selectedYear}`;
}

function buildShareText() {
    const stats = getStats();

    return [
        "Road to Ironman",
        "Dario’s Journey",
        "",
        getSelectedPeriodLabel(),
        `Trainingseinheiten: ${stats.count}`,
        `Trainingsstunden: ${formatNumber(stats.hours)} h`,
        `Aktuelle Woche: ${formatNumber(stats.weekHours)} h`,
        `Letztes Training: ${stats.lastDate}`,
        "",
        "Turn fear into motion"
    ].join("\n");
}

function shareWhatsApp() {
    const text = buildShareText();
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
}

function copyShareText() {
    const text = buildShareText();

    navigator.clipboard.writeText(text)
        .then(() => {
            alert("Share-Text kopiert!");
        })
        .catch(() => {
            alert("Text konnte nicht kopiert werden.");
        });
}
// STARTSEITE

function showDashboard() {
    const stats = getStats();

    main.innerHTML = `
        ${yearSelector()}

        <h2>Meine Übersicht</h2>

        <div class="stats-grid">

            ${statCard("Trainingseinheiten", stats.count)}

            ${statCard(
                "Trainingsstunden",
                formatNumber(stats.hours) + " h"
            )}

            ${statCard(
                "Aktuelle Woche",
                formatNumber(stats.weekHours) + " h"
            )}

            ${statCard(
                "Letztes Training",
                stats.lastDate
            )}

        </div>

        <h2>Share Card</h2>

        <div class="share-card">
            <p class="share-kicker">Road to Ironman</p>
            <h3 class="share-title">Dario’s Journey</h3>
            <p class="share-period">${getSelectedPeriodLabel()}</p>

            <div class="share-metrics">
                <div class="share-metric">
                    <small>Einheiten</small>
                    <strong>${stats.count}</strong>
                </div>

                <div class="share-metric">
                    <small>Stunden</small>
                    <strong>${formatNumber(stats.hours)} h</strong>
                </div>

                <div class="share-metric">
                    <small>Aktuelle Woche</small>
                    <strong>${formatNumber(stats.weekHours)} h</strong>
                </div>

                <div class="share-metric">
                    <small>Letztes Training</small>
                    <strong>${stats.lastDate}</strong>
                </div>
            </div>

            <p class="share-quote">Turn fear into motion</p>
        </div>

        <div class="share-actions">
            <button class="secondary-button" onclick="shareWhatsApp()">
                Per WhatsApp teilen
            </button>

            <button class="secondary-button" onclick="copyShareText()">
                Text kopieren
            </button>
        </div>

        <h2>Meine Disziplinen</h2>

        <ul>
            ${sports.map((sport, index) => {
                const s = getStats(sport.name);

                return `
                    <li style="padding:0">
                        <button class="sport-link"
                            onclick="showSport(${index})">

                            <strong>${sport.name} →</strong>

                            <br>

                            <small>
                                ${s.count} Einheiten

                                ${sport.distance
                                    ? " · " +
                                    formatNumber(s.distance) +
                                    " km"
                                    : ""}
                            </small>

                        </button>
                    </li>
                `;
            }).join("")}
        </ul>
    `;

    window.scrollTo(0, 0);
}
    const stats = getStats();

    main.innerHTML = `
        ${yearSelector()}

        <h2>Meine Übersicht</h2>

        <div class="stats-grid">

            ${statCard("Trainingseinheiten", stats.count)}

            ${statCard(
                "Trainingsstunden",
                formatNumber(stats.hours) + " h"
            )}

            ${statCard(
                "Aktuelle Woche",
                formatNumber(stats.weekHours) + " h"
            )}

            ${statCard(
                "Letztes Training",
                stats.lastDate
            )}

        </div>

        <h2>Meine Disziplinen</h2>

        <ul>
            ${sports.map((sport, index) => {
                const s = getStats(sport.name);

                return `
                    <li style="padding:0">
                        <button class="sport-link"
                            onclick="showSport(${index})">

                            <strong>${sport.name} →</strong>

                            <br>

                            <small>
                                ${s.count} Einheiten

                                ${sport.distance
                                    ? " · " +
                                    formatNumber(s.distance) +
                                    " km"
                                    : ""}
                            </small>

                        </button>
                    </li>
                `;
            }).join("")}
        </ul>
    `;

    window.scrollTo(0, 0);
}

// SPORTSEITEN

function showSport(index) {
    const sport = sports[index];
    const stats = getStats(sport.name);

    main.innerHTML = `
        <button class="back-button"
            onclick="showDashboard()">
            ← Zurück zur Übersicht
        </button>

        <h2>${sport.name}</h2>

        ${yearSelector(index)}

        <div class="stats-grid">

            ${statCard("Einheiten", stats.count)}

            ${statCard(
                "Trainingsstunden",
                formatNumber(stats.hours) + " h"
            )}

            ${sport.distance
                ? statCard(
                    "Gesamtdistanz",
                    formatNumber(stats.distance) + " km"
                )
                : ""}

            ${statCard(
                "Aktuelle Woche",
                formatNumber(stats.weekHours) + " h"
            )}

            ${statCard("Letztes Training", stats.lastDate)}

        </div>

        <h2>Meine Trainingsziele</h2>
        <p>Noch kein Ziel festgelegt.</p>

        <button class="primary-button"
            onclick="showTrainingForm(${index})">
            + Training hinzufügen
        </button>

        <h2>Trainingsverlauf</h2>

        ${stats.history.length === 0
            ? "<p>Noch keine Trainings vorhanden.</p>"
            : stats.history.map(t => `
                <div class="training-card">

                    <div class="training-info">
                        <strong>${sport.name}</strong>
                        <small>${formatDate(t.date)}</small>

                        ${t.date > todayDate()
                            ? "<small>Zukünftiger Eintrag</small>"
                            : ""}
                    </div>

                    <div class="training-values">

                        ${sport.distance
                            ? `<strong>
                                ${formatNumber(t.distanceKm || 0)} km
                               </strong>`
                            : ""}

                        <small>${t.durationMinutes} min</small>

                    </div>

                </div>
            `).join("")}
    `;

    window.scrollTo(0, 0);
}

// TRAININGSFORMULAR

function showTrainingForm(index) {
    const sport = sports[index];

    main.innerHTML = `
        <button class="back-button"
            onclick="showSport(${index})">
            ← Zurück
        </button>

        <h2>Training hinzufügen</h2>

        <form id="training-form">

            <label>Sportart</label>
            <input type="text"
                value="${sport.name}" readonly>

            <label for="training-date">Datum</label>
            <input type="date"
                id="training-date"
                value="${todayDate()}"
                max="${todayDate()}"
                required>

            ${sport.distance ? `
                <label for="training-distance">
                    Distanz (km)
                </label>

                <input type="number"
                    id="training-distance"
                    min="0"
                    step="0.01"
                    required>
            ` : ""}

            <label for="training-duration">
                Dauer (Minuten)
            </label>

            <input type="number"
                id="training-duration"
                min="1"
                step="1"
                required>

            <button type="submit"
                class="primary-button">
                Training speichern
            </button>

        </form>
    `;

    document.getElementById("training-form")
        .addEventListener("submit", function(event) {

            event.preventDefault();

            const training = {
                id: crypto.randomUUID(),

                date: document.getElementById(
                    "training-date"
                ).value,

                sport: sport.name,

                distanceKm: sport.distance
                    ? Number(document.getElementById(
                        "training-distance"
                    ).value)
                    : null,

                durationMinutes: Number(
                    document.getElementById(
                        "training-duration"
                    ).value
                )
            };

            try {
                const updated = [...trainings, training];

                saveTrainings(updated);
                trainings = updated;

                if (selectedYear !== "all") {
                    selectedYear = training.date.slice(0, 4);
                }

                showSport(index);

            } catch (error) {
                alert("Training konnte nicht gespeichert werden.");
            }
        });

    window.scrollTo(0, 0);
}

// DASHBOARD STARTEN

const subtitle = document.querySelector("header p");

if (subtitle) {
    subtitle.textContent = "Personal Training Dashboard";
}

showDashboard();
