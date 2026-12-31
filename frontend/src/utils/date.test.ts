import { describe, expect, it } from "vitest";
import {
    formatDate,
    formatDateTime,
    isoToDisplayDate,
    maskDisplayDateInput,
    parseDisplayDateToIso,
} from "./date";

describe("formatDate", () => {
    it("formats dates with various delimiters into strict DD/MM/YYYY", () => {
        expect(formatDate("15.08.2012")).toBe("15/08/2012");
        expect(formatDate("5.3.18")).toBe("05/03/2018");
        expect(formatDate("01-05-2015")).toBe("01/05/2015");
        expect(formatDate("15/08/2010")).toBe("15/08/2010");
        expect(formatDate("2010-08-15")).toBe("15/08/2010");
        expect(formatDate("5 3 2018")).toBe("05/03/2018");
    });

    it("handles null, undefined, empty, and invalid inputs gracefully", () => {
        expect(formatDate(null)).toBe("-");
        expect(formatDate(undefined)).toBe("-");
        expect(formatDate("")).toBe("-");
    });
});

describe("formatDateTime", () => {
    it("formats date-time values using strict DD/MM/YYYY prefix", () => {
        const morning = new Date(2026, 3, 5, 9, 7, 3);
        const evening = new Date(2026, 11, 31, 16, 23, 21);

        expect(formatDateTime(morning)).toBe("05/04/2026, 09:07:03 AM");
        expect(formatDateTime(evening)).toBe("31/12/2026, 04:23:21 PM");
    });

    it("returns '-' for empty or invalid date-time values", () => {
        expect(formatDateTime(null)).toBe("-");
        expect(formatDateTime(undefined)).toBe("-");
        expect(formatDateTime("")).toBe("-");
        expect(formatDateTime("not-a-date")).toBe("-");
    });
});

describe("isoToDisplayDate / parseDisplayDateToIso", () => {
    it("converts between ISO YYYY-MM-DD and DD/MM/YYYY", () => {
        expect(isoToDisplayDate("2026-04-15")).toBe("15/04/2026");
        expect(isoToDisplayDate("2024-02-29")).toBe("29/02/2024");
        expect(isoToDisplayDate("")).toBe("");
        expect(isoToDisplayDate("2023-02-29")).toBe("");

        expect(parseDisplayDateToIso("15/04/2026")).toBe("2026-04-15");
        expect(parseDisplayDateToIso("29/02/2024")).toBe("2024-02-29");
        expect(parseDisplayDateToIso("29/02/2023")).toBeNull();
        expect(parseDisplayDateToIso("31/04/2026")).toBeNull();
        expect(parseDisplayDateToIso("15/13/2026")).toBeNull();
        expect(parseDisplayDateToIso("15/04")).toBeNull();
    });
});

describe("maskDisplayDateInput", () => {
    it("auto-inserts slashes while typing digits", () => {
        expect(maskDisplayDateInput("15")).toBe("15");
        expect(maskDisplayDateInput("150")).toBe("15/0");
        expect(maskDisplayDateInput("1508")).toBe("15/08");
        expect(maskDisplayDateInput("15082012")).toBe("15/08/2012");
    });

    it("normalizes pasted ISO and delimited dates into DD/MM/YYYY", () => {
        expect(maskDisplayDateInput("2026-04-15")).toBe("15/04/2026");
        expect(maskDisplayDateInput("2026/4/5")).toBe("05/04/2026");
        expect(maskDisplayDateInput("5-3-2018")).toBe("05/03/2018");
        expect(maskDisplayDateInput("15.08.2012")).toBe("15/08/2012");
    });

    it("allows backspacing without re-appending trailing slashes", () => {
        expect(maskDisplayDateInput("15/", "15/0")).toBe("15/");
        expect(maskDisplayDateInput("15", "15/")).toBe("15");
    });
});
