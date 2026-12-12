
// Unsere fünf Disziplinen
const sports = [
    { name: "Radfahren", distance: true },
    { name: "Laufen", distance: true },
    { name: "Schwimmen", distance: true },
    { name: "Krafttraining", distance: false },
    { name: "Mobility", distance: false }
];

// Startseite speichern
const main = document.querySelector("main");
const dashboardHTML = main.innerHTML;

// Startseite anzeigen
function showDashboard() {
    main.innerHTML = dashboardHTML;
    activateNavigation();
    window.scrollTo(0, 0);
}

// Sportarten anklickbar machen
function activateNavigation() {
    document.querySelectorAll("main li").forEach((item, index) => {
        item.style.padding = "0";

        const button = document.createElement("button");
        button.className = "sport-link";
        button.textContent = sports[index].name + " →";
        button.addEventListener("click", () => showSport(index));

        item.replaceChildren(button);
    });
}

// Individuelle Sportseite anzeigen

function showSport(index) {
    const sport = sports[index];
    const stats = getStats(sport.name);

    main.innerHTML = `
        <button class="back-button" onclick="showDashboard()">
            ← Zurück zur Übersicht
        </button>

        <h2>${sport.name}</h2>

        <div class="stats-grid">

            <div class="stat-card">
                <small>Einheiten ${selectedYear}</small>
                <strong>${stats.count}</strong>
            </div>

            <div class="stat-card">
                <small>Diese Woche</small>
                <strong>${stats.hours} h</strong>
            </div>

            ${sport.distance ? `
                <div class="stat-card">
                    <small>Jahresdistanz</small>
                    <strong>${stats.distance} km</strong>
                </div>
            ` : ""}

            <div class="stat-card">
                <small>Letztes Training</small>
                <strong>${stats.lastDate}</strong>
            </div>

        </div>

        <h2>Meine Trainingsziele</h2>
        <p>Noch kein Ziel festgelegt.</p>

        <button class="primary-button"
            onclick="showTrainingForm(${index})">
            + Training hinzufügen
        </button>

        <h2>Trainingsverlauf</h2>

        ${stats.history.length === 0
            ? "<p>Noch keine Trainingseinheiten vorhanden.</p>"
            : stats.history.map(training => `
                <div class="training-card">

                    <div class="training-info">
                        <strong>${sport.name}</strong>
                        <small>
                            ${new Date(training.date + "T00:00:00")
                                .toLocaleDateString("de-DE")}
                        </small>
                    </div>

                    <div class="training-values">
                        ${sport.distance
                            ? `<strong>${training.distanceKm} km</strong>`
                            : ""}
                        <small>${training.durationMinutes} min</small>
                    </div>

                </div>
            `).join("")
        }
    `;

    window.scrollTo(0, 0);
}
 {
    const sport = sports[index];

    main.innerHTML = `
        <button class="back-button" onclick="showDashboard()">
            ← Zurück zur Übersicht
        </button>

        <h2>${sport.name}</h2>

        <div class="stats-grid">
            <div class="stat-card">
                <small>Einheiten 2027</small>
                <strong>0</strong>
            </div>

            <div class="stat-card">
                <small>Diese Woche</small>
                <strong>0 h</strong>
            </div>

            ${sport.distance ? `
                <div class="stat-card">
                    <small>Jahresdistanz</small>
                    <strong>0 km</strong>
                </div>
            ` : ""}

            <div class="stat-card">
                <small>Letztes Training</small>
                <strong>–</strong>
            </div>
        </div>

        <h2>Meine Trainingsziele</h2>
        <p>Noch kein Ziel festgelegt.</p>

        <button class="primary-button" onclick="showTrainingForm(${index})">
            + Training hinzufügen
        </button>

        <h2>Trainingsverlauf</h2>
        <p>Noch keine Trainingseinheiten vorhanden.</p>
    `;

    window.scrollTo(0, 0);
}

// Navigation beim Start aktivieren
activateNavigation();

// DATENSPEICHERUNG

const STORAGE_KEY = "ironman_trainings";

// Gespeicherte Trainings laden
function loadTrainings() {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
        return [];
    }

    return JSON.parse(saved);
}

// Trainings speichern
function saveTrainings(trainings) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(trainings)
    );
}

// Trainingsdaten beim Start laden
let trainings = loadTrainings();

// TRAININGSFORMULAR

function showTrainingForm(index) {
    const sport = sports[index];

    const today = new Date();
    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);

    main.innerHTML = `
        <button class="back-button" onclick="showSport(${index})">
            ← Zurück
        </button>

        <h2>Training hinzufügen</h2>

        <form id="training-form">

            <label>Sportart</label>
            <input type="text" value="${sport.name}" readonly>

            <label>Datum</label>
            <input type="date" id="training-date"
                value="${localDate}" required>

            ${sport.distance ? `
                <label>Distanz (km)</label>
                <input type="number" id="training-distance"
                    min="0" step="0.01"
                    placeholder="z. B. 10,5" required>
            ` : ""}

            <label>Dauer (Minuten)</label>
            <input type="number" id="training-duration"
                min="1" step="1"
                placeholder="z. B. 60" required>

            <button type="submit" class="primary-button">
                Training speichern
            </button>

        </form>
    `;

    document.getElementById("training-form")
        .addEventListener("submit", function(event) {
            event.preventDefault();

            const training = {
                id: crypto.randomUUID(),
                date: document.getElementById("training-date").value,
                sport: sport.name,
                distanceKm: sport.distance
                    ? Number(document.getElementById("training-distance").value)
                    : null,
                durationMinutes: Number(
                    document.getElementById("training-duration").value
                )
            };

            const updatedTrainings = [...trainings, training];

            try {
                saveTrainings(updatedTrainings);
                trainings = updatedTrainings;
                alert("Training erfolgreich gespeichert!");
                showSport(index);
            } catch (error) {
                alert("Training konnte nicht gespeichert werden.");
            }
        });

    window.scrollTo(0, 0);
}

// TRAININGSSTATISTIKEN

const selectedYear = 2027;

// Aktuelle Woche bestimmen
function getWeekRange() {
    const monday = new Date();
    monday.setHours(0, 0, 0, 0);

    const day = monday.getDay();
    monday.setDate(
        monday.getDate() - ((day + 6) % 7)
    );

    const nextMonday = new Date(monday);
    nextMonday.setDate(monday.getDate() + 7);

    return { monday, nextMonday };
}

// Trainingsstatistiken berechnen
function getStats(sportName) {
    const sportTrainings = trainings.filter(
        t => t.sport === sportName
    );

    const yearTrainings = sportTrainings.filter(
        t => t.date.startsWith(String(selectedYear))
    );

    const { monday, nextMonday } = getWeekRange();

    const weekTrainings = sportTrainings.filter(t => {
        const date = new Date(t.date + "T00:00:00");
        return date >= monday && date < nextMonday;
    });

    const distance = yearTrainings.reduce(
        (sum, t) => sum + (t.distanceKm || 0), 0
    );

    const minutes = weekTrainings.reduce(
        (sum, t) => sum + t.durationMinutes, 0
    );

    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const sorted = [...sportTrainings].sort(
        (a, b) => b.date.localeCompare(a.date)
    );

    const lastTraining = sorted.find(
        t => new Date(t.date + "T00:00:00") <= today
    );

    return {
        count: yearTrainings.length,
        distance: distance.toFixed(2),
        hours: (minutes / 60).toFixed(1),
        lastDate: lastTraining
            ? new Date(lastTraining.date + "T00:00:00")
                .toLocaleDateString("de-DE")
            : "–",
        history: sorted
    };
}
