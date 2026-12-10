package com.rorfost.schoolportal.dashboard.api;

public record DashboardSummaryResponse(
        long totalStudents,
        long totalStandards,
        long totalSubjects,
        long publishedGalleryAlbums,
        long totalDownloads) {}
