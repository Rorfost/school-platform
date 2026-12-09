package com.rorfost.schoolportal.common.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.ConstructorBinding;

@ConfigurationProperties("app.admin-bootstrap")
public record AdminBootstrapProperties(
        String initialEmail,
        String initialPassword,
        String schoolSlug,
        String schoolName,
        String schoolHostname,
        String gatewayToken) {

    @ConstructorBinding
    public AdminBootstrapProperties {}

    public AdminBootstrapProperties(
            String initialEmail, String initialPassword, String schoolSlug) {
        this(initialEmail, initialPassword, schoolSlug, null, null, null);
    }

    public boolean isConfigured() {
        return !isBlank(initialEmail) && !isBlank(initialPassword) && !isBlank(schoolSlug);
    }

    public boolean isFullProvisioningConfigured() {
        return isConfigured()
                && !isBlank(schoolName)
                && !isBlank(schoolHostname)
                && !isBlank(gatewayToken);
    }

    public boolean isAnyProvisioningFieldSet() {
        return !isBlank(initialEmail)
                || !isBlank(initialPassword)
                || !isBlank(schoolSlug)
                || !isBlank(schoolName)
                || !isBlank(schoolHostname)
                || !isBlank(gatewayToken);
    }

    public boolean isPartialFullProvisioning() {
        boolean anyFullField =
                !isBlank(schoolName) || !isBlank(schoolHostname) || !isBlank(gatewayToken);
        return anyFullField && !isFullProvisioningConfigured();
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
