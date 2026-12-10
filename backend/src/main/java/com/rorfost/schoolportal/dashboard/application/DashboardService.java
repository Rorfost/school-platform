package com.rorfost.schoolportal.dashboard.application;

import com.rorfost.schoolportal.academic.repository.StandardRepository;
import com.rorfost.schoolportal.academic.repository.StudentRepository;
import com.rorfost.schoolportal.academic.repository.SubjectRepository;
import com.rorfost.schoolportal.content.domain.PublicationStatus;
import com.rorfost.schoolportal.content.repository.DownloadRepository;
import com.rorfost.schoolportal.content.repository.GalleryAlbumRepository;
import com.rorfost.schoolportal.dashboard.api.DashboardSummaryResponse;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class DashboardService {
    private final StudentRepository studentRepository;
    private final StandardRepository standardRepository;
    private final SubjectRepository subjectRepository;
    private final GalleryAlbumRepository galleryAlbumRepository;
    private final DownloadRepository downloadRepository;

    public DashboardService(
            StudentRepository studentRepository,
            StandardRepository standardRepository,
            SubjectRepository subjectRepository,
            GalleryAlbumRepository galleryAlbumRepository,
            DownloadRepository downloadRepository) {
        this.studentRepository = studentRepository;
        this.standardRepository = standardRepository;
        this.subjectRepository = subjectRepository;
        this.galleryAlbumRepository = galleryAlbumRepository;
        this.downloadRepository = downloadRepository;
    }

    public DashboardSummaryResponse getSummary(UUID schoolId) {
        long totalStudents = studentRepository.countBySchoolIdAndIsArchivedFalse(schoolId);
        long totalStandards = standardRepository.countBySchoolIdAndIsArchivedFalse(schoolId);
        long totalSubjects = subjectRepository.countBySchoolIdAndIsArchivedFalse(schoolId);
        long publishedGalleryAlbums =
                galleryAlbumRepository.countBySchoolIdAndStatus(
                        schoolId, PublicationStatus.PUBLISHED);
        long totalDownloads = downloadRepository.countBySchoolId(schoolId);

        return new DashboardSummaryResponse(
                totalStudents,
                totalStandards,
                totalSubjects,
                publishedGalleryAlbums,
                totalDownloads);
    }
}
