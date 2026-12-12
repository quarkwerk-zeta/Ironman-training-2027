
// ==========================================
// ROAD TO IRONMAN – DARIO'S JOURNEY
// Personal Training Dashboard V3
// ==========================================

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

// ==========================================
// DATENSPEICHERUNG
// ==========================================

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

    trainings = data;
}

// ==========================================
// DATUM UND FORMATIERUNG
// ==========================================

function todayDate() {
    const now = new Date();

    return new Date(
        now.getTime() -
        now.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
}

function formatDate(date) {
    return new Date(date + "T00:00:00")
        .toLocaleDateString("de-DE");
}

function formatNumber(number) {
    return Number(number).toLocaleString("de-DE", {
        maximumFractionDigits: 2
    });
}

// ==========================================
// JAHRESAUSWAHL
// ==========================================

function getYears() {
    return [...new Set([
        String(new Date().getFullYear()),
        "2027",
        ...(selectedYear !== "all"
            ? [selectedYear]
            : []),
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

function getSelectedPeriodLabel() {
    return selectedYear === "all"
        ? "Gesamt – alle Jahre"
        : `Season ${selectedYear}`;
}

// ==========================================
// TRAININGSSTATISTIKEN
// ==========================================

function getStats(sportName = null) {
    const all = trainings.filter(t =>
        sportName === null ||
        t.sport === sportName
    );

    const history = all.filter(t =>
        selectedYear === "all" ||
        t.date.startsWith(selectedYear + "-")
    ).sort((a, b) =>
        b.date.localeCompare(a.date)
    );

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
            (sum, t) =>
                sum + Number(t.distanceKm || 0), 0
        ),

        hours: completed.reduce(
            (sum, t) =>
                sum + Number(t.durationMinutes), 0
        ) / 60,

        weekHours: week.reduce(
            (sum, t) =>
                sum + Number(t.durationMinutes), 0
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

// ==========================================
// SHARING CENTER
// ==========================================

function buildShareText() {
    const stats = getStats();

    const sportLines = sports.map(sport => {
        const s = getStats(sport.name);

        return sport.distance
            ? `${sport.name}: ${formatNumber(s.distance)} km`
            : `${sport.name}: ${s.count} Einheiten`;
    });

    return [
        "ROAD TO IRONMAN",
        "Dario’s Journey",
        "",
        getSelectedPeriodLabel(),
        "",
        `Trainingseinheiten: ${stats.count}`,
        `Trainingsstunden: ${formatNumber(stats.hours)} h`,
        "",
        ...sportLines,
        "",
        "TURN FEAR INTO MOTION."
    ].join("\n");
}

function shareWhatsApp() {
    const text = buildShareText();

    const url =
        "https://wa.me/?text=" +
        encodeURIComponent(text);

    window.open(
        url,
        "_blank",
        "noopener,noreferrer"
    );
}

async function copyShareText() {
    try {
        await navigator.clipboard.writeText(
            buildShareText()
        );

        alert("Trainingsübersicht kopiert!");

    } catch (error) {
        alert("Kopieren wird von diesem Browser nicht unterstützt.");
    }
}

function showShareCenter() {
    const stats = getStats();

    main.innerHTML = `
        <button class="back-button"
            onclick="showDashboard()">
            ← Zurück zur Übersicht
        </button>

        <h2>Sharing Center</h2>

        <div class="share-card"
            style="position:relative;
            overflow:hidden;
            background:linear-gradient(145deg,#22252b,#101114);
            border:1px solid #393c44;
            border-radius:20px;
            padding:24px;
            margin-bottom:16px;">

            <div style="font-size:12px;
                letter-spacing:2px;
                color:#4ade80;
                font-weight:bold;">
                ROAD TO IRONMAN
            </div>

            <h1 style="font-size:30px;
                margin:8px 0;">
                Dario’s Journey
            </h1>

            <div style="color:#a1a1aa;
                margin-bottom:24px;">
                ${getSelectedPeriodLabel()}
            </div>

            <div class="stats-grid">

                ${statCard(
                    "Einheiten",
                    stats.count
                )}

                ${statCard(
                    "Trainingsstunden",
                    formatNumber(stats.hours) + " h"
                )}

            </div>

            <div style="margin-top:24px;">

                ${sports.map(sport => {
                    const s = getStats(sport.name);

                    return `
                        <div style="display:flex;
                            justify-content:space-between;
                            gap:12px;
                            padding:12px 0;
                            border-bottom:1px solid #393c44;">

                            <span>${sport.name}</span>

                            <strong>
                                ${sport.distance
                                    ? formatNumber(s.distance) + " km"
                                    : s.count + " Einheiten"}
                            </strong>

                        </div>
                    `;
                }).join("")}

            </div>

            <div style="margin-top:28px;
                color:#4ade80;
                text-align:center;
                font-size:12px;
                font-weight:bold;
                letter-spacing:2px;">
                TURN FEAR INTO MOTION.
            </div>

        </div>

        <button class="primary-button"
            onclick="shareWhatsApp()">
            Per WhatsApp teilen
        </button>

        <button class="back-button"
            style="width:100%; margin-top:12px;"
            onclick="copyShareText()">
            Text kopieren
        </button>
    `;

    window.scrollTo(0, 0);
}

// ==========================================
// STARTSEITE
// ==========================================

function showDashboard() {
    const stats = getStats();

    main.innerHTML = `
        ${yearSelector()}

        <h2>Meine Übersicht</h2>

        <div class="stats-grid">

            ${statCard(
                "Trainingseinheiten",
                stats.count
            )}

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

        <h2>Dario’s Journey</h2>

        <button class="primary-button"
            onclick="showShareCenter()">
            Trainingsübersicht teilen →
        </button>
    `;

    window.scrollTo(0, 0);
}

// ==========================================
// SPORTSEITEN
// ==========================================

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

            ${statCard(
                "Einheiten",
                stats.count
            )}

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

            ${statCard(
                "Letztes Training",
                stats.lastDate
            )}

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
                <div class="training-card"
                    style="display:block;">

                    <div style="display:flex;
                        justify-content:space-between;
                        gap:12px;">

                        <div class="training-info">

                            <strong>${sport.name}</strong>

                            <small>
                                ${formatDate(t.date)}
                            </small>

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

                            <small>
                                ${t.durationMinutes} min
                            </small>

                        </div>

                    </div>

                    <div style="display:flex;
                        gap:10px;
                        margin-top:16px;">

                        <button class="back-button"
                            style="flex:1;"
                            onclick="showTrainingForm(
                                ${index},
                                ${trainings.indexOf(t)}
                            )">
                            Bearbeiten
                        </button>

                        <button class="back-button"
                            style="flex:1;color:#f87171;"
                            onclick="deleteTraining(
                                ${index},
                                ${trainings.indexOf(t)}
                            )">
                            Löschen
                        </button>

                    </div>

                </div>
            `).join("")}
    `;

    window.scrollTo(0, 0);
}

// ==========================================
// TRAINING HINZUFÜGEN UND BEARBEITEN
// ==========================================

function showTrainingForm(index, editIndex = -1) {
    const sport = sports[index];

    const existing = editIndex >= 0
        ? trainings[editIndex]
        : null;

    const editing = existing !== null &&
        existing !== undefined;

    const dateValue = editing
        ? existing.date
        : todayDate();

    const distanceValue = editing
        ? existing.distanceKm
        : "";

    const durationValue = editing
        ? existing.durationMinutes
        : "";

    const maxDate = dateValue > todayDate()
        ? dateValue
        : todayDate();

    main.innerHTML = `
        <button class="back-button"
            onclick="showSport(${index})">
            ← Zurück
        </button>

        <h2>
            ${editing
                ? "Training bearbeiten"
                : "Training hinzufügen"}
        </h2>

        <form id="training-form">

            <label>Sportart</label>

            <input type="text"
                value="${sport.name}" readonly>

            <label for="training-date">
                Datum
            </label>

            <input type="date"
                id="training-date"
                value="${dateValue}"
                max="${maxDate}"
                required>

            ${sport.distance ? `
                <label for="training-distance">
                    Distanz (km)
                </label>

                <input type="number"
                    id="training-distance"
                    value="${distanceValue}"
                    min="0"
                    step="0.01"
                    required>
            ` : ""}

            <label for="training-duration">
                Dauer (Minuten)
            </label>

            <input type="number"
                id="training-duration"
                value="${durationValue}"
                min="1"
                step="1"
                required>

            <button type="submit"
                class="primary-button">

                ${editing
                    ? "Änderungen speichern"
                    : "Training speichern"}

            </button>

        </form>
    `;

    document.getElementById("training-form")
        .addEventListener("submit", function(event) {

            event.preventDefault();

            const training = {
                id: editing
                    ? existing.id
                    : crypto.randomUUID(),

                date: document.getElementById(
                    "training-date"
                ).value,

                sport: sport.name,

                distanceKm: sport.distance
                    ? Number(
                        document.getElementById(
                            "training-distance"
                        ).value
                    )
                    : null,

                durationMinutes: Number(
                    document.getElementById(
                        "training-duration"
                    ).value
                )
            };

            try {
                const updated = [...trainings];

                if (editing) {
                    updated[editIndex] = training;
                } else {
                    updated.push(training);
                }

                saveTrainings(updated);

                if (selectedYear !== "all") {
                    selectedYear =
                        training.date.slice(0, 4);
                }

                showSport(index);

            } catch (error) {
                alert("Training konnte nicht gespeichert werden.");
            }
        });

    window.scrollTo(0, 0);
}

// ==========================================
// TRAINING LÖSCHEN
// ==========================================

function deleteTraining(sportIndex, trainingIndex) {
    const training = trainings[trainingIndex];

    if (!training) {
        return;
    }

    const confirmed = confirm(
        "Dieses Training wirklich löschen?\n\n" +
        training.sport + "\n" +
        formatDate(training.date) + "\n" +
        training.durationMinutes + " Minuten"
    );

    if (!confirmed) {
        return;
    }

    try {
        const updated = trainings.filter(
            (t, index) => index !== trainingIndex
        );

        saveTrainings(updated);

        showSport(sportIndex);

    } catch (error) {
        alert("Training konnte nicht gelöscht werden.");
    }
}

// ==========================================
// DASHBOARD STARTEN
// ==========================================

const subtitle = document.querySelector("header p");

if (subtitle) {
    subtitle.textContent = "Dario’s Journey";
}

showDashboard();
