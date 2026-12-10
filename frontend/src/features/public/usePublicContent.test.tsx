import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "@/api/client";
import { queryKeys } from "@/api/queryKeys";
import type { DownloadResponse, PageResponse } from "@/api/types";
import { prefetchPublicRoute, usePublicDownloads } from "./usePublicContent";

vi.mock("@/api/client", () => ({
    apiRequest: vi.fn(),
}));

function createWrapper(queryClient: QueryClient) {
    return function Wrapper({ children }: { children: ReactNode }) {
        return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    };
}

describe("public content queries", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("loads public downloads via usePublicDownloads", async () => {
        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        });
        const downloads: PageResponse<DownloadResponse> = {
            items: [],
            page: 0,
            size: 50,
            totalItems: 0,
            totalPages: 0,
        };
        vi.mocked(apiRequest).mockResolvedValueOnce(downloads);

        const { result } = renderHook(() => usePublicDownloads(0, 50), {
            wrapper: createWrapper(queryClient),
        });

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(apiRequest).toHaveBeenCalledWith("/api/v1/public/downloads?page=0&size=50");
    });

    it("prefetches only the public list requested through an intentional route", async () => {
        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        });
        const downloads: PageResponse<DownloadResponse> = {
            items: [],
            page: 0,
            size: 50,
            totalItems: 0,
            totalPages: 0,
        };
        vi.mocked(apiRequest).mockResolvedValueOnce(downloads);

        prefetchPublicRoute(queryClient, "/student/downloads");

        await waitFor(() =>
            expect(queryClient.getQueryData(queryKeys.downloads({ page: 0, size: 50 }))).toEqual(
                downloads,
            ),
        );
        expect(apiRequest).toHaveBeenCalledTimes(1);
        expect(apiRequest).toHaveBeenCalledWith("/api/v1/public/downloads?page=0&size=50");
    });

    it("does not prefetch result, session, or admin routes", () => {
        const queryClient = new QueryClient();

        prefetchPublicRoute(queryClient, "/student/results");
        prefetchPublicRoute(queryClient, "/admin/dashboard");

        expect(apiRequest).not.toHaveBeenCalled();
    });
});
