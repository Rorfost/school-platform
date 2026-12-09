package com.rorfost.schoolportal.auth.application;

import com.rorfost.schoolportal.audit.domain.AuditAction;
import com.rorfost.schoolportal.audit.service.AuditLogService;
import com.rorfost.schoolportal.auth.domain.PrincipalSession;
import com.rorfost.schoolportal.common.exception.DomainException;
import com.rorfost.schoolportal.school.domain.AdminUser;
import com.rorfost.schoolportal.school.repository.AdminUserRepository;

import org.slf4j.MDC;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

@Service
public class AdminAuthenticationService {

    private static final String AUTH_TARGET = "ADMIN_AUTH";

    private final AdminUserRepository adminUserRepository;
    private final AuditLogService auditLogService;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;

    @Autowired
    public AdminAuthenticationService(
            AdminUserRepository adminUserRepository,
            AuditLogService auditLogService,
            PasswordEncoder passwordEncoder) {
        this(adminUserRepository, auditLogService, passwordEncoder, Clock.systemUTC());
    }

    AdminAuthenticationService(
            AdminUserRepository adminUserRepository,
            AuditLogService auditLogService,
            PasswordEncoder passwordEncoder,
            Clock clock) {
        this.adminUserRepository = adminUserRepository;
        this.auditLogService = auditLogService;
        this.passwordEncoder = passwordEncoder;
        this.clock = clock;
    }

    @Transactional(noRollbackFor = AuthenticationFailedException.class)
    public PrincipalSession authenticate(UUID schoolId, String email, String password) {
        if (schoolId == null) {
            throw new AuthenticationFailedException();
        }

        AdminUser user =
                adminUserRepository
                        .findBySchoolIdAndEmail(schoolId, normalizeEmail(email))
                        .orElse(null);

        if (user == null
                || !user.isActive()
                || !passwordEncoder.matches(password, user.getPasswordHash())) {
            recordFailedLogin(schoolId, user);
            throw new AuthenticationFailedException();
        }

        user.recordSuccessfulLogin(Instant.now(clock));
        auditLogService.record(
                user.getSchoolId(),
                user.getId(),
                AuditAction.LOGIN_SUCCESS,
                AUTH_TARGET,
                user.getId(),
                MDC.get("requestId"));
        return toSession(user);
    }

    @Transactional
    public PrincipalSession changePassword(
            PrincipalSession principal, String currentPassword, String newPassword) {
        AdminUser user =
                adminUserRepository
                        .findById(principal.adminUserId())
                        .filter(AdminUser::isActive)
                        .orElseThrow(AuthenticationFailedException::new);
        if (!passwordEncoder.matches(currentPassword, user.getPasswordHash())
                || passwordEncoder.matches(newPassword, user.getPasswordHash())) {
            throw new PasswordChangeException();
        }

        user.changePassword(passwordEncoder.encode(newPassword));
        auditLogService.record(
                user.getSchoolId(),
                user.getId(),
                AuditAction.PASSWORD_CHANGED,
                "ADMIN_USER",
                user.getId(),
                MDC.get("requestId"));
        return toSession(user);
    }

    @Transactional
    public PrincipalSession changeEmail(
            PrincipalSession principal, String currentPassword, String newEmail) {
        AdminUser user =
                adminUserRepository
                        .findById(principal.adminUserId())
                        .filter(AdminUser::isActive)
                        .orElseThrow(AuthenticationFailedException::new);
        if (!passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            throw new DomainException(HttpStatus.BAD_REQUEST, "invalid_current_password");
        }

        String normalizedNewEmail = normalizeEmail(newEmail);
        if (normalizedNewEmail.equals(user.getEmail())) {
            throw new DomainException(HttpStatus.BAD_REQUEST, "email_unchanged");
        }
        if (adminUserRepository
                .findBySchoolIdAndEmail(user.getSchoolId(), normalizedNewEmail)
                .isPresent()) {
            throw new DomainException(HttpStatus.CONFLICT, "email_already_in_use");
        }

        user.changeEmail(normalizedNewEmail);
        auditLogService.record(
                user.getSchoolId(),
                user.getId(),
                AuditAction.EMAIL_CHANGED,
                "ADMIN_USER",
                user.getId(),
                MDC.get("requestId"));
        return toSession(user);
    }

    private void recordFailedLogin(UUID schoolId, AdminUser user) {
        UUID actorUserId = user != null ? user.getId() : null;
        UUID targetId = user != null ? user.getId() : null;
        auditLogService.record(
                schoolId,
                actorUserId,
                AuditAction.LOGIN_FAILED,
                AUTH_TARGET,
                targetId,
                MDC.get("requestId"));
    }

    private PrincipalSession toSession(AdminUser user) {
        return new PrincipalSession(
                user.getId(),
                user.getSchoolId(),
                user.getEmail(),
                user.getRole(),
                user.isMustChangePassword());
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
