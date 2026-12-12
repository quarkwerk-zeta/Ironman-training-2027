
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

        <button class="primary-button" disabled>
            + Training hinzufügen
        </button>

        <h2>Trainingsverlauf</h2>
        <p>Noch keine Trainingseinheiten vorhanden.</p>
    `;

    window.scrollTo(0, 0);
}

// Navigation beim Start aktivieren
activateNavigation();
