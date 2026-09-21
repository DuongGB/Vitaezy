package com.vitaezy.auth.config;

import com.vitaezy.auth.entity.AuthProvider;
import com.vitaezy.auth.entity.Role;
import com.vitaezy.auth.entity.User;
import com.vitaezy.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Optional;

/**
 * Initializes the default system administrator account if not present,
 * or updates credentials to ensure admin access.
 */
import org.springframework.beans.factory.annotation.Value;

@Slf4j
@Component
@RequiredArgsConstructor
public class AdminDataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.default-username:0356309561}")
    private String adminUsername;

    @Value("${app.admin.default-password:12345678@}")
    private String adminPasswordRaw;

    @Value("${app.admin.default-email:0356309561@vitaezy.local}")
    private String adminEmail;

    @Override
    public void run(String... args) {
        try {
            // Check if ANY admin already exists in the system
            long adminCount = userRepository.countByRole(Role.ADMIN);
            if (adminCount > 0) {
                log.info("System already has {} active Admin(s). Skipping default admin initialization.", adminCount);
                return;
            }

            if (adminPasswordRaw == null || adminPasswordRaw.isBlank()) {
                log.warn("No default admin password provided. Skipping initial admin seed.");
                return;
            }

            Optional<User> existingUser = userRepository.findByEmailOrProviderId(adminUsername);
            if (existingUser.isPresent()) {
                User user = existingUser.get();
                user.setRole(Role.ADMIN);
                user.setEnabled(true);
                userRepository.save(user);
                log.info("Promoted existing user [{}] to Role.ADMIN.", adminUsername);
            } else {
                User newAdmin = new User();
                newAdmin.setEmail(adminEmail);
                newAdmin.setName("Quản trị viên");
                newAdmin.setProvider(AuthProvider.LOCAL);
                newAdmin.setProviderId(adminUsername);
                newAdmin.setRole(Role.ADMIN);
                newAdmin.setEnabled(true);
                newAdmin.setPassword(passwordEncoder.encode(adminPasswordRaw));
                userRepository.save(newAdmin);
                log.info("Default System Admin account [{}] created successfully with Role.ADMIN.", adminUsername);
            }
        } catch (Exception e) {
            log.error("Failed to initialize system admin account: {}", e.getMessage(), e);
        }
    }
}
