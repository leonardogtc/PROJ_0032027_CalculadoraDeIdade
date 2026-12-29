const WEEKDAYS_PT = [
    "domingo",
    "segunda-feira",
    "terça-feira",
    "quarta-feira",
    "quinta-feira",
    "sexta-feira",
    "sábado",
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function formatLocalDateInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function parseDateInput(value) {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null;
    }

    const [year, month, day] = value.split("-").map(Number);
    const parsed = new Date(year, month - 1, day);

    if (
        parsed.getFullYear() !== year ||
        parsed.getMonth() !== month - 1 ||
        parsed.getDate() !== day
    ) {
        return null;
    }

    return parsed;
}

function daysInMonth(year, monthIndex) {
    return new Date(year, monthIndex + 1, 0).getDate();
}

function diffCalendarDays(startDate, endDate) {
    const startUtc = Date.UTC(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate()
    );
    const endUtc = Date.UTC(
        endDate.getFullYear(),
        endDate.getMonth(),
        endDate.getDate()
    );
    return Math.round((endUtc - startUtc) / MS_PER_DAY);
}

function addMonths(date, monthsToAdd) {
    const totalMonthIndex = date.getFullYear() * 12 + date.getMonth() + monthsToAdd;
    const targetYear = Math.floor(totalMonthIndex / 12);
    const targetMonth = totalMonthIndex % 12;
    const targetDay = Math.min(date.getDate(), daysInMonth(targetYear, targetMonth));
    return new Date(targetYear, targetMonth, targetDay);
}

function getBirthdayInYear(dob, year) {
    const month = dob.getMonth();
    const maxDay = daysInMonth(year, month);
    const day = Math.min(dob.getDate(), maxDay);
    return new Date(year, month, day);
}

function pluralize(value, singular, plural) {
    return value === 1 ? singular : plural;
}

function calculateAgeDetails(dob, refDate) {
    let totalMonths =
        (refDate.getFullYear() - dob.getFullYear()) * 12 +
        (refDate.getMonth() - dob.getMonth());

    let anchorDate = addMonths(dob, totalMonths);
    if (diffCalendarDays(anchorDate, refDate) < 0) {
        totalMonths -= 1;
        anchorDate = addMonths(dob, totalMonths);
    }

    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const days = diffCalendarDays(anchorDate, refDate);

    const totalDays = diffCalendarDays(dob, refDate);
    const totalWeeks = Math.floor(totalDays / 7);

    const birthdayThisYear = getBirthdayInYear(dob, refDate.getFullYear());
    const daysToThisYearBirthday = diffCalendarDays(refDate, birthdayThisYear);

    const isBirthdayToday = daysToThisYearBirthday === 0;
    let daysUntilNextBirthday = daysToThisYearBirthday;
    let nextBirthdayDate = birthdayThisYear;

    if (daysUntilNextBirthday < 0) {
        nextBirthdayDate = getBirthdayInYear(dob, refDate.getFullYear() + 1);
        daysUntilNextBirthday = diffCalendarDays(refDate, nextBirthdayDate);
    }

    return {
        years,
        months,
        days,
        totalDays,
        totalWeeks,
        totalMonths,
        birthWeekday: WEEKDAYS_PT[dob.getDay()],
        isBirthdayToday,
        daysUntilNextBirthday,
        nextBirthdayWeekday: WEEKDAYS_PT[nextBirthdayDate.getDay()],
    };
}

function initApp() {
    const form = document.getElementById("ageForm");
    const dobInput = document.getElementById("inputDob");
    const currentDateInput = document.getElementById("cdate");
    const todayBtn = document.getElementById("todayBtn");
    const resetBtn = document.getElementById("resetBtn");
    const errorEl = document.getElementById("errorMessage");
    const resultEl = document.getElementById("currentAge");
    const birthdayBannerEl = document.getElementById("birthdayBanner");

    const yearsValueEl = document.getElementById("yearsValue");
    const yearsLabelEl = document.getElementById("yearsLabel");
    const monthsValueEl = document.getElementById("monthsValue");
    const monthsLabelEl = document.getElementById("monthsLabel");
    const daysValueEl = document.getElementById("daysValue");
    const daysLabelEl = document.getElementById("daysLabel");

    const birthWeekdayEl = document.getElementById("birthWeekday");
    const totalLivedEl = document.getElementById("totalLived");
    const nextBirthdayEl = document.getElementById("nextBirthday");

    if (!form || !dobInput || !currentDateInput) {
        return;
    }

    const numberFormatter = new Intl.NumberFormat("pt-BR");

    function setTodayAsReference() {
        currentDateInput.value = formatLocalDateInput(new Date());
    }

    function showError(message) {
        errorEl.textContent = message;
        errorEl.hidden = false;
        resultEl.hidden = true;
    }

    function clearError() {
        errorEl.textContent = "";
        errorEl.hidden = true;
    }

    function capitalize(text) {
        return text.charAt(0).toUpperCase() + text.slice(1);
    }

    function renderResult(details) {
        clearError();

        yearsValueEl.textContent = details.years;
        yearsLabelEl.textContent = pluralize(details.years, "ano", "anos");

        monthsValueEl.textContent = details.months;
        monthsLabelEl.textContent = pluralize(details.months, "mês", "meses");

        daysValueEl.textContent = details.days;
        daysLabelEl.textContent = pluralize(details.days, "dia", "dias");

        birthWeekdayEl.textContent = capitalize(details.birthWeekday);

        const formattedDays = numberFormatter.format(details.totalDays);
        const formattedWeeks = numberFormatter.format(details.totalWeeks);
        totalLivedEl.textContent = `${formattedDays} ${pluralize(details.totalDays, "dia", "dias")} (${formattedWeeks} ${pluralize(details.totalWeeks, "semana", "semanas")})`;

        if (details.isBirthdayToday) {
            birthdayBannerEl.textContent =
                details.years === 0
                    ? "Dia do nascimento!"
                    : `Feliz aniversário! Hoje completa ${details.years} ${pluralize(details.years, "ano", "anos")}!`;
            birthdayBannerEl.hidden = false;
            nextBirthdayEl.textContent = "Hoje!";
        } else {
            birthdayBannerEl.hidden = true;
            const daysText = `${details.daysUntilNextBirthday} ${pluralize(details.daysUntilNextBirthday, "dia", "dias")}`;
            nextBirthdayEl.textContent = `Em ${daysText} (${details.nextBirthdayWeekday})`;
        }

        resultEl.hidden = false;
    }

    function getDOB() {
        const dob = parseDateInput(dobInput.value);
        const refDate = parseDateInput(currentDateInput.value);

        if (!dob) {
            showError("Informe uma data de nascimento válida.");
            dobInput.focus();
            return;
        }

        if (!refDate) {
            showError("Informe uma data de referência válida.");
            currentDateInput.focus();
            return;
        }

        if (diffCalendarDays(dob, refDate) < 0) {
            showError("A data de nascimento não pode ser posterior à data de referência.");
            dobInput.focus();
            return;
        }

        const details = calculateAgeDetails(dob, refDate);
        renderResult(details);
    }

    setTodayAsReference();

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        getDOB();
    });

    todayBtn.addEventListener("click", () => {
        setTodayAsReference();
        if (dobInput.value) {
            getDOB();
        }
    });

    resetBtn.addEventListener("click", () => {
        dobInput.value = "";
        setTodayAsReference();
        clearError();
        resultEl.hidden = true;
        dobInput.focus();
    });
}

if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", initApp);
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        formatLocalDateInput,
        parseDateInput,
        calculateAgeDetails,
        diffCalendarDays,
    };
}
