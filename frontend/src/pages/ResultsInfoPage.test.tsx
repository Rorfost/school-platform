import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "@/api/client";
import { queryKeys } from "@/api/queryKeys";
import { ResultsInfoPage } from "@/pages/ResultsInfoPage";

vi.mock("@/api/client", async () => {
    const actual = await vi.importActual<typeof import("@/api/client")>("@/api/client");
    return {
        ...actual,
        apiRequest: vi.fn(),
    };
});

function renderResultsInfoPage(queryClient?: QueryClient) {
    const client =
        queryClient ??
        new QueryClient({
            defaultOptions: {
                queries: { retry: false },
            },
        });

    client.setQueryData(queryKeys.standards, [
        {
            id: "std-8",
            code: "8",
            displayName: "ધોરણ ૮",
            classes: ["A", "B"],
        },
    ]);

    return render(
        <QueryClientProvider client={client}>
            <MemoryRouter>
                <ResultsInfoPage />
            </MemoryRouter>
        </QueryClientProvider>,
    );
}

describe("ResultsInfoPage", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("has no examination selected initially and displays Select Exam placeholder", () => {
        renderResultsInfoPage();

        const examSelect = screen.getByLabelText("પરિણામનો પ્રકાર") as HTMLSelectElement;
        expect(examSelect.value).toBe("");
        expect(screen.getByRole("option", { name: "પરીક્ષા પસંદ કરો" })).toBeInTheDocument();
        expect(apiRequest).not.toHaveBeenCalledWith(
            expect.stringContaining("/api/v1/public/exam-results"),
            expect.anything(),
        );
    });

    it("disables the search button until an examination and valid inputs are provided", () => {
        renderResultsInfoPage();

        expect(screen.getByRole("button", { name: /પરિણામ જુઓ/ })).toBeDisabled();
    });

    it("disables the class dropdown when no standard has been entered", () => {
        renderResultsInfoPage();

        const classSelect = screen.getByRole("combobox", { name: "વર્ગ" });
        expect(classSelect).toBeDisabled();
    });

    it("fetches Annual Exam results only when Annual Exam is explicitly selected", async () => {
        vi.mocked(apiRequest).mockResolvedValueOnce({
            id: "res-1",
            resultType: "ANNUAL",
            studentName: "પટેલ આરવ",
            rollNumber: 1,
            standard: "8",
            studentClass: "A",
            subjects: [],
            totalMarks: 0,
            totalMaxMarks: 0,
            percentage: 0,
            grade: "A",
            status: "PASS",
        });

        renderResultsInfoPage();

        fireEvent.change(screen.getByLabelText("પરિણામનો પ્રકાર"), {
            target: { value: "ANNUAL" },
        });
        fireEvent.change(screen.getByLabelText("ધોરણ"), { target: { value: "8" } });
        fireEvent.change(screen.getByLabelText("વર્ગ"), { target: { value: "A" } });
        fireEvent.change(screen.getByLabelText("રોલ નંબર"), { target: { value: "1" } });

        fireEvent.click(screen.getByRole("button", { name: /પરિણામ જુઓ/ }));

        await waitFor(() =>
            expect(apiRequest).toHaveBeenCalledWith(
                "/api/v1/public/exam-results?standard=8&class=A&rollNumber=1&resultType=ANNUAL",
                { headers: {} },
            ),
        );
    });

    it("fetches Trimasik Kasoti results when Trimasik Kasoti is selected", async () => {
        vi.mocked(apiRequest).mockResolvedValueOnce({
            id: "res-2",
            resultType: "EKAM_KASOTI",
            studentName: "પટેલ આરવ",
            rollNumber: 1,
            standard: "8",
            studentClass: "A",
            subjects: [],
            totalMarks: 0,
            totalMaxMarks: 0,
            percentage: 0,
            grade: "A",
            status: "PASS",
        });

        renderResultsInfoPage();

        fireEvent.change(screen.getByLabelText("પરિણામનો પ્રકાર"), {
            target: { value: "EKAM_KASOTI" },
        });
        fireEvent.change(screen.getByLabelText("ધોરણ"), { target: { value: "8" } });
        fireEvent.change(screen.getByLabelText("વર્ગ"), { target: { value: "A" } });
        fireEvent.change(screen.getByLabelText("રોલ નંબર"), { target: { value: "1" } });

        fireEvent.click(screen.getByRole("button", { name: /પરિણામ જુઓ/ }));

        await waitFor(() =>
            expect(apiRequest).toHaveBeenCalledWith(
                "/api/v1/public/exam-results?standard=8&class=A&rollNumber=1&resultType=EKAM_KASOTI",
                { headers: {} },
            ),
        );
    });
});
