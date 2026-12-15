let tasks = JSON.parse(localStorage.getItem("hamrahTasks") || "[]");

function showSection(id, button) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(id).classList.add("active");

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });

    if (button) button.classList.add("active");
    else {
        const nav = [...document.querySelectorAll(".nav-item")];
        const index = ["home", "tasks", "study", "habits", "focus"].indexOf(id);
        if (index >= 0) nav[index].classList.add("active");
    }
}

function saveTasks() {
    localStorage.setItem("hamrahTasks", JSON.stringify(tasks));
}

function addTask() {
    const input = document.getElementById("taskInput");
    const title = input.value.trim();

    if (!title) {
        alert("لطفاً عنوان کار را وارد کن.");
        return;
    }

    tasks.push({
        id: Date.now(),
        title: title,
        done: false
    });

    input.value = "";
    saveTasks();
    renderTasks();
}

function toggleTask(id) {
    tasks = tasks.map(task =>
        task.id === id ? {...task, done: !task.done} : task
    );

    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

function renderTasks() {
    const list = document.getElementById("taskList");
    const home = document.getElementById("homeTasks");

const row = (task) => `
    <div class="task-row ${task.done ? "done" : ""}">
        <input type="checkbox"
            ${task.done ? "checked" : ""}
            onchange="toggleTask(${task.id})">
        <span>${escapeHTML(task.title)}</span>
        <button class="delete-btn"
            onclick="deleteTask(${task.id})">🗑️</button>
    </div>
`;

    list.innerHTML = tasks.length
        ? tasks.map(row).join("")
        : '<p class="empty">هنوز کاری ثبت نشده است.</p>';

    home.innerHTML = tasks.length
        ? tasks.slice(0, 4).map(row).join("")
        : '<p class="empty">هنوز کاری اضافه نکردی.</p>';

    const total = tasks.length;
    const done = tasks.filter(t => t.done).length;
    const progress = total ? Math.round(done / total * 100) : 0;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("doneTasks").textContent = done;
    document.getElementById("progressText").textContent = progress + "٪";
    document.getElementById("progressBar").style.width = progress + "%";

    document.getElementById("progressMessage").textContent =
        total === 0 ? "هنوز کاری ثبت نکردی. از همین حالا شروع کن!" :
        progress === 100 ? "آفرین! تمام کارهای امروز انجام شدند." :
        "ادامه بده! هر قدم تو ارزشمنده.";
}

function escapeHTML(text) {
    return text.replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

let timerSeconds = 25 * 60;
let timerInterval = null;

function updateTimer() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;

    document.getElementById("timer").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function startTimer() {
    if (timerInterval) return;

    timerInterval = setInterval(() => {
        if (timerSeconds > 0) {
            timerSeconds--;
            updateTimer();
        } else {
            clearInterval(timerInterval);
            timerInterval = null;
            alert("زمان تمرکز به پایان رسید!");
        }
    }, 1000);
}

function resetTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerSeconds = 25 * 60;
    updateTimer();
}

document.getElementById("today").textContent =
    new Intl.DateTimeFormat("fa-IR", {
        dateStyle: "full"
    }).format(new Date());

renderTasks();
updateTimer();
// ===== STUDY SCHEDULE =====

let studyClasses = JSON.parse(
    localStorage.getItem("studyClasses") || "[]"
);

const scheduleDays = [
    "شنبه",
    "یکشنبه",
    "دوشنبه",
    "سه‌شنبه",
    "چهارشنبه",
    "پنجشنبه",
    "جمعه"
];

const scheduleGrid = document.getElementById("scheduleGrid");

function saveStudyClasses() {
    localStorage.setItem(
        "studyClasses",
        JSON.stringify(studyClasses)
    );
}

function renderSchedule() {
    scheduleGrid.innerHTML = "";

    scheduleDays.forEach(day => {
        const dayBox = document.createElement("div");
dayBox.className = "schedule-day";

dayBox.innerHTML = `<h4>${day}</h4>`;

const dayClasses = studyClasses.filter(
    item => item.day === day
);

dayClasses.forEach(item => {
    const classBox = document.createElement("div");
    classBox.className = "schedule-class";

    classBox.innerHTML = `
        <strong>${escapeHTML(item.name)}</strong>
        <p>${escapeHTML(item.start)} - ${escapeHTML(item.end)}</p>
    `;

    dayBox.appendChild(classBox);
});

scheduleGrid.appendChild(dayBox);
});
}

renderSchedule();
// ===== STUDY CLASS FORM =====

const classModal = document.getElementById("classModal");
const classNameInput = document.getElementById("className");
const classDayInput = document.getElementById("classDay");
const classStartInput = document.getElementById("classStart");
const classEndInput = document.getElementById("classEnd");

const saveClassBtn = document.getElementById("saveClassBtn");
const closeClassBtn = document.getElementById("closeClassBtn");

// Open form
document.getElementById("addClassBtn").addEventListener("click", function() {
    classNameInput.value = "";
    classDayInput.value = "شنبه";
    classStartInput.value = "";
    classEndInput.value = "";

    classModal.style.display = "flex";
});

// Close form
closeClassBtn.addEventListener("click", function() {
    classModal.style.display = "none";
});


// Save class
saveClassBtn.addEventListener("click", function() {

    const name = classNameInput.value.trim();
    const day = classDayInput.value;
    const start = classStartInput.value;
    const end = classEndInput.value;

    // Check empty fields
    if (!name || !day || !start || !end) {
        alert("لطفاً تمام اطلاعات را وارد کنید.");
        return;
    }

    // Check time
    if (end <= start) {
        alert("ساعت پایان باید بعد از ساعت شروع باشد.");
        return;
    }

    // Add class
    studyClasses.push({
        name: name,
        day: day,
        start: start,
        end: end
    });

    // Save and render
    saveStudyClasses();
    renderSchedule();

    // Close modal
    classModal.style.display = "none";

    // Success message
    alert("کلاس با موفقیت ذخیره شد!");

});
/* ===== MY HABITS ===== */

(() => {
    const habitInput = document.getElementById("habitInput");
    const addHabitBtn = document.getElementById("addHabitBtn");
    const habitList = document.getElementById("habitList");

    const totalHabits = document.getElementById("totalHabits");
    const completedHabits = document.getElementById("completedHabits");
    const habitStreak = document.getElementById("habitStreak");
    const habitDate = document.getElementById("habitDate");

    if (!habitInput || !addHabitBtn || !habitList) return;

    let habits = [];

    try {
        habits = JSON.parse(localStorage.getItem("habits") || "[]");
        if (!Array.isArray(habits)) habits = [];
    } catch {
        habits = [];
    }

    const today = () => {
        const d = new Date();
        return [
            d.getFullYear(),
            String(d.getMonth() + 1).padStart(2, "0"),
            String(d.getDate()).padStart(2, "0")
        ].join("-");
    };

    const saveHabits = () => {
        localStorage.setItem("habits", JSON.stringify(habits));
    };

    const escapeHabitHTML = (text) => {
        return String(text).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    };

    function getStreak() {
        const dates = new Set(
            habits.flatMap(habit => habit.completedDates || [])
        );

        let current = new Date();
        
        if (!dates.has(today())) {
            current.setDate(current.getDate() - 1);
        }

        let streak = 0;

        while (dates.has(
            `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, "0")}-${String(current.getDate()).padStart(2, "0")}`
        )) {
            streak++;
            current.setDate(current.getDate() - 1);
        }

        return streak;
    }

    function renderHabits() {
        const todayDate = today();

        const completed = habits.filter(habit =>
            (habit.completedDates || []).includes(todayDate)
        ).length;

        totalHabits.textContent = habits.length;
        completedHabits.textContent = completed;
        habitStreak.textContent = getStreak();

        habitDate.textContent = new Date().toLocaleDateString("fa-IR");

        if (habits.length === 0) {
            habitList.innerHTML =
                '<p class="muted">هنوز عادتی اضافه نکرده‌ای.</p>';
            return;
        }

        habitList.innerHTML = habits.map(habit => {
            const done = (habit.completedDates || []).includes(todayDate);

            return ` 
                <div class="habit-item ${done ? "completed" : ""}">
                    <label class="habit-info">
                        <input
                            type="checkbox"
                            data-action="toggle"
                            data-id="${habit.id}"
                            ${done ? "checked" : ""}
                        >
                        <span>${escapeHabitHTML(habit.name)}</span>
                    </label>

                    <button
                        class="habit-delete"
                        data-action="delete"
                        data-id="${habit.id}"
                        type="button"
                    >حذف</button>
                </div>
            `;
        }).join("");
    }

    function addHabit() {
        const name = habitInput.value.trim();

        if (!name) {
            alert("لطفاً نام عادت را وارد کن.");
            return;
        }

        habits.push({
            id: Date.now().toString(),
            name: name,
            completedDates: []
        });

        saveHabits();
        renderHabits();

        habitInput.value = "";
        habitInput.focus();
    }

    addHabitBtn.addEventListener("click", addHabit);

    habitInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            addHabit();
        }
    });


habitList.addEventListener("change", event => {
        if (event.target.dataset.action !== "toggle") return;

        const id = event.target.dataset.id;
        const habit = habits.find(item => item.id === id);

        if (!habit) return;

        if (!habit.completedDates) {
            habit.completedDates = [];
        }

        const date = today();

        if (event.target.checked) {
            if (!habit.completedDates.includes(date)) {
                habit.completedDates.push(date);
            }
        } else {
            habit.completedDates = habit.completedDates.filter(
                item => item !== date
            );
        }

        saveHabits();
        renderHabits();
    });

    habitList.addEventListener("click", event => {
        const button = event.target.closest('[data-action="delete"]');

        if (!button) return;

        const id = button.dataset.id;

        habits = habits.filter(item => item.id !== id);

        saveHabits();
        renderHabits();
    });

    renderHabits();

})();
(function () {
    var webApp = window.Eitaa && window.Eitaa.WebApp;

    if (!webApp) {
        console.warn("Eitaa SDK پیدا نشد");
        return;
    }

    webApp.ready();
    webApp.expand();

    console.log("Eitaa SDK آماده است!");
})();
(function () {
    var webApp = window.Eitaa && window.Eitaa.WebApp;

    if (!webApp || !webApp.BackButton) {
        console.log("BackButton در دسترس نیست");
        return;
    }

    webApp.BackButton.onClick(function () {
        console.log("دکمه بازگشت ایتا کلیک شد");

        webApp.BackButton.hide();
    });

    console.log("BackButton آماده است");
})();