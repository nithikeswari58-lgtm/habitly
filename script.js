
/* =====================================
   HABITLY - WEEK 4
   COMPLETE HABIT TRACKER
===================================== */


/* 1. SELECT ELEMENTS */

const habitGrid = document.getElementById("habitGrid");
const habitForm = document.getElementById("habitForm");
const habitInput = document.getElementById("habitInput");

const doneToday = document.getElementById("doneToday");
const totalHabits = document.getElementById("totalHabits");

const formMessage = document.getElementById("formMessage");

const currentDate = document.getElementById("currentDate");

const quoteText = document.getElementById("quoteText");
const quoteAuthor = document.getElementById("quoteAuthor");

const themeToggle = document.getElementById("themeToggle");

const bestStreakElement = document.getElementById("bestStreak");
const weeklyChart = document.getElementById("weeklyChart");


/* 2. DEFAULT HABITS */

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

let previousBestStreak = null;


/* 3. DARK MODE */

function initializeTheme() {

    const savedTheme = localStorage.getItem("habitlyTheme");

    const systemPrefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
    ).matches;

    const theme = savedTheme ||
        (systemPrefersDark ? "dark" : "light");

    applyTheme(theme, false);
}


function applyTheme(theme, save = true) {

    document.documentElement.dataset.theme = theme;

    const isDark = theme === "dark";

    themeToggle.textContent = isDark ? "☀️" : "🌙";

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );

    themeToggle.title = isDark ? "Switch to light mode" : "Switch to dark mode";

    if (save) {
        localStorage.setItem("habitlyTheme", theme);
    }
}


themeToggle.addEventListener("click", function() {

    const currentTheme = document.documentElement.dataset.theme;

    applyTheme(currentTheme === "dark" ? "light" : "dark");

});


/* 4. DATE FUNCTIONS */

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


/* 5. CURRENT DATE */

currentDate.textContent = new Date().toLocaleDateString("en-IN", {

    weekday: "long",

    day: "numeric",

    month: "long",

    year: "numeric"

});


/* 6. LOAD HABITS */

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
                    Array.isArray(habit.completedDates) &&
                    habit.completedDates.every(date =>
                        typeof date === "string"
                    )
                )
            ) {

                return parsedHabits;

            }

        }

    } catch (error) {

        console.error("Unable to load habits:", error);

    }

    return defaultHabits.map(habit => ({
        ...habit,
        completedDates: [...habit.completedDates]
    }));

}


/* 7. SAVE HABITS */

function saveHabits() {

    try {

        localStorage.setItem(
            "habitlyHabits",
            JSON.stringify(habits)
        );

    } catch (error) {

        console.error("Unable to save habits:", error);

        showMessage("Unable to save data. Please check browser storage.");

    }

}


/* 8. CALCULATE STREAK */

function calculateStreak(completedDates) {

    let streak = 0;

    let daysAgo = completedDates.includes(getTodayDate()) ? 0 : 1;

    while (completedDates.includes(getDateString(daysAgo))) {

        streak++;

        daysAgo++;

    }

    return streak;

}


/* 9. GET WEEKLY DATA */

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


/* 10. HTML SAFETY */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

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


/* 11. FORM MESSAGE */

function showMessage(message) {

    formMessage.textContent = message;

}


/* 12. WEEKLY DASHBOARD UPDATE */

function updateWeeklyDashboard() {

    const bestStreak = habits.length === 0
        ? 0
        : Math.max(...habits.map(habit =>
            calculateStreak(habit.completedDates)
        ));

    bestStreakElement.textContent = `${bestStreak} Days`;

    if (
        previousBestStreak !== null &&
        previousBestStreak !== bestStreak
    ) {

        bestStreakElement.classList.remove("streak-bump");

        void bestStreakElement.offsetWidth;

        bestStreakElement.classList.add("streak-bump");

    }

    previousBestStreak = bestStreak;


    document.getElementById("week3Total").textContent = habits.length;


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


    weeklyChart.innerHTML = weeklyData.map(day => `

        <div class="chart-day ${day.isToday ? "today" : ""}">

            <span class="chart-percent">
                ${day.percentage}%
            </span>

            <div class="chart-bar-area">

                <div
                    class="chart-bar"
                    data-height="${day.percentage}"
                ></div>

            </div>

            <span class="chart-label">
                ${day.dayName}
            </span>

        </div>

    `).join("");


    // Animate chart bars from zero.

    requestAnimationFrame(() => {

        requestAnimationFrame(() => {

            document.querySelectorAll(".chart-bar").forEach(bar => {

                bar.style.height = `${bar.dataset.height}%`;

            });

        });

    });

}


/* 13. UPDATE SUMMARY */

function updateSummary() {

    const today = getTodayDate();

    const completedCount = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;

    doneToday.textContent = `${completedCount}/${habits.length}`;

    totalHabits.textContent = habits.length;

}


/* 14. CREATE HABIT CARD */

function createHabitCard(habit, index) {

    const isCompleted = habit.completedDates.includes(getTodayDate());

    const streak = calculateStreak(habit.completedDates);

    return `

        <article class="habit-card" style="animation-delay: ${index * 0.06}s">

            <div class="habit-icon" aria-hidden="true">
                ${escapeHTML(habit.emoji)}
            </div>

            <h3>${escapeHTML(habit.name)}</h3>

            <p class="habit-status">
                ${isCompleted
                    ? "✨ Completed today!"
                    : "🌱 One step at a time."
                }
            </p>

            <p class="habit-streak">
                🔥 <span class="streak-value">${streak}</span> Day Streak
            </p>

            <div class="habit-actions">

                <button
                    class="complete-btn ${isCompleted ? "completed" : ""}"
                    data-id="${habit.id}"
                    type="button"
                    aria-label="${isCompleted ? "Undo completion of" : "Complete"} ${escapeHTML(habit.name)}"
                >

                    ${isCompleted ? "✓ Completed" : "Complete"}

                </button>

                <button
                    class="delete-btn"
                    data-id="${habit.id}"
                    type="button"
                    aria-label="Delete ${escapeHTML(habit.name)}"
                    title="Delete habit"
                >

                    🗑️

                </button>

            </div>

        </article>

    `;

}


/* 15. RENDER HABITS */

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

        const isActive = button.dataset.filter === activeFilter;

        button.classList.toggle("active", isActive);

        button.setAttribute("aria-pressed", String(isActive));

    });


    if (filteredHabits.length === 0) {

        habitGrid.innerHTML = `

            <div class="filter-empty">

                🌱 No habits found in this category.

            </div>

        `;

    } else {

        habitGrid.innerHTML = filteredHabits
            .map((habit, index) => createHabitCard(habit, index))
            .join("");

    }


    updateSummary();

    updateWeeklyDashboard();

}


/* 16. FILTER BUTTONS */

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", function() {

        activeFilter = this.dataset.filter;

        localStorage.setItem("habitlyFilter", activeFilter);

        renderHabits();

    });

});


/* 17. EMOJI SELECTION */

const emojiButtons = document.querySelectorAll(".emoji-btn");

emojiButtons.forEach(button => {

    button.addEventListener("click", function() {

        emojiButtons.forEach(btn => {

            btn.classList.remove("selected");

            btn.setAttribute("aria-pressed", "false");

        });

        this.classList.add("selected");

        this.setAttribute("aria-pressed", "true");

        selectedEmoji = this.dataset.emoji;

    });

});


/* 18. ADD NEW HABIT */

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

    activeFilter = "all";

    localStorage.setItem("habitlyFilter", activeFilter);

    saveHabits();

    renderHabits();

    habitForm.reset();

    showMessage("Your new habit has been added successfully! 🌱");

    habitInput.focus();

});


/* 19. COMPLETE AND DELETE HABITS */

habitGrid.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const habitId = Number(button.dataset.id);

    const habit = habits.find(item => item.id === habitId);

    if (!habit) return;


    // COMPLETE / UNDO

    if (button.classList.contains("complete-btn")) {

        const today = getTodayDate();

        const wasCompleted = habit.completedDates.includes(today);

        if (wasCompleted) {

            habit.completedDates = habit.completedDates.filter(
                date => date !== today
            );

        } else {

            habit.completedDates.push(today);

        }


        saveHabits();

        renderHabits();


        // Small pop animation when completing a habit.

        if (!wasCompleted) {

            const updatedButton = habitGrid.querySelector(
                `.complete-btn[data-id="${habitId}"]`
            );

            if (updatedButton) {

                updatedButton.classList.add("pop");

            }

        }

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

            showMessage("Habit deleted successfully.");

        }

    }

});


/* 20. DAILY QUOTES */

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
    },

    {
        quote: "Believe you can and you're halfway there.",
        author: "Theodore Roosevelt"
    }

];


/* 21. FETCH DAILY QUOTE */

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


/* 22. INITIALIZE APPLICATION */

initializeTheme();

renderHabits();

fetchDailyQuote();
