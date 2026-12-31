(() => {
    // Removing data-vacation from the body restores the normal schedule.
    if (document.body.hasAttribute("data-vacation")) return;

    const status = document.getElementById("availabilityStatus");
    const phrase = document.getElementById("availabilityState");
    const timing = document.getElementById("availabilityTiming");
    const timezoneNote = document.getElementById("availabilityTimezone");
    if (!status || !phrase || !timing || !timezoneNote) return;

    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const timeFormatter = new Intl.DateTimeFormat("en-US", {
        timeZone,
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });
    const dateFormatter = new Intl.DateTimeFormat("en-US", {
        timeZone,
        year: "numeric",
        month: "numeric",
        day: "numeric"
    });
    const weekdayFormatter = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "long" });
    const formatTime = (date) => timeFormatter.format(date).replace(/\s+(?=AM|PM)/, "\u00a0");
    const hour = 60 * 60 * 1000;
    const day = 24 * hour;

    const localCalendarDay = (date) => {
        const parts = dateFormatter.formatToParts(date);
        const value = (type) => Number(parts.find((part) => part.type === type).value);
        return Date.UTC(value("year"), value("month") - 1, value("day"));
    };

    const shiftStartingOn = (utcDay) => {
        const weekday = new Date(utcDay).getUTCDay();
        if (weekday === 0 || weekday === 6) return null;

        // 8 PM Philippine time is noon UTC throughout the year.
        const start = utcDay + 12 * hour;
        return { start, end: start + 9 * hour };
    };

    const updateAvailability = () => {
        const now = Date.now();
        const utcDay = Math.floor(now / day) * day;
        const activeShift = [-1, 0, 1]
            .map((offset) => shiftStartingOn(utcDay + offset * day))
            .find((shift) => shift && shift.start <= now && now < shift.end);

        let state = "active";
        let label = "Available now";
        let suffix;
        if (activeShift) {
            suffix = `until ${formatTime(activeShift.end)} your time`;
        } else {
            let nextShift;
            for (let offset = 0; offset <= 8; offset += 1) {
                const shift = shiftStartingOn(utcDay + offset * day);
                if (shift && shift.start > now) {
                    nextShift = shift;
                    break;
                }
            }
            if (!nextShift) return;

            const daysUntil = (localCalendarDay(nextShift.start) - localCalendarDay(now)) / day;
            const when = daysUntil === 0 ? "today"
                : daysUntil === 1 ? "tomorrow"
                : weekdayFormatter.format(nextShift.start);
            state = "away";
            label = "Next available";
            suffix = `${when} at ${formatTime(nextShift.start)} your time`;
        }

        if (status.dataset.state !== state) {
            status.dataset.state = state;
            phrase.textContent = label;
        }
        if (timing.textContent !== suffix) timing.textContent = suffix;
    };

    timezoneNote.textContent = `Times shown in ${timeZone.replaceAll("_", " ")}.`;
    status.title = timezoneNote.textContent;
    updateAvailability();
    window.setInterval(updateAvailability, 30000);
    window.addEventListener("pageshow", updateAvailability);
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) updateAvailability();
    });
})();
