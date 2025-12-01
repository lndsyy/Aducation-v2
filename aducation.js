// Data
let tasks = JSON.parse(localStorage.getItem('tasks') || '{}');
let studyHours = parseFloat(localStorage.getItem('studyHours') || '0');
let pomodoroCount = parseInt(localStorage.getItem('pomodoroCount') || '0');
let currentDate = new Date();
let timerDuration = 25 * 60, timer = timerDuration, timerInterval = null;

// Elements
const dashboardSection = document.getElementById('dashboardSection');
const timerSection = document.getElementById('timerSection');
const tasksSection = document.getElementById('tasksSection');
const playlistSection = document.getElementById('playlistSection');
const todayTasksUl = document.getElementById('todayTasks');
const allTasksDiv = document.getElementById('allTasksList');
const monthYear = document.getElementById('monthYear');
const calendarDays = document.getElementById('calendarDays');
const timerDisplay = document.getElementById('timerDisplay');

// Helpers
function pad(n) { return n < 10 ? '0' + n : n; }
function formatStudyTime(hoursFloat) {
    let hours = Math.floor(hoursFloat);
    let minutes = Math.round((hoursFloat - hours) * 60);
    if (minutes === 60) { hours++; minutes = 0; }
    return `${hours} hr${hours !== 1 ? 's' : ''} ${minutes} min${minutes !== 1 ? 's' : ''}`;
}

// Navigation
document.getElementById('btnDashboard').onclick = () => {
    dashboardSection.classList.remove('hidden');
    timerSection.classList.add('hidden');
    tasksSection.classList.add('hidden');
    playlistSection.classList.add('hidden');
};
document.getElementById('btnTimer').onclick = () => {
    dashboardSection.classList.add('hidden');
    timerSection.classList.remove('hidden');
    tasksSection.classList.add('hidden');
    playlistSection.classList.add('hidden');
};
document.getElementById('btnTasks').onclick = () => {
    dashboardSection.classList.add('hidden');
    timerSection.classList.add('hidden');
    tasksSection.classList.remove('hidden');
    playlistSection.classList.add('hidden');
};
document.getElementById('btnPlaylist').onclick = () => {
    dashboardSection.classList.add('hidden');
    timerSection.classList.add('hidden');
    tasksSection.classList.add('hidden');
    playlistSection.classList.remove('hidden');
};

// Audio Player
function playSong(src) {
    const audioPlayer = document.getElementById('audioPlayer');
    audioPlayer.src = src;
    audioPlayer.play();

    const items = document.querySelectorAll('#playlistSongs li');
    items.forEach(li => li.classList.remove('font-bold', 'text-green-400'));

    const current = Array.from(items).find(li => li.getAttribute('onclick').includes(src));
    if (current) current.classList.add('font-bold', 'text-green-400');
}

// Stats
function updateStats() {
    document.getElementById('studyHours').textContent = formatStudyTime(studyHours);
    document.getElementById('pomodoroSessions').textContent = pomodoroCount;

    let total = 0;
    Object.values(tasks).forEach(arr => total += arr.length);
    document.getElementById('totalTasks').textContent = total;

    todayTasksUl.innerHTML = '';
    const todayStr = new Date().toISOString().split('T')[0];

    if (tasks[todayStr]) {
        tasks[todayStr].forEach(t => {
            let li = document.createElement('li');
            li.textContent = t.text;
            li.className =
                t.priority === 'High' ? 'text-red-400' :
                t.priority === 'Medium' ? 'text-orange-400' :
                'text-yellow-400';

            todayTasksUl.appendChild(li);
        });
    }
}

// Add Task
document.getElementById('taskForm').onsubmit = function (e) {
    e.preventDefault();
    const name = document.getElementById('taskName').value.trim();
    const date = document.getElementById('taskDate').value;
    const priority = document.getElementById('taskPriority').value;

    if (!tasks[date]) tasks[date] = [];
    tasks[date].push({ text: name, priority });

    localStorage.setItem('tasks', JSON.stringify(tasks));
    document.getElementById('taskName').value = '';

    renderAllTasks();
    updateStats();
    renderCalendar();
};

