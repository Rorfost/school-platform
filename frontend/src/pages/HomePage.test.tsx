import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { queryKeys } from "@/api/queryKeys";
import { HomePage } from "@/pages/HomePage";

function renderWithQueryClient(queryClient: QueryClient) {
    return render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter>
                <HomePage />
            </MemoryRouter>
        </QueryClientProvider>,
    );
}

describe("HomePage", () => {
    it("renders generic School Platform fallback when no school data is loaded", () => {
        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        });

        renderWithQueryClient(queryClient);

        expect(
            screen.getByRole("heading", { level: 1, name: "School Platform" }),
        ).toBeInTheDocument();
        expect(screen.queryByText("પરીક્ષા પરિણામ")).not.toBeInTheDocument();
        expect(screen.queryByText("ડાઉનલોડ")).not.toBeInTheDocument();
        expect(screen.queryByText("અભ્યાસ સામગ્રી")).not.toBeInTheDocument();
    });

    it("renders dynamic school branding from backend cache", () => {
        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        });

        queryClient.setQueryData(queryKeys.school, {
            id: "school-1",
            name: "શ્રી સરસ્વતી વિદ્યાલય",
            shortName: "સરસ્વતી",
            schoolCode: "24010100101",
            address: "મુ. પાટણ, ગુજરાત",
            city: "પાટણ",
            taluka: "પાટણ",
            district: "પાટણ",
            state: "ગુજરાત",
            postalCode: "384265",
            email: "info@saraswati.edu",
            phone: "9876543210",
            website: null,
            mapsUrl: null,
            about: "શિક્ષણ અને સંસ્કારનું કેન્દ્ર.",
            establishedYear: "1995",
            medium: "ગુજરાતી માધ્યમ",
            schoolType: "પ્રાથમિક શાળા",
            motto: "॥ સા વિદ્યા યા વિમુક્તયે ॥",
            logoUrl: "https://example.com/logo.png",
            sealUrl: null,
        });

        renderWithQueryClient(queryClient);

        expect(
            screen.getByRole("heading", { level: 1, name: "શ્રી સરસ્વતી વિદ્યાલય" }),
        ).toBeInTheDocument();
        expect(screen.getByText("॥ સા વિદ્યા યા વિમુક્તયે ॥")).toBeVisible();
        // expect(screen.getByText("મુ. પાટણ, ગુજરાત")).toBeVisible();
        expect(screen.getByAltText("શ્રી સરસ્વતી વિદ્યાલય")).toHaveAttribute(
            "src",
            "https://example.com/logo.png",
        );
    });
});
