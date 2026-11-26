
const API = {
    players: "http://localhost:8080/api/players",
    coaches: "http://localhost:8080/api/coaches",
    attendance: "http://localhost:8080/api/attendance"
};

let players = [];
let coaches = [];
let attendanceRecords = [];
let deleteId = null;
let deleteType = null;

const today = new Date().toISOString().split("T")[0];

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

document.getElementById("attendanceDate").value = today;

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Request failed: ${response.status}`);
    }

    if (response.status === 204) return null;

    return response.json();
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => toast.classList.remove("show"), 2500);
}

function showPage(page) {
    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.remove("active");
    });

    document.querySelectorAll(".nav-link").forEach(button => {
        button.classList.remove("active");
    });

    document.getElementById(page).classList.add("active");

    document.querySelector(`[data-page="${page}"]`).classList.add("active");

    const headings = {
        dashboard: "Dashboard",
        players: "Player Management",
        coaches: "Coach Management",
        attendance: "Attendance Management"
    };

    document.getElementById("pageHeading").textContent = headings[page];

    if (page === "attendance") loadAttendance();
}

document.querySelectorAll(".nav-link").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.page));
});

async function loadPlayers() {
    try {
        players = await apiRequest(API.players);
        renderPlayers();
        renderRecentPlayers();
        updateDashboard();
        return true;
    } catch (error) {
        showToast("Unable to load players. Check the backend.");
        console.error(error);
        return false;
    }
}

async function loadCoaches() {
    try {
        coaches = await apiRequest(API.coaches);
        renderCoaches();
        updateDashboard();
        return true;
    } catch (error) {
        showToast("Unable to load coaches. Check the backend.");
        console.error(error);
        return false;
    }
}

function updateDashboard() {
    document.getElementById("totalPlayers").textContent = players.length;
    document.getElementById("totalCoaches").textContent = coaches.length;
    document.getElementById("playerCount").textContent = players.length;
    document.getElementById("coachCount").textContent = coaches.length;
    document.getElementById("overviewPlayers").textContent = players.length;
    document.getElementById("overviewCoaches").textContent = coaches.length;

    const male = players.filter(p => p.gender === "Male").length;
    const female = players.filter(p => p.gender === "Female").length;

    document.getElementById("malePlayers").textContent = male;
    document.getElementById("femalePlayers").textContent = female;

    const totalExperience = coaches.reduce(
        (sum, coach) => sum + Number(coach.experience || 0), 0
    );

    const average = coaches.length
        ? (totalExperience / coaches.length).toFixed(1)
        : 0;

    document.getElementById("averageExperience").textContent = average + " yrs";

    const specializations = new Set(
        coaches.map(c => c.specialization).filter(Boolean)
    );

    document.getElementById("specializationCount").textContent =
        specializations.size;

    document.getElementById("playerProgress").style.width =
        Math.min(players.length * 2, 100) + "%";

    document.getElementById("coachProgress").style.width =
        Math.min(coaches.length * 10, 100) + "%";
}

function renderRecentPlayers() {
    const body = document.getElementById("recentPlayersBody");
    const recent = [...players].reverse().slice(0, 5);

    if (!recent.length) {
        body.innerHTML = `<tr><td colspan="5" class="empty-state">No players registered yet.</td></tr>`;
        return;
    }

    body.innerHTML = recent.map(player => `
        <tr>
            <td>
                <div class="player-cell">
                    <div class="player-avatar">${escapeHTML(player.fullName?.charAt(0)?.toUpperCase())}</div>
                    <span class="player-name">${escapeHTML(player.fullName)}</span>
                </div>
            </td>
            <td>${escapeHTML(player.age)}</td>
            <td><span class="role-badge">${escapeHTML(player.playingRole || "Not set")}</span></td>
            <td>${escapeHTML(player.battingStyle || "Not set")}</td>
            <td>${escapeHTML(player.phone)}</td>
        </tr>
    `).join("");
}

function renderPlayers() {
    const body = document.getElementById("playersTableBody");
    const search = document.getElementById("playerSearch").value.toLowerCase();

    const filtered = players.filter(player =>
        [player.fullName, player.phone, player.playingRole, player.battingStyle]
            .some(value => String(value || "").toLowerCase().includes(search))
    );

    if (!filtered.length) {
        body.innerHTML = `<tr><td colspan="7" class="empty-state">No players found.</td></tr>`;
        return;
    }

    body.innerHTML = filtered.map(player => `
        <tr>
            <td>
                <div class="player-cell">
                    <div class="player-avatar">${escapeHTML(player.fullName?.charAt(0)?.toUpperCase())}</div>
                    <span class="player-name">${escapeHTML(player.fullName)}</span>
                </div>
            </td>
            <td>${escapeHTML(player.age)}</td>
            <td>${escapeHTML(player.gender || "-")}</td>
            <td><span class="role-badge">${escapeHTML(player.playingRole || "-")}</span></td>
            <td>${escapeHTML(player.battingStyle || "-")}</td>
            <td>${escapeHTML(player.phone)}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-button" title="Edit" onclick="editPlayer(${player.id})">
                        <i data-lucide="pencil"></i>
                    </button>
                    <button class="action-button delete" title="Delete" onclick="askDelete(${player.id}, 'player')">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join("");

    lucide.createIcons();
}

function renderCoaches() {
    const body = document.getElementById("coachesTableBody");
    const search = document.getElementById("coachSearch").value.toLowerCase();

    const filtered = coaches.filter(coach =>
        [coach.fullName, coach.phone, coach.specialization]
            .some(value => String(value || "").toLowerCase().includes(search))
    );

    if (!filtered.length) {
        body.innerHTML = `<tr><td colspan="7" class="empty-state">No coaches found.</td></tr>`;
        return;
    }

    body.innerHTML = filtered.map(coach => `
        <tr>
            <td>
                <div class="player-cell">
                    <div class="player-avatar">${escapeHTML(coach.fullName?.charAt(0)?.toUpperCase())}</div>
                    <span class="player-name">${escapeHTML(coach.fullName)}</span>
                </div>
            </td>
            <td>${escapeHTML(coach.age)}</td>
            <td>${escapeHTML(coach.gender || "-")}</td>
            <td><span class="role-badge">${escapeHTML(coach.specialization || "-")}</span></td>
            <td>${escapeHTML(coach.experience ?? 0)} years</td>
            <td>${escapeHTML(coach.phone)}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-button" title="Edit" onclick="editCoach(${coach.id})">
                        <i data-lucide="pencil"></i>
                    </button>
                    <button class="action-button delete" title="Delete" onclick="askDelete(${coach.id}, 'coach')">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join("");

    lucide.createIcons();
}

function openPlayerModal() {
    openModal("player");
}

function openCoachModal() {
    openModal("coach");
}

function openModal(type, record = null) {
    document.getElementById("recordForm").reset();
    document.getElementById("recordId").value = record?.id || "";
    document.getElementById("recordType").value = type;

    const isPlayer = type === "player";

    document.getElementById("modalTitle").textContent =
        record ? `Edit ${isPlayer ? "Player" : "Coach"}` :
            `Add ${isPlayer ? "Player" : "Coach"}`;

    document.getElementById("modalSubtitle").textContent =
        `Enter the ${isPlayer ? "player" : "coach"} details below.`;

    document.getElementById("submitButton").textContent =
        record ? "Update Record" : "Save Record";

    document.getElementById("battingGroup").style.display = isPlayer ? "flex" : "none";
    document.getElementById("bowlingGroup").style.display = isPlayer ? "flex" : "none";
    document.getElementById("roleGroup").style.display = isPlayer ? "flex" : "none";
    document.getElementById("specializationGroup").style.display = isPlayer ? "none" : "flex";
    document.getElementById("experienceGroup").style.display = isPlayer ? "none" : "flex";

    if (record) {
        document.getElementById("fullName").value = record.fullName || "";
        document.getElementById("age").value = record.age ?? "";
        document.getElementById("gender").value = record.gender || "";
        document.getElementById("phone").value = record.phone || "";
        document.getElementById("joiningDate").value = record.joiningDate || "";

        if (isPlayer) {
            document.getElementById("battingStyle").value = record.battingStyle || "";
            document.getElementById("bowlingStyle").value = record.bowlingStyle || "";
            document.getElementById("playingRole").value = record.playingRole || "";
        } else {
            document.getElementById("specialization").value = record.specialization || "";
            document.getElementById("experience").value = record.experience ?? "";
        }
    } else {
        document.getElementById("joiningDate").value = today;
    }

    document.getElementById("recordModal").classList.add("show");
}

function closeModal() {
    document.getElementById("recordModal").classList.remove("show");
}

function editPlayer(id) {
    const player = players.find(p => p.id === id);
    if (player) openModal("player", player);
}

function editCoach(id) {
    const coach = coaches.find(c => c.id === id);
    if (coach) openModal("coach", coach);
}

document.getElementById("recordForm").addEventListener("submit", async event => {
    event.preventDefault();

    const type = document.getElementById("recordType").value;
    const id = document.getElementById("recordId").value;
    const isPlayer = type === "player";

    const record = {
        fullName: document.getElementById("fullName").value.trim(),
        age: Number(document.getElementById("age").value),
        gender: document.getElementById("gender").value,
        phone: document.getElementById("phone").value.trim(),
        joiningDate: document.getElementById("joiningDate").value || null
    };

    if (isPlayer) {
        Object.assign(record, {
            battingStyle: document.getElementById("battingStyle").value,
            bowlingStyle: document.getElementById("bowlingStyle").value,
            playingRole: document.getElementById("playingRole").value
        });
    } else {
        Object.assign(record, {
            specialization: document.getElementById("specialization").value,
            experience: Number(document.getElementById("experience").value || 0)
        });
    }

    const url = isPlayer ? API.players : API.coaches;

    try {
        await apiRequest(id ? `${url}/${id}` : url, {
            method: id ? "PUT" : "POST",
            body: JSON.stringify(record)
        });

        closeModal();
        await (isPlayer ? loadPlayers() : loadCoaches());
        showToast(`${isPlayer ? "Player" : "Coach"} ${id ? "updated" : "added"} successfully!`);
    } catch (error) {
        console.error(error);
        showToast("Unable to save record. Please check the details.");
    }
});

function askDelete(id, type) {
    deleteId = id;
    deleteType = type;
    document.getElementById("deleteModal").classList.add("show");
}

function closeDeleteModal() {
    document.getElementById("deleteModal").classList.remove("show");
    deleteId = null;
    deleteType = null;
}

async function confirmDelete() {
    if (!deleteId || !deleteType) return;

    const url = deleteType === "player" ? API.players : API.coaches;

    try {
        await apiRequest(`${url}/${deleteId}`, { method: "DELETE" });

        closeDeleteModal();

        if (deleteType === "player") {
            await loadPlayers();
        } else {
            await loadCoaches();
        }

        showToast("Record deleted successfully!");
    } catch (error) {
        console.error(error);
        showToast("Unable to delete record.");
    }
}

async function loadAttendance() {
    const date = document.getElementById("attendanceDate").value;

    if (!date) {
        showToast("Please select a date.");
        return;
    }

    try {
        const [playerResponse, attendanceResponse] = await Promise.all([
            apiRequest(API.players),
            apiRequest(`${API.attendance}?date=${encodeURIComponent(date)}`)
        ]);

        players = playerResponse;
        attendanceRecords = attendanceResponse;

        renderAttendance();
        updateAttendanceSummary();
        updateDashboardAttendance();
    } catch (error) {
        console.error(error);
        showToast("Unable to load attendance. Check the backend.");
    }
}

function renderAttendance() {
    const body = document.getElementById("attendanceTableBody");

    if (!players.length) {
        body.innerHTML = `<tr><td colspan="4" class="empty-state">No players registered yet.</td></tr>`;
        return;
    }

    body.innerHTML = players.map(player => {
        const record = attendanceRecords.find(item => item.player?.id === player.id);
        const status = record?.status || "";

        return `
            <tr>
                <td>
                    <div class="player-cell">
                        <div class="player-avatar">${escapeHTML(player.fullName?.charAt(0)?.toUpperCase())}</div>
                        <span class="player-name">${escapeHTML(player.fullName)}</span>
                    </div>
                </td>
                <td>${escapeHTML(player.playingRole || "-")}</td>
                <td>${escapeHTML(player.phone)}</td>
                <td>
                    <select class="status-select ${status.toLowerCase()}"
                            data-player-id="${player.id}"
                            onchange="updateAttendanceStatus(this)">
                        <option value="" ${!status ? "selected" : ""}>Not Marked</option>
                        <option value="Present" ${status === "Present" ? "selected" : ""}>Present</option>
                        <option value="Absent" ${status === "Absent" ? "selected" : ""}>Absent</option>
                    </select>
                </td>
            </tr>
        `;
    }).join("");

    updateAttendanceSummary();
}

function updateAttendanceStatus(select) {
    select.classList.remove("present", "absent");

    if (select.value) {
        select.classList.add(select.value.toLowerCase());
    }

    updateAttendanceSummary();
}

function updateAttendanceSummary() {
    const selects = [...document.querySelectorAll("#attendanceTableBody .status-select")];

    const present = selects.filter(select => select.value === "Present").length;
    const absent = selects.filter(select => select.value === "Absent").length;
    const unmarked = selects.length - present - absent;

    document.getElementById("attendanceTotal").textContent = selects.length;
    document.getElementById("attendancePresent").textContent = present;
    document.getElementById("attendanceAbsent").textContent = absent;
    document.getElementById("attendanceUnmarked").textContent = unmarked;

    const percentage = selects.length
        ? Math.round((present / selects.length) * 100)
        : 0;

    document.getElementById("attendanceRate").textContent = percentage + "%";
    document.getElementById("presentToday").textContent = present;
    document.getElementById("overviewAttendance").textContent = percentage + "%";
    document.getElementById("attendanceProgress").style.width = percentage + "%";
}

async function updateDashboardAttendance() {
    if (document.getElementById("attendanceDate").value !== today) return;

    updateAttendanceSummary();
}

async function saveAttendance() {
    const date = document.getElementById("attendanceDate").value;

    if (!date) {
        showToast("Please select a date.");
        return;
    }

    const selects = [...document.querySelectorAll("#attendanceTableBody .status-select")];

    if (!selects.length) {
        showToast("No players available.");
        return;
    }

    if (selects.some(select => !select.value)) {
        showToast("Please mark every player's attendance.");
        return;
    }

    const records = selects.map(select => ({
        player: {
            id: Number(select.dataset.playerId)
        },
        attendanceDate: date,
        status: select.value
    }));

    try {
        for (const record of records) {
            await apiRequest(API.attendance, {
                method: "POST",
                body: JSON.stringify(record)
            });
        }

        showToast("Attendance saved successfully!");
        await loadAttendance();

        if (date === today) {
            updateDashboardAttendance();
        }
    } catch (error) {
        console.error(error);
        showToast("Unable to save attendance. Please try again.");
    }
}

async function initializeApp() {
    await Promise.all([loadPlayers(), loadCoaches()]);
    await loadAttendance();
}

initializeApp();
