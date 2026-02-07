const WEEKSINYEAR = 52;
let years = 90;
setTheme(localStorage.theme);
checkStorage();

function checkStorage() {
    let birthYear = Number(localStorage.getItem("birthYear"));
    let birthMonth = Number(localStorage.getItem("birthMonth"));
    let birthDay = Number(localStorage.getItem("birthDay"));
    if (birthYear > 0) {
        let totalWeeks = calculateTotalWeeks(birthYear,birthMonth,birthDay);
        let alignedWeeks = calculateAlignedWeeks(birthYear,birthMonth,birthDay);
        let theme = localStorage.getItem("theme");
        removeBirthdayEntry();
        generateCalendar(years,WEEKSINYEAR);
        fillCalendar(alignedWeeks, totalWeeks);
        setToggleState(theme === "true");
        setTheme(localStorage.theme);
    } else {
        let form = document.getElementById("form");
        let weekTitle = document.getElementById("weekTitle");
        let submitButton = document.getElementById('submit');
        let themeCheckbox = document.getElementById("themeCheckbox");
        form.style.opacity = "100%";
        weekTitle.style.opacity = "100%";
        weekTitle.innerHTML = "Please enter your birthday";
        if (themeCheckbox) {
            setToggleState(themeCheckbox.checked);
        }
        submitButton.addEventListener('click', function(event){
            submitBirthday();
        });
    }
}

function submitBirthday() {
    let currentDate = new Date;
    let birthdate = document.getElementById("birthdate");
    let theme = document.getElementById("themeCheckbox").checked;
    let birthYear = Number(birthdate.value.substring(0,4));
    let birthMonth = Number(birthdate.value.substring(5,7));
    let birthDay = Number(birthdate.value.substring(8,10));
    let totalWeeks = calculateTotalWeeks(birthYear,birthMonth,birthDay);
    let alignedWeeks = calculateAlignedWeeks(birthYear,birthMonth,birthDay);
    if (currentDate.getFullYear() - birthYear > 79) {
        alert("This calendar currently only supports ages under 80 :(");
        return;
    }
    removeBirthdayEntry();
    generateCalendar(years,WEEKSINYEAR);
    fillCalendar(alignedWeeks, totalWeeks);
    window.localStorage.setItem("birthYear", birthYear);
    window.localStorage.setItem("birthMonth", birthMonth);
    window.localStorage.setItem("birthDay", birthDay);
    window.localStorage.setItem("theme", theme);
    setToggleState(theme);
    setTheme(localStorage.theme);
}

document.addEventListener("change", function(event) {
    if (event.target && event.target.id === "themeCheckbox") {
        let isEnabled = event.target.checked;
        window.localStorage.setItem("theme", isEnabled);
        setToggleState(isEnabled);
        setTheme(window.localStorage.getItem("theme"));
    }
});

function startOfWeekMonday(date) {
    const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    const day = d.getUTCDay();
    const diff = (day + 6) % 7;
    d.setUTCDate(d.getUTCDate() - diff);
    return d;
}

function calculateTotalWeeks(years, months, days) {
    const now = new Date();
    const birthDate = new Date(Date.UTC(years, months - 1, days));
    const currentDate = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    const birthWeekStart = startOfWeekMonday(birthDate);
    const currentWeekStart = startOfWeekMonday(currentDate);
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    return Math.floor((currentWeekStart.getTime() - birthWeekStart.getTime()) / weekMs) + 1;
}

function calculateAlignedWeeks(years, months, days) {
    const now = new Date();
    const currentDate = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    const birthDate = new Date(Date.UTC(years, months - 1, days));
    let lastBirthdayYear = currentDate.getUTCFullYear();
    const thisYearBirthday = new Date(Date.UTC(lastBirthdayYear, months - 1, days));
    if (currentDate < thisYearBirthday) {
        lastBirthdayYear -= 1;
    }
    const lastBirthday = new Date(Date.UTC(lastBirthdayYear, months - 1, days));
    const yearsOld = lastBirthdayYear - birthDate.getUTCFullYear();
    const lastBirthdayWeekStart = startOfWeekMonday(lastBirthday);
    const currentWeekStart = startOfWeekMonday(currentDate);
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    const weeksSinceBirthday = Math.max(0, Math.floor((currentWeekStart.getTime() - lastBirthdayWeekStart.getTime()) / weekMs));
    const weekIndex = Math.min(51, weeksSinceBirthday) + 1;
    return (yearsOld * 52) + weekIndex;
}

