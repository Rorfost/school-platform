package com.rorfost.schoolportal.auth.application;

import com.rorfost.schoolportal.common.config.AdminBootstrapProperties;
import com.rorfost.schoolportal.school.domain.AdminUser;
import com.rorfost.schoolportal.school.domain.School;
import com.rorfost.schoolportal.school.repository.AdminUserRepository;
import com.rorfost.schoolportal.school.repository.SchoolRepository;
import com.rorfost.schoolportal.tenant.application.TenantProvisioningService;
import com.rorfost.schoolportal.tenant.domain.SchoolDomain;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.regex.Pattern;

@Component
public class AdminBootstrapService implements ApplicationRunner {

    private static final Logger logger = LoggerFactory.getLogger(AdminBootstrapService.class);
    private static final Pattern SLUG_PATTERN = Pattern.compile("^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$");

    private final AdminBootstrapProperties properties;
    private final AdminUserRepository adminUserRepository;
    private final SchoolRepository schoolRepository;
    private final PasswordEncoder passwordEncoder;
    private final TenantProvisioningService tenantProvisioningService;

    public AdminBootstrapService(
            AdminBootstrapProperties properties,
            AdminUserRepository adminUserRepository,
            SchoolRepository schoolRepository,
            PasswordEncoder passwordEncoder) {
        this(properties, adminUserRepository, schoolRepository, passwordEncoder, null);
    }

    @Autowired
    public AdminBootstrapService(
            AdminBootstrapProperties properties,
            AdminUserRepository adminUserRepository,
            SchoolRepository schoolRepository,
            PasswordEncoder passwordEncoder,
            TenantProvisioningService tenantProvisioningService) {
        this.properties = properties;
        this.adminUserRepository = adminUserRepository;
        this.schoolRepository = schoolRepository;
        this.passwordEncoder = passwordEncoder;
        this.tenantProvisioningService = tenantProvisioningService;
    }

    @Override
    public void run(ApplicationArguments args) {
        initialize();
    }

    @Transactional
    public void initialize() {
        if (properties.isPartialFullProvisioning()) {
            throw new IllegalStateException(
                    "Incomplete initial school provisioning configuration: "
                            + "ADMIN_INITIAL_SCHOOL_SLUG, INITIAL_SCHOOL_NAME, INITIAL_SCHOOL_HOSTNAME, "
                            + "ADMIN_INITIAL_EMAIL, ADMIN_INITIAL_PASSWORD, and PORTAL_GATEWAY_TOKEN "
                            + "must all be set together.");
        }

        if (properties.isFullProvisioningConfigured()) {
            String normalizedSlug = properties.schoolSlug().strip().toLowerCase(Locale.ROOT);
            if (!SLUG_PATTERN.matcher(normalizedSlug).matches()) {
                throw new IllegalStateException(
                        "Invalid ADMIN_INITIAL_SCHOOL_SLUG: must be lowercase alphanumeric/hyphens (3-64 chars).");
            }
            // Validates hostname format (no scheme, port, or path)
            SchoolDomain.normalizeHostname(properties.schoolHostname());

            if (tenantProvisioningService == null) {
                throw new IllegalStateException(
                        "TenantProvisioningService is required for full initial school provisioning.");
            }
            tenantProvisioningService.provisionSchool(
                    normalizedSlug,
                    properties.schoolName().strip(),
                    properties.schoolHostname(),
                    properties.initialEmail(),
                    properties.initialPassword(),
                    properties.gatewayToken());
            logger.info(
                    "Initial school provisioning verified for school slug={}", normalizedSlug);
            return;
        }

        if (!properties.isConfigured()) {
            return;
        }

        School school = schoolRepository.findBySlug(properties.schoolSlug()).orElse(null);
        if (school == null) {
            logger.warn(
                    "Initial administrator bootstrap skipped because its school is unavailable");
            return;
        }

        String normalizedEmail = normalizeEmail(properties.initialEmail());
        if (adminUserRepository
                .findBySchoolIdAndEmail(school.getId(), normalizedEmail)
                .isPresent()) {
            return;
        }

        adminUserRepository.save(
                new AdminUser(
                        school.getId(),
                        normalizedEmail,
                        passwordEncoder.encode(properties.initialPassword())));
        logger.info(
                "Initial principal account created for school slug={}", properties.schoolSlug());
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
