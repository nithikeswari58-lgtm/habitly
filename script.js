// ======================================
// HABITLY - WEEK 2 + WEEK 3
// COMPLETE UPDATED VERSION
// ======================================


// 1. SELECT HTML ELEMENTS

const habitGrid = document.getElementById("habitGrid");
const habitForm = document.getElementById("habitForm");
const habitInput = document.getElementById("habitInput");

const doneToday = document.getElementById("doneToday");
const totalHabits = document.getElementById("totalHabits");

const formMessage = document.getElementById("formMessage");

const currentDate = document.getElementById("currentDate");

const quoteText = document.getElementById("quoteText");
const quoteAuthor = document.getElementById("quoteAuthor");


// 2. DEFAULT HABITS

const defaultHabits = [
    { id: 1, name: "Reading", emoji: "📚", completedDates: [] },
    { id: 2, name: "Drink Water", emoji: "💧", completedDates: [] },
    { id: 3, name: "Meditation", emoji: "🧘", completedDates: [] },
    { id: 4, name: "Exercise", emoji: "🏃", completedDates: [] },
    { id: 5, name: "Journaling", emoji: "✍️", completedDates: [] }
];

let habits = loadHabits();

let selectedEmoji = "🌱";

let activeFilter = localStorage.getItem("habitlyFilter") || "all";


// 3. DATE FUNCTIONS

function getTodayDate() {
    return getDateString(0);
}

function getDateString(daysAgo) {

    const date = new Date();

    date.setDate(date.getDate() - daysAgo);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// 4. CURRENT STREAK

function calculateStreak(completedDates) {

    let streak = 0;

    let daysAgo = completedDates.includes(getTodayDate()) ? 0 : 1;

    while (completedDates.includes(getDateString(daysAgo))) {

        streak++;
        daysAgo++;
    }

    return streak;
}


// 5. WEEKLY DATA

function getWeeklyData() {

    const data = [];

    for (let i = 6; i >= 0; i--) {

        const date = getDateString(i);

        const completedCount = habits.filter(habit =>
            habit.completedDates.includes(date)
        ).length;

        const percentage = habits.length === 0
            ? 0
            : Math.round((completedCount / habits.length) * 100);

        const dayName = new Date(date + "T12:00:00")
            .toLocaleDateString("en-US", { weekday: "short" });

        data.push({
            date,
            dayName,
            percentage,
            isToday: i === 0
        });
    }

    return data;
}


// 6. DISPLAY CURRENT DATE

currentDate.textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});


// 7. LOAD HABITS

function loadHabits() {

    try {

        const savedHabits = localStorage.getItem("habitlyHabits");

        if (savedHabits !== null) {

            const parsedHabits = JSON.parse(savedHabits);

            if (
                Array.isArray(parsedHabits) &&
                parsedHabits.every(habit =>
                    habit &&
                    typeof habit.id === "number" &&
                    typeof habit.name === "string" &&
                    typeof habit.emoji === "string" &&
                    Array.isArray(habit.completedDates)
                )
            ) {
                return parsedHabits;
            }
        }

    } catch (error) {

        console.error("Unable to load habits:", error);
    }

    return defaultHabits;
}


// 8. SAVE HABITS

function saveHabits() {

    try {

        localStorage.setItem("habitlyHabits", JSON.stringify(habits));

    } catch (error) {

        console.error("Unable to save habits:", error);

        showMessage("Unable to save data. Please check browser storage.");
    }
}


// 9. CREATE WEEK 3 DASHBOARD AND FILTERS