function generateCalendar(years, weeks) {
    let decadeCount = 0;
    let weekCount = 0;
    let calanderBody = document.createElement("div");
    let layoutWrap = document.getElementById("layoutWrap");
    layoutWrap.appendChild(calanderBody);
    calanderBody.setAttribute("id","calendarBody");
    for (i = 1; i < years + 1; i++) {
        let yearRow = document.createElement("div");
        yearRow.setAttribute("class", "yearRow");
        let labelRow = document.createElement("div");
        labelRow.setAttribute("class", "yearLabel");
        if (i % 10 === 0) {
            labelRow.classList.add("yearLabelLarge");
        }
        labelRow.innerHTML = i;
        yearRow.appendChild(labelRow);
        for (j = 1; j < weeks + 1; j++) {
            if (j === 27) {
                let gap = document.createElement("div");
                gap.setAttribute("class", "weekGap");
                yearRow.appendChild(gap);
            }
            weekCount++;
            let weekBox = document.createElement("div");
            let id = `W${weekCount}`;
            weekBox.setAttribute("id",id);
            weekBox.setAttribute("class","weekBox");
            yearRow.appendChild(weekBox);
        }
        calanderBody.appendChild(yearRow);
        decadeCount++;
        if (decadeCount >= 10 && i !== years) {
            let spacerRow = document.createElement("div");
            spacerRow.setAttribute("class", "yearRow");
            let spacerLabel = document.createElement("div");
            spacerLabel.setAttribute("class", "weekBoxSpacer");
            spacerRow.appendChild(spacerLabel);
            for (j = 1; j < weeks + 1; j++) {
                if (j === 27) {
                    let gap = document.createElement("div");
                    gap.setAttribute("class", "weekGap");
                    spacerRow.appendChild(gap);
                }
                let weekBox = document.createElement("div");
                weekBox.setAttribute("class","weekBoxSpacer");
                spacerRow.appendChild(weekBox);
            }
            calanderBody.appendChild(spacerRow);
            decadeCount = 0;
        }
    }
}

function removeBirthdayEntry() {
    let birthdayDiv = document.getElementById("form");
    birthdayDiv.remove();
}

function fillCalendar(alignedWeeks, totalWeeks) {
    for (i = 1; i <= alignedWeeks; i++) {
        let box = document.getElementById(`W${i}`);
        if (box) {
            box.setAttribute("class","weekBoxFilled");
        }
    }
    if (alignedWeeks > 0) {
        let currentBox = document.getElementById(`W${alignedWeeks}`);
        if (currentBox) {
            currentBox.setAttribute("class","weekBoxCurrent");
        }
        let weekTitle = document.getElementById("weekTitle");
        if (weekTitle) {
            weekTitle.innerHTML = `Week ${totalWeeks}`;
            weekTitle.style.opacity = "100%";
        }
    }
}

function setTheme(theme) {
    let root = document.documentElement;
    if (theme === "true") {
        root.style.setProperty("--backgroundColor", "oklch(0.98 0.01 255)");
        root.style.setProperty("--textColor", "oklch(0.40 0.04 255)");
        root.style.setProperty("--clockColor", "oklch(0.92 0.01 255)");
        root.style.setProperty("--birthdayInputColor", "oklch(0.87 0.01 255)");
        root.style.setProperty("--weekBoxColor", "oklch(0.92 0.01 255)");
        root.style.setProperty("--weekBoxFilled", "oklch(0.40 0.04 255)");
        root.style.setProperty("--weekBoxCurrent", "oklch(0.62 0.18 255)");
        root.style.setProperty("--opacity", "100%");
    } else {
        root.style.setProperty("--backgroundColor", "oklch(0.16 0.02 265)");
        root.style.setProperty("--textColor", "oklch(0.83 0.03 255)");
        root.style.setProperty("--clockColor", "oklch(0.21 0.02 265)");
        root.style.setProperty("--birthdayInputColor", "oklch(0.87 0.01 255)");
        root.style.setProperty("--weekBoxColor", "oklch(0.38 0.03 255)");
        root.style.setProperty("--weekBoxFilled", "oklch(0.86 0.03 255)");
        root.style.setProperty("--weekBoxCurrent", "oklch(0.62 0.18 255)");
        root.style.setProperty("--opacity", "60%");
    }
}

function setToggleState(isEnabled) {
    let toggle = document.getElementById("themeToggle");
    let checkbox = document.getElementById("themeCheckbox");
    if (toggle) {
        toggle.classList.toggle("enabled", isEnabled);
        toggle.classList.toggle("disabled", !isEnabled);
    }
    if (checkbox) {
        checkbox.checked = isEnabled;
    }
}