// Render Tasks
function renderAllTasks() {
    allTasksDiv.innerHTML = '';
    const dates = Object.keys(tasks).sort();
    if (dates.length === 0) {
        allTasksDiv.innerHTML = '<p>No tasks yet.</p>';
        return;
    }

    for (let date of dates) {
        let div = document.createElement('div');
        div.className = 'mb-3 p-2 bg-[#777777] rounded';

        let h4 = document.createElement('h4');
        h4.className = 'font-semibold mb-1';
        h4.textContent = new Date(date).toLocaleDateString();
        div.appendChild(h4);

        for (let i = 0; i < tasks[date].length; i++) {
            let t = tasks[date][i];

            let p = document.createElement('div');
            p.className =
                'ml-2 ' +
                (t.priority === 'High' ? 'text-red-400' :
                 t.priority === 'Medium' ? 'text-orange-400' :
                 'text-yellow-400');

            p.textContent = '• ' + t.text;

            let delBtn = document.createElement('button');
            delBtn.textContent = '✕';
            delBtn.className = 'ml-2 text-xs text-gray-200 hover:text-red-400';
            delBtn.onclick = () => {
                tasks[date].splice(i, 1);
                if (tasks[date].length === 0) delete tasks[date];
                localStorage.setItem('tasks', JSON.stringify(tasks));
                renderAllTasks();
                updateStats();
                renderCalendar();
            };

            p.appendChild(delBtn);
            div.appendChild(p);
        }
        allTasksDiv.appendChild(div);
    }
}

// Calendar
function renderCalendar() {
    calendarDays.innerHTML = '';

    const year = currentDate.getFullYear(),
          month = currentDate.getMonth();

    monthYear.textContent = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) calendarDays.innerHTML += '<div></div>';

    for (let d = 1; d <= lastDate; d++) {
        let div = document.createElement('div');
        div.className = 'calendar-day';

        let dateStr = `${year}-${pad(month + 1)}-${pad(d)}`;
        div.textContent = d;
        div.dataset.date = dateStr;

        if (new Date().toISOString().split('T')[0] === dateStr)
            div.classList.add('today');

        if (tasks[dateStr]) {
            let dotsDiv = document.createElement('div');
            dotsDiv.style.marginTop = '4px';

            tasks[dateStr].forEach(t => {
                let dot = document.createElement('span');
                dot.className = 'task-dot';
                dot.style.backgroundColor =
                    t.priority === 'High' ? 'red' :
                    t.priority === 'Medium' ? 'orange' :
                    'yellow';
                dotsDiv.appendChild(dot);
            });

            div.appendChild(dotsDiv);

            let tooltip = document.createElement('div');
            tooltip.className = 'task-tooltip';

            tasks[dateStr].forEach(t => {
                let p = document.createElement('div');
                p.textContent = t.text;
                tooltip.appendChild(p);
            });

            div.appendChild(tooltip);
        }
        calendarDays.appendChild(div);
    }
}

document.getElementById('prevMonth').onclick = () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
};
document.getElementById('nextMonth').onclick = () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
};

// Pomodoro
let sessionActive = false, lastTickTime = null;

function updateTimerDisplay() {
    timerDisplay.textContent = `${pad(Math.floor(timer / 60))}:${pad(timer % 60)}`;
}

function updateStudyHoursLive() {
    if (!sessionActive || !lastTickTime) return;

    const now = Date.now();
    const elapsed = (now - lastTickTime) / 1000;

    studyHours += elapsed / 3600;
    localStorage.setItem('studyHours', studyHours.toFixed(3));

    lastTickTime = now;
    updateStats();
}

document.getElementById('startTimer').onclick = function () {
    if (sessionActive) return;

    sessionActive = true;
    lastTickTime = Date.now();

    timerInterval = setInterval(() => {
        updateStudyHoursLive();

        if (timer > 0) {
            timer--;
            updateTimerDisplay();
        } else {
            clearInterval(timerInterval);
            timerInterval = null;
            sessionActive = false;

            pomodoroCount++;
            localStorage.setItem('pomodoroCount', pomodoroCount);

            studyHours += 25 / 60;
            localStorage.setItem('studyHours', studyHours.toFixed(3));

            updateStats();
            timer = timerDuration;
            updateTimerDisplay();
        }
    }, 1000);
};

document.getElementById('pauseTimer').onclick = () => {
    if (!sessionActive) return;
    updateStudyHoursLive();
    clearInterval(timerInterval);
    timerInterval = null;
    sessionActive = false;
};

document.getElementById('resetTimer').onclick = () => {
    updateStudyHoursLive();
    clearInterval(timerInterval);
    timerInterval = null;
    sessionActive = false;
    timer = timerDuration;
    updateTimerDisplay();
};

updateStats();
renderAllTasks();
renderCalendar();
updateTimerDisplay();

// Service Worker
if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
        navigator.serviceWorker.register("service-worker.js")
            .then(reg => console.log("SW registered:", reg.scope))
            .catch(err => console.log("SW registration failed:", err));
    });
}
