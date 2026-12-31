/**
 * Formats any date input (ISO string, Date object, YYYY-MM-DD, M/D/YY, timestamp, etc.)
 * into strict DD/MM/YYYY format across the entire portal.
 */
export function formatDate(input: string | Date | number | null | undefined): string {
    if (input === null || input === undefined) {
        return "-";
    }

    if (input instanceof Date) {
        if (isNaN(input.getTime())) return "-";
        const day = String(input.getDate()).padStart(2, "0");
        const month = String(input.getMonth() + 1).padStart(2, "0");
        const year = input.getFullYear();
        return `${day}/${month}/${year}`;
    }

    if (typeof input === "number") {
        const d = new Date(input);
        if (isNaN(d.getTime())) return "-";
        const day = String(d.getDate()).padStart(2, "0");
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
    }

    const str = String(input).trim();
    if (!str) return "-";

    // Check if string is a numeric Excel serial number (e.g. "39301" or "36982")
    if (/^\d{4,5}(\.\d+)?$/.test(str)) {
        const serial = Number(str);
        if (serial > 1000 && serial < 100000) {
            const utcDays = Math.floor(serial - 25569);
            const utcValue = utcDays * 86400;
            const dateInfo = new Date(utcValue * 1000);
            if (!isNaN(dateInfo.getTime())) {
                const day = String(dateInfo.getUTCDate()).padStart(2, "0");
                const month = String(dateInfo.getUTCMonth() + 1).padStart(2, "0");
                const year = dateInfo.getUTCFullYear();
                return `${day}/${month}/${year}`;
            }
        }
    }

    // Match YYYY-MM-DD or YYYY/MM/DD or YYYY-MM-DDTHH:mm:ss
    const isoMatch = str.match(/^(\d{4})[^0-9](\d{1,2})[^0-9](\d{1,2})/);
    if (isoMatch) {
        const [, y, m, d] = isoMatch;
        return `${d.padStart(2, "0")}/${m.padStart(2, "0")}/${y}`;
    }

    // Match DD<diff>MM<diff>YYYY or D<diff>M<diff>YY or any delimiter (. / - space etc)
    const parts = str.split(/[^0-9]+/);
    if (parts.length === 3) {
        const [p1, p2, p3] = parts;
        if (p1.length === 4) {
            return `${p3.padStart(2, "0")}/${p2.padStart(2, "0")}/${p1}`;
        }
        if (p3.length === 4 || p3.length === 2) {
            const year = p3.length === 2 ? (Number(p3) > 50 ? `19${p3}` : `20${p3}`) : p3;
            let day = p1;
            let month = p2;
            if (Number(p2) > 12) {
                day = p2;
                month = p1;
            }
            return `${day.padStart(2, "0")}/${month.padStart(2, "0")}/${year}`;
        }
    }

    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) {
        const day = String(parsed.getDate()).padStart(2, "0");
        const month = String(parsed.getMonth() + 1).padStart(2, "0");
        const year = parsed.getFullYear();
        return `${day}/${month}/${year}`;
    }

    return str;
}

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DISPLAY_DATE_PATTERN = /^(\d{2})\/(\d{2})\/(\d{4})$/;

function isValidCalendarDate(year: number, month: number, day: number): boolean {
    if (year < 1000 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) {
        return false;
    }
    const candidate = new Date(year, month - 1, day);
    return (
        candidate.getFullYear() === year &&
        candidate.getMonth() === month - 1 &&
        candidate.getDate() === day
    );
}

/**
 * Formats any date-time input into strict DD/MM/YYYY, hh:mm:ss AM/PM format
 * without depending on the browser's locale.
 */
export function formatDateTime(input: string | Date | number | null | undefined): string {
    if (input === null || input === undefined || input === "") {
        return "-";
    }

    const d = input instanceof Date ? input : new Date(input);
    if (isNaN(d.getTime())) {
        return "-";
    }

    const hours24 = d.getHours();
    const period = hours24 >= 12 ? "PM" : "AM";
    const hours12 = String(hours24 % 12 || 12).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const seconds = String(d.getSeconds()).padStart(2, "0");

    return `${formatDate(d)}, ${hours12}:${minutes}:${seconds} ${period}`;
}

/**
 * Converts a strict ISO date string (YYYY-MM-DD) into DD/MM/YYYY for display.
 * Returns "" when empty or invalid.
 */
export function isoToDisplayDate(iso: string | null | undefined): string {
    if (!iso) return "";
    const match = ISO_DATE_PATTERN.exec(iso.trim());
    if (!match) return "";

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (!isValidCalendarDate(year, month, day)) return "";

    return `${match[3]}/${match[2]}/${match[1]}`;
}

/**
 * Parses a strict DD/MM/YYYY string into ISO YYYY-MM-DD.
 * Returns null if the format or calendar date is invalid.
 */
export function parseDisplayDateToIso(display: string): string | null {
    const match = DISPLAY_DATE_PATTERN.exec(display.trim());
    if (!match) return null;

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    if (!isValidCalendarDate(year, month, day)) return null;

    return `${match[3]}-${match[2]}-${match[1]}`;
}

/**
 * Masks free-text entry or pasted dates into dd/mm/yyyy format.
 */
export function maskDisplayDateInput(raw: string, previousValue = ""): string {
    const trimmed = raw.trim();

    // Handle pasted ISO date (YYYY-MM-DD or YYYY/MM/DD or YYYY-MM-DDTHH:mm:ss)
    const isoPaste = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(trimmed);
    if (isoPaste) {
        const [, y, m, d] = isoPaste;
        return `${d.padStart(2, "0")}/${m.padStart(2, "0")}/${y}`;
    }

    // Handle pasted delimited DD/MM/YYYY (or DD-MM-YYYY, DD.MM.YYYY)
    const dmyPaste = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(trimmed);
    if (dmyPaste) {
        const [, d, m, y] = dmyPaste;
        return `${d.padStart(2, "0")}/${m.padStart(2, "0")}/${y}`;
    }

    // When deleting characters, keep digits and slashes without forcing a trailing slash
    if (raw.length < previousValue.length) {
        return raw.replace(/[^\d/]/g, "").slice(0, 10);
    }

    const digits = raw.replace(/\D/g, "").slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}
