// --- DOM Elements ---
const habitInput = document.getElementById('habitInput');
const btnAddHabit = document.getElementById('btnAddHabit');
const habitsList = document.getElementById('habitsList');
const streakDisplay = document.getElementById('streakDisplay');
const maxStreakDisplay = document.getElementById('maxStreakDisplay');
const trackerTitle = document.getElementById('trackerTitle');
const btnSaveTemplate = document.getElementById('btnSaveTemplate');
const btnClearTemplate = document.getElementById('btnClearTemplate');

const monthYearDisplay = document.getElementById('monthYearDisplay');
const calendarGrid = document.getElementById('calendarGrid');
const btnPrevMonth = document.getElementById('btnPrevMonth');
const btnNextMonth = document.getElementById('btnNextMonth');

// --- State Management ---
let habitsData = JSON.parse(localStorage.getItem('myHabitsByDate')) || {};
let dailyTemplate = JSON.parse(localStorage.getItem('myHabitTemplate')) || [];

const todayObj = new Date();
const todayStr = formatDateString(todayObj.getFullYear(), todayObj.getMonth(), todayObj.getDate());
let selectedDateStr = todayStr;

let displayedMonth = todayObj.getMonth();
let displayedYear = todayObj.getFullYear();

// --- Helper Functions ---
function formatDateString(year, month, day) {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
}

function saveToLocalStorage() {
    localStorage.setItem('myHabitsByDate', JSON.stringify(habitsData));
    calculateAndDisplayStreak();
}

function updateTrackerHeaderTitle() {
    const [year, month, day] = selectedDateStr.split('-');
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    trackerTitle.textContent = `Habits: ${parseInt(day)} ${monthNames[parseInt(month) - 1]}`;
}

// --- Logica de Streak (Bazată doar pe zile VERZI) ---
function calculateAndDisplayStreak() {
    let currentStreak = 0;
    let maxStreak = parseInt(localStorage.getItem('myMaxStreak')) || 0;
    
    const realToday = new Date(); 
    const rTodayStr = formatDateString(realToday.getFullYear(), realToday.getMonth(), realToday.getDate());

    // 1. Mergem înapoi din zi în zi, începând de IERI, căutând ZILE VERZI
    let checkDate = new Date(realToday);
    checkDate.setDate(checkDate.getDate() - 1);

    while (true) {
        let dStr = formatDateString(checkDate.getFullYear(), checkDate.getMonth(), checkDate.getDate());
        let dayHabits = habitsData[dStr];
        
        let isGreen = dayHabits && dayHabits.length > 0 && dayHabits.every(h => h.completed);

        if (isGreen) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1); 
        } else {
            break; 
        }
    }

    // 2. Verificăm și AZI. Dacă azi e verde, se adaugă la streak-ul adus de ieri.
    const todayHabits = habitsData[rTodayStr];
    const isTodayGreen = todayHabits && todayHabits.length > 0 && todayHabits.every(h => h.completed);

    if (isTodayGreen) {
        currentStreak++;
    }

    // 3. Update Max Streak
    if (currentStreak > maxStreak) {
        maxStreak = currentStreak;
        localStorage.setItem('myMaxStreak', maxStreak);
    }

    streakDisplay.textContent = `🔥 ${currentStreak}`;
    if (maxStreakDisplay) maxStreakDisplay.textContent = `Max: ${maxStreak}`;
}

// --- Rutina zilnică (Template) ---
btnSaveTemplate.addEventListener('click', () => {
    const currentHabits = habitsData[selectedDateStr];
    if (currentHabits && currentHabits.length > 0) {
        dailyTemplate = currentHabits.map(h => h.name);
        localStorage.setItem('myHabitTemplate', JSON.stringify(dailyTemplate));
        alert("Habits saved as daily template!");
    } else {
        alert("Add some habits first before saving as template!");
    }
});

btnClearTemplate.addEventListener('click', () => {
    dailyTemplate = [];
    localStorage.removeItem('myHabitTemplate');
    alert("Daily template cleared!");
});

function loadTemplateForDate(dateStr) {
    if (!habitsData[dateStr] && dailyTemplate.length > 0) {
        habitsData[dateStr] = dailyTemplate.map(name => ({ name, completed: false }));
        saveToLocalStorage();
    }
}

