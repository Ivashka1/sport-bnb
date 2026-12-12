const venueTimeZone = "Europe/Bratislava";
const openingHour = 9;
const closingHour = 20;
const venueTime = new Intl.DateTimeFormat("en-GB", {
    timeZone: venueTimeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
});
const monthLabel = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC", month: "long", year: "numeric"
});
const dayLabel = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric"
});

const previousMonth = document.querySelector("#previous-month");
const monthHeading = document.querySelector("#calendar-month");
const days = document.querySelector("#calendar-days");
const selectedDateLabel = document.querySelector("#selected-date");
const start = document.querySelector("#starts-at");
const end = document.querySelector("#ends-at");
const form = document.querySelector("#booking-form");
const previewButton = form.querySelector("button");
const preview = document.querySelector("#booking-preview");

function localNow() {
    const parts = Object.fromEntries(venueTime.formatToParts(new Date()).map(({ type, value }) => [type, value]));
    return { day: parts.year + "-" + parts.month + "-" + parts.day, hour: Number(parts.hour) };
}

const today = localNow().day;
let month = new Date(today.slice(0, 7) + "-01");
let selectedDay = today;
let availableHours = [];

function hourLabel(hour) {
    return String(hour).padStart(2, "0") + ":00";
}

function setTimeOptions(select, placeholder, hours) {
    select.replaceChildren(new Option(placeholder, ""));
    for (const hour of hours) {
        select.add(new Option(hourLabel(hour), hour));
    }
    select.disabled = hours.length === 0;
}

function refreshTimes() {
    const now = localNow();
    availableHours = [];
    for (let hour = openingHour; hour < closingHour; hour++) {
        if (selectedDay > now.day || (selectedDay === now.day && hour > now.hour)) {
            availableHours.push(hour);
        }
    }

    const date = dayLabel.format(new Date(selectedDay));
    selectedDateLabel.textContent = availableHours.length
        ? date
        : date + " · No times left. Choose another date.";
    setTimeOptions(start, "Select a start", availableHours);
    setTimeOptions(end, "Select an end", []);
    previewButton.disabled = true;
    preview.textContent = "";
}

function chooseDay(button) {
    selectedDay = button.dataset.date;
    days.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
    refreshTimes();
}

function renderCalendar() {
    monthHeading.textContent = monthLabel.format(month);
    previousMonth.disabled = month.toISOString().slice(0, 7) <= today.slice(0, 7);
    days.replaceChildren();
    const year = month.getUTCFullYear();
    const monthIndex = month.getUTCMonth();
    const firstColumn = (month.getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    let row;

    for (let cell = 0; cell < Math.ceil((firstColumn + daysInMonth) / 7) * 7; cell++) {
        if (cell % 7 === 0) row = days.insertRow();
        const slot = row.insertCell();
        const day = cell - firstColumn + 1;
        if (day < 1 || day > daysInMonth) continue;

        const date = new Date(Date.UTC(year, monthIndex, day));
        const isoDay = date.toISOString().slice(0, 10);
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = day;
        button.dataset.date = isoDay;
        button.disabled = isoDay < today;
        button.setAttribute("aria-label", dayLabel.format(date));
        button.setAttribute("aria-pressed", String(isoDay === selectedDay));
        if (isoDay === today) button.setAttribute("aria-current", "date");
        button.addEventListener("click", () => chooseDay(button));
        slot.append(button);
    }
}

function moveMonth(offset) {
    month = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + offset, 1));
    renderCalendar();
}

previousMonth.addEventListener("click", () => moveMonth(-1));
document.querySelector("#next-month").addEventListener("click", () => moveMonth(1));

start.addEventListener("change", () => {
    const ends = [];
    if (start.value) {
        for (let hour = Number(start.value); availableHours.includes(hour); hour++) {
            ends.push(hour + 1);
        }
    }
    setTimeOptions(end, "Select an end", ends);
    previewButton.disabled = true;
    preview.textContent = "";
});

end.addEventListener("change", () => {
    previewButton.disabled = !end.value;
    preview.textContent = "";
});

form.addEventListener("submit", event => {
    event.preventDefault();
    if (!start.value || !end.value) return;

    const now = localNow();
    if (selectedDay < now.day || (selectedDay === now.day && Number(start.value) <= now.hour)) {
        refreshTimes();
        preview.textContent = "That start time has passed. Choose a new time.";
        return;
    }
    const venue = document.querySelector("#venue h1").textContent;
    preview.textContent = venue + " · " + dayLabel.format(new Date(selectedDay)) + " · "
        + hourLabel(start.value) + "–" + hourLabel(end.value) + ". Booking preview only.";
});

document.querySelector("#venue-hours").textContent = hourLabel(openingHour) + "–" + hourLabel(closingHour);
renderCalendar();
refreshTimes();