function createWeek3Layout() {

    const style = document.createElement("style");

    style.textContent = `

        .week3-dashboard {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 15px;
            margin: 20px 0;
        }

        .week3-stat {
            background: white;
            padding: 20px;
            border-radius: 14px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        }

        .week3-stat h4 {
            font-size: 13px;
            color: #64748b;
            margin-bottom: 10px;
        }

        .week3-stat strong {
            font-size: 25px;
            color: #0B1F3A;
        }

        .weekly-chart-card {
            background: white;
            padding: 22px;
            border-radius: 15px;
            margin: 20px 0;
            box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        }

        .weekly-chart-card h3 {
            color: #0B1F3A;
            margin-bottom: 20px;
        }

        .weekly-chart {
            display: grid;
            grid-template-columns: repeat(7, 1fr);
            gap: 12px;
            align-items: end;
            min-height: 160px;
        }

        .chart-day {
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            height: 150px;
        }

        .chart-percent {
            font-size: 11px;
            color: #64748b;
        }

        .chart-bar-area {
            height: 100px;
            width: 100%;
            display: flex;
            align-items: end;
            justify-content: center;
            background: #f1f5f9;
            border-radius: 8px;
            overflow: hidden;
        }

        .chart-bar {
            width: 65%;
            background: #14B8A6;
            border-radius: 7px 7px 0 0;
            min-height: 0;
            transition: height 0.3s ease;
        }

        .chart-day.today .chart-bar {
            background: #0B1F3A;
        }

        .chart-day.today .chart-label {
            color: #14B8A6;
            font-weight: bold;
        }

        .chart-label {
            font-size: 11px;
            color: #64748b;
        }

        .habit-filters {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            margin: 20px 0;
        }

        .filter-btn {
            border: none;
            padding: 9px 18px;
            border-radius: 20px;
            background: #e2e8f0;
            color: #334155;
            cursor: pointer;
            font-weight: 600;
        }

        .filter-btn.active {
            background: #14B8A6;
            color: white;
        }

        .habit-streak {
            color: #e67e22;
            font-size: 13px;
            margin: 8px 0;
        }

        .filter-empty {
            padding: 20px;
            text-align: center;
            color: #64748b;
            grid-column: 1 / -1;
        }

        @media(max-width: 600px) {

            .week3-dashboard {
                grid-template-columns: 1fr;
            }

            .weekly-chart-card {
                padding: 12px;
            }

            .weekly-chart {
                gap: 5px;
            }

            .chart-label,
            .chart-percent {
                font-size: 10px;
            }

            .filter-btn {
                padding: 8px 13px;
            }
        }
    `;

    document.head.appendChild(style);

    const dashboard = document.createElement("section");

    dashboard.innerHTML = `

        <div class="week3-dashboard">

            <div class="week3-stat">
                <h4>🏆 Best Streak</h4>
                <strong id="bestStreak">0 Days</strong>
            </div>

            <div class="week3-stat">
                <h4>📈 This Week</h4>
                <strong id="thisWeek">0%</strong>
            </div>

            <div class="week3-stat">
                <h4>🔥 Total Habits</h4>
                <strong id="week3Total">0</strong>
            </div>

        </div>

        <div class="weekly-chart-card">

            <h3>📊 Weekly Progress</h3>

            <div class="weekly-chart" id="weeklyChart"></div>

        </div>

        <div class="habit-filters">

            <button class="filter-btn" data-filter="all">
                All
            </button>

            <button class="filter-btn" data-filter="done">
                Done Today
            </button>

            <button class="filter-btn" data-filter="pending">
                Pending
            </button>

        </div>
    `;

    habitGrid.parentNode.insertBefore(dashboard, habitGrid);

    dashboard.addEventListener("click", function(event) {

        const button = event.target.closest(".filter-btn");

        if (!button) return;

        activeFilter = button.dataset.filter;

        localStorage.setItem("habitlyFilter", activeFilter);

        renderHabits();
    });
}


// 10. CREATE HABIT CARD

function createHabitCard(habit) {

    const isCompleted = habit.completedDates.includes(getTodayDate());

    const streak = calculateStreak(habit.completedDates);

    return `

        <article class="habit-card">

            <div class="habit-icon">${habit.emoji}</div>

            <h3>${escapeHTML(habit.name)}</h3>

            <p class="habit-status">
                ${isCompleted ? "✨ Completed today!" : "🌱 One step at a time."}
            </p>

            <p class="habit-streak">
                🔥 ${streak} Day Streak
            </p>

            <div class="habit-actions">

                <button
                    class="complete-btn ${isCompleted ? "completed" : ""}"
                    data-id="${habit.id}"
                    type="button"
                >
                    ${isCompleted ? "✓ Completed" : "Complete"}
                </button>

                <button
                    class="delete-btn"
                    data-id="${habit.id}"
                    type="button"
                    aria-label="Delete ${escapeHTML(habit.name)}"
                >
                    🗑️
                </button>

            </div>

        </article>
    `;
}


// 11. PREVENT HTML INJECTION

function escapeHTML(value) {

    return value.replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


// 12. RENDER HABITS WITH FILTERS

function renderHabits() {

    const today = getTodayDate();

    let filteredHabits = habits;

    if (activeFilter === "done") {

        filteredHabits = habits.filter(habit =>
            habit.completedDates.includes(today)
        );

    } else if (activeFilter === "pending") {

        filteredHabits = habits.filter(habit =>
            !habit.completedDates.includes(today)
        );
    }

    document.querySelectorAll(".filter-btn").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === activeFilter
        );
    });

    if (filteredHabits.length === 0) {

        habitGrid.innerHTML = `
            <div class="filter-empty">
                🌱 No habits found in this category.
            </div>
        `;

    } else {

        habitGrid.innerHTML = filteredHabits.map(createHabitCard).join("");
    }

    updateSummary();
    updateWeeklyDashboard();
}


// 13. UPDATE SUMMARY

function updateSummary() {

    const today = getTodayDate();

    const completedCount = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;

    doneToday.textContent = `${completedCount}/${habits.length}`;

    totalHabits.textContent = habits.length;
}


