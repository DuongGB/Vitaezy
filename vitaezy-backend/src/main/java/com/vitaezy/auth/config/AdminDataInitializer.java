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
@Slf4j
@Component
@RequiredArgsConstructor
public class AdminDataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    private static final String ADMIN_USERNAME = "0356309561";
    private static final String ADMIN_PASSWORD_RAW = "12345678@";
    private static final String ADMIN_EMAIL = "0356309561@vitaezy.local";

    @Override
    public void run(String... args) {
        try {
            Optional<User> existingAdmin = userRepository.findByEmailOrProviderId(ADMIN_USERNAME);

            if (existingAdmin.isPresent()) {
                User admin = existingAdmin.get();
                admin.setPassword(passwordEncoder.encode(ADMIN_PASSWORD_RAW));
                admin.setRole(Role.ADMIN);
                admin.setEnabled(true);
                userRepository.save(admin);
                log.info("System Admin account [{}] credentials verified and synchronized.", ADMIN_USERNAME);
            } else {
                User newAdmin = new User();
                newAdmin.setEmail(ADMIN_EMAIL);
                newAdmin.setName("Quản trị viên");
                newAdmin.setProvider(AuthProvider.LOCAL);
                newAdmin.setProviderId(ADMIN_USERNAME);
                newAdmin.setRole(Role.ADMIN);
                newAdmin.setEnabled(true);
                newAdmin.setPassword(passwordEncoder.encode(ADMIN_PASSWORD_RAW));
                userRepository.save(newAdmin);
                log.info("Default System Admin account [{}] created successfully with Role.ADMIN.", ADMIN_USERNAME);
            }
        } catch (Exception e) {
            log.error("Failed to initialize system admin account: {}", e.getMessage(), e);
        }
    }
}
