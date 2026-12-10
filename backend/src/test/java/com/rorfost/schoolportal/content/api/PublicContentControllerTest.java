package com.rorfost.schoolportal.content.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.rorfost.schoolportal.common.exception.DomainException;
import com.rorfost.schoolportal.content.application.ContentService;
import com.rorfost.schoolportal.featureflag.application.FeatureAccessPolicy;
import com.rorfost.schoolportal.featureflag.application.FeatureFlagService;
import com.rorfost.schoolportal.featureflag.domain.FeatureKey;
import com.rorfost.schoolportal.featureflag.repository.SchoolFeatureRepository;
import com.rorfost.schoolportal.school.domain.School;
import com.rorfost.schoolportal.school.repository.SchoolRepository;
import com.rorfost.schoolportal.tenant.application.TenantContextHolder;
import com.rorfost.schoolportal.tenant.domain.TenantContext;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

class PublicContentControllerTest {

    private ContentService contentService;
    private SchoolRepository schoolRepository;
    private PublicContentController controller;
    private FeatureAccessPolicy featureAccessPolicy;

    private UUID schoolId;
    private School school;

    @BeforeEach
    void setUp() {
        contentService = Mockito.mock(ContentService.class);
        schoolRepository = Mockito.mock(SchoolRepository.class);
        // Use a real FeatureAccessPolicy backed by a no-override repository so defaults apply
        SchoolFeatureRepository sfRepo = Mockito.mock(SchoolFeatureRepository.class);
        when(sfRepo.findByIdSchoolId(Mockito.any())).thenReturn(java.util.Collections.emptyList());
        featureAccessPolicy = new FeatureAccessPolicy(new FeatureFlagService(sfRepo));
        controller =
                new PublicContentController(contentService, schoolRepository, featureAccessPolicy);

        schoolId = UUID.randomUUID();
        school = Mockito.mock(School.class);
        when(school.getId()).thenReturn(schoolId);
    }

    @AfterEach
    void tearDown() {
        RequestContextHolder.resetRequestAttributes();
    }

    private void bindTenant(UUID id, String slug) {
        MockHttpServletRequest request = new MockHttpServletRequest();
        TenantContextHolder.setTenantContext(request, new TenantContext(id, slug));
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(request));
    }

    @Test
    void galleryImages_shouldReturnImagesForAlbumForVerifiedTenant() {
        bindTenant(schoolId, "dhadhana-school");
        when(schoolRepository.findByIdAndIsActiveTrue(schoolId)).thenReturn(Optional.of(school));

        UUID albumId = UUID.randomUUID();
        GalleryImageResponse img =
                new GalleryImageResponse(
                        UUID.randomUUID(),
                        "Ã ÂªÂµÃ ÂªÂ¾Ã ÂªÂ°Ã Â«ÂÃ ÂªÂ·Ã ÂªÂ¿Ã Âªâ€¢ Ã Âªâ€°Ã ÂªÂ¤Ã Â«ÂÃ ÂªÂ¸Ã ÂªÂµ Ã ÂªÂ«Ã Â«â€¹Ã ÂªÅ¸Ã Â«â€¹",
                        "Ã ÂªÂ®Ã Â«ÂÃ Âªâ€“Ã Â«ÂÃ ÂªÂ¯ Ã Âªâ€¢Ã ÂªÂ¾Ã ÂªÂ°Ã Â«ÂÃ ÂªÂ¯Ã Âªâ€¢Ã Â«ÂÃ ÂªÂ°Ã ÂªÂ®",
                        1,
                        "https://ik.imagekit.io/photo.jpg",
                        "https://ik.imagekit.io/photo-thumb.jpg",
                        "PUBLISHED");

        when(contentService.publicAlbumImages(schoolId, albumId)).thenReturn(List.of(img));

        List<GalleryImageResponse> images = controller.galleryImages(albumId);

        assertThat(images).hasSize(1);
        assertThat(images.get(0).altText())
                .isEqualTo("Ã ÂªÂµÃ ÂªÂ¾Ã ÂªÂ°Ã Â«ÂÃ ÂªÂ·Ã ÂªÂ¿Ã Âªâ€¢ Ã Âªâ€°Ã ÂªÂ¤Ã Â«ÂÃ ÂªÂ¸Ã ÂªÂµ Ã ÂªÂ«Ã Â«â€¹Ã ÂªÅ¸Ã Â«â€¹");
        verify(contentService).publicAlbumImages(schoolId, albumId);
    }

    @Test
    void publicEndpoints_shouldThrowWhenTenantMissing() {
        RequestContextHolder.resetRequestAttributes();

        assertThatThrownBy(() -> controller.downloads(0, 20, null))
                .isInstanceOf(DomainException.class)
                .hasFieldOrPropertyWithValue("status", HttpStatus.NOT_FOUND)
                .hasFieldOrPropertyWithValue("code", "school_not_found");
    }

    @Test
    void publicEndpoints_shouldThrowWhenSchoolInactiveOrNotFound() {
        bindTenant(schoolId, "dhadhana-school");
        when(schoolRepository.findByIdAndIsActiveTrue(schoolId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.downloads(0, 20, null))
                .isInstanceOf(DomainException.class)
                .hasFieldOrPropertyWithValue("status", HttpStatus.NOT_FOUND)
                .hasFieldOrPropertyWithValue("code", "school_not_found");
    }

    @Test
    void publicEndpoints_disabledFeature_shouldReturn404() {
        // Use a FeatureAccessPolicy backed by a repository that returns a disabled override
        SchoolFeatureRepository sfRepo = Mockito.mock(SchoolFeatureRepository.class);
        when(sfRepo.findByIdSchoolIdAndIdFeatureKey(schoolId, FeatureKey.DOWNLOADS.name()))
                .thenReturn(
                        Optional.of(
                                new com.rorfost.schoolportal.featureflag.domain.SchoolFeature(
                                        schoolId, FeatureKey.DOWNLOADS, false)));
        when(sfRepo.findByIdSchoolId(schoolId))
                .thenReturn(
                        java.util.List.of(
                                new com.rorfost.schoolportal.featureflag.domain.SchoolFeature(
                                        schoolId, FeatureKey.DOWNLOADS, false)));
        FeatureAccessPolicy disabledPolicy =
                new FeatureAccessPolicy(new FeatureFlagService(sfRepo));
        PublicContentController disabledController =
                new PublicContentController(contentService, schoolRepository, disabledPolicy);

        bindTenant(schoolId, "dhadhana-school");
        when(schoolRepository.findByIdAndIsActiveTrue(schoolId)).thenReturn(Optional.of(school));

        assertThatThrownBy(() -> disabledController.downloads(0, 20, null))
                .isInstanceOf(DomainException.class)
                .hasFieldOrPropertyWithValue("status", HttpStatus.NOT_FOUND)
                .hasFieldOrPropertyWithValue("code", "feature_not_found");
    }
}