// 14. UPDATE WEEKLY DASHBOARD

function updateWeeklyDashboard() {

    const bestStreak = habits.length === 0
        ? 0
        : Math.max(...habits.map(habit =>
            calculateStreak(habit.completedDates)
        ));

    document.getElementById("bestStreak").textContent =
        `${bestStreak} Days`;

    document.getElementById("week3Total").textContent =
        habits.length;

    const weeklyData = getWeeklyData();

    const totalPossible = habits.length * 7;

    const totalCompleted = weeklyData.reduce((sum, day) => {

        return sum + habits.filter(habit =>
            habit.completedDates.includes(day.date)
        ).length;

    }, 0);

    const weeklyPercentage = totalPossible === 0
        ? 0
        : Math.round((totalCompleted / totalPossible) * 100);

    document.getElementById("thisWeek").textContent =
        `${weeklyPercentage}%`;

    const chart = document.getElementById("weeklyChart");

    chart.innerHTML = weeklyData.map(day => `

        <div class="chart-day ${day.isToday ? "today" : ""}">

            <span class="chart-percent">
                ${day.percentage}%
            </span>

            <div class="chart-bar-area">

                <div
                    class="chart-bar"
                    style="height: ${day.percentage}%"
                ></div>

            </div>

            <span class="chart-label">
                ${day.dayName}
            </span>

        </div>

    `).join("");
}


// 15. SHOW FORM MESSAGE

function showMessage(message) {

    formMessage.textContent = message;
}


// 16. EMOJI SELECTION

const emojiButtons = document.querySelectorAll(".emoji-btn");

emojiButtons.forEach(button => {

    button.addEventListener("click", () => {

        emojiButtons.forEach(btn =>
            btn.classList.remove("selected")
        );

        button.classList.add("selected");

        selectedEmoji = button.dataset.emoji;
    });
});


// 17. ADD NEW HABIT

habitForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const habitName = habitInput.value.trim();

    if (habitName === "") {

        showMessage("Please enter a habit name.");

        habitInput.focus();

        return;
    }

    const duplicateHabit = habits.some(habit =>
        habit.name.toLowerCase() === habitName.toLowerCase()
    );

    if (duplicateHabit) {

        showMessage("This habit already exists. Try another one!");

        return;
    }

    const newHabit = {

        id: Date.now(),

        name: habitName,

        emoji: selectedEmoji,

        completedDates: []
    };

    habits.push(newHabit);

    saveHabits();

    renderHabits();

    habitForm.reset();

    showMessage("Your new habit has been added successfully! 🌱");

    habitInput.focus();
});


// 18. COMPLETE AND DELETE HABITS

habitGrid.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const habitId = Number(button.dataset.id);

    const habit = habits.find(item => item.id === habitId);

    if (!habit) return;


    // COMPLETE / UNDO

    if (button.classList.contains("complete-btn")) {

        const today = getTodayDate();

        if (habit.completedDates.includes(today)) {

            habit.completedDates = habit.completedDates.filter(
                date => date !== today
            );

        } else {

            habit.completedDates.push(today);
        }

        saveHabits();

        renderHabits();
    }


    // DELETE

    if (button.classList.contains("delete-btn")) {

        const confirmDelete = confirm(
            `Are you sure you want to delete "${habit.name}"?`
        );

        if (confirmDelete) {

            habits = habits.filter(item => item.id !== habitId);

            saveHabits();

            renderHabits();
        }
    }
});


// 19. DAILY QUOTE FALLBACK

const fallbackQuotes = [

    {
        quote: "Small steps every day lead to big results.",
        author: "Unknown"
    },

    {
        quote: "Success is the sum of small efforts repeated daily.",
        author: "Robert Collier"
    },

    {
        quote: "Great things are done by a series of small things brought together.",
        author: "Vincent van Gogh"
    },

    {
        quote: "It always seems impossible until it's done.",
        author: "Nelson Mandela"
    }
];


// 20. FETCH DAILY QUOTE

async function fetchDailyQuote() {

    quoteText.textContent = "Loading...";

    quoteAuthor.textContent = "";

    try {

        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {

            throw new Error("Quote request failed");
        }

        const data = await response.json();

        if (!data.quote || !data.author) {

            throw new Error("Invalid quote data");
        }

        quoteText.textContent = `"${data.quote}"`;

        quoteAuthor.textContent = `— ${data.author}`;

    } catch (error) {

        console.error("Quote API error:", error);

        const randomIndex = Math.floor(
            Math.random() * fallbackQuotes.length
        );

        const quote = fallbackQuotes[randomIndex];

        quoteText.textContent = `"${quote.quote}"`;

        quoteAuthor.textContent = `— ${quote.author}`;
    }
}


// 21. INITIALIZE APPLICATION

createWeek3Layout();

renderHabits();

fetchDailyQuote();