// --- Habit Tracker Business Logic ---
function renderHabits() {
    habitsList.innerHTML = '';
    const currentHabits = habitsData[selectedDateStr] || [];

    currentHabits.forEach((habit, index) => {
        const li = document.createElement('li');
        if (habit.completed) {
            li.classList.add('completed');
        }

        const spanText = document.createElement('span');
        spanText.textContent = habit.name;

        const actionsDiv = document.createElement('div');
        actionsDiv.classList.add('habit-actions');

        const btnCheck = document.createElement('button');
        btnCheck.classList.add('btnCheck');
        btnCheck.innerHTML = habit.completed ? '↺' : '✔'; 
        btnCheck.addEventListener('click', () => toggleHabitStatus(index));

        const btnDelete = document.createElement('button');
        btnDelete.classList.add('btnDelete');
        btnDelete.innerHTML = '✖';
        btnDelete.addEventListener('click', () => deleteHabit(index));

        actionsDiv.appendChild(btnCheck);
        actionsDiv.appendChild(btnDelete);
        li.appendChild(spanText);
        li.appendChild(actionsDiv);
        habitsList.appendChild(li);
    });
}

function addHabit() {
    const text = habitInput.value.trim();
    if (text === '') return;

    if (!habitsData[selectedDateStr]) {
        habitsData[selectedDateStr] = [];
    }

    habitsData[selectedDateStr].push({ name: text, completed: false });
    habitInput.value = '';
    
    saveToLocalStorage();
    renderHabits();
    renderCalendar();
}

function toggleHabitStatus(index) {
    const currentHabits = habitsData[selectedDateStr];
    currentHabits[index].completed = !currentHabits[index].completed;

    saveToLocalStorage();
    renderHabits();
    renderCalendar();
}

function deleteHabit(index) {
    const currentHabits = habitsData[selectedDateStr];
    currentHabits.splice(index, 1);
    
    if (currentHabits.length === 0) {
        delete habitsData[selectedDateStr];
    }
    
    saveToLocalStorage();
    renderHabits();
    renderCalendar();
}

btnAddHabit.addEventListener('click', addHabit);
habitInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addHabit();
});


// --- Calendar Generator Logic ---
function renderCalendar() {
    const monthNames = ["January", "February", "March", "April", "May", "June", 
                        "July", "August", "September", "October", "November", "December"];
    
    monthYearDisplay.textContent = `${monthNames[displayedMonth]} ${displayedYear}`;

    const firstDayIndex = new Date(displayedYear, displayedMonth, 1).getDay();
    const startDay = firstDayIndex === 0 ? 6 : firstDayIndex - 1; 
    const daysInMonth = new Date(displayedYear, displayedMonth + 1, 0).getDate();

    calendarGrid.innerHTML = '';

    for (let i = 0; i < startDay; i++) {
        const emptyDiv = document.createElement('div');
        emptyDiv.classList.add('calendarDay', 'empty');
        calendarGrid.appendChild(emptyDiv);
    }

    for (let i = 1; i <= daysInMonth; i++) {
        const dayDiv = document.createElement('div');
        dayDiv.classList.add('calendarDay');
        dayDiv.textContent = i;

        const thisLoopDateStr = formatDateString(displayedYear, displayedMonth, i);

        if (thisLoopDateStr === selectedDateStr) {
            dayDiv.classList.add('selected');
        }
        if (thisLoopDateStr === todayStr) {
            dayDiv.classList.add('today-marker');
        }

        const dayHabits = habitsData[thisLoopDateStr] || [];
        
        if (dayHabits.length > 0) {
            const completedCount = dayHabits.filter(h => h.completed).length;
            
            if (completedCount === dayHabits.length) {
                dayDiv.classList.add('day-perfect'); 
            } else if (completedCount > 0) {
                dayDiv.classList.add('day-partial'); 
            } else {
                if (thisLoopDateStr <= todayStr) {
                    dayDiv.classList.add('day-none');    
                } else {
                    dayDiv.classList.add('day-future');
                }
            }
        }

        dayDiv.addEventListener('click', () => {
            selectedDateStr = thisLoopDateStr;
            loadTemplateForDate(selectedDateStr); 
            updateTrackerHeaderTitle();
            renderCalendar();
            renderHabits();
        });

        calendarGrid.appendChild(dayDiv);
    }
}

btnPrevMonth.addEventListener('click', () => {
    displayedMonth--;
    if (displayedMonth < 0) {
        displayedMonth = 11;
        displayedYear--;
    }
    renderCalendar();
});

btnNextMonth.addEventListener('click', () => {
    displayedMonth++;
    if (displayedMonth > 11) {
        displayedMonth = 0;
        displayedYear++;
    }
    renderCalendar();
});

// --- Inițializare Interfață ---
loadTemplateForDate(todayStr); 
updateTrackerHeaderTitle();
calculateAndDisplayStreak(); 
renderHabits();
renderCalendar();