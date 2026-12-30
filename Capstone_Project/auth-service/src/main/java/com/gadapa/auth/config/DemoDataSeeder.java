package com.gadapa.auth.config;

import com.gadapa.auth.entity.Role;
import com.gadapa.auth.entity.UserAccount;
import com.gadapa.auth.repository.UserAccountRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds demo accounts for Admin, Agent, and Customer on startup using environment variables.
 * Passwords are never hardcoded in source code.
 */
@Component
public class DemoDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);

    private final UserAccountRepository repository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.demo.admin-email:admin@gadapa.local}")
    private String adminEmail;
    @Value("${app.demo.admin-password:}")
    private String adminPassword;

    @Value("${app.demo.agent-email:ravi.agent@gadapa.local}")
    private String agentEmail;
    @Value("${app.demo.agent-password:}")
    private String agentPassword;

    @Value("${app.demo.customer-email:sita.customer@gadapa.local}")
    private String customerEmail;
    @Value("${app.demo.customer-password:}")
    private String customerPassword;

    public DemoDataSeeder(UserAccountRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedIfMissing("Gadapa Admin", adminEmail, "9000000001", adminPassword, Role.ADMIN);
        seedIfMissing("Ravi Teja", agentEmail, "9848012345", agentPassword, Role.AGENT);
        seedIfMissing("Sita Mahalakshmi", customerEmail, "9849054321", customerPassword, Role.CUSTOMER);
    }

    private void seedIfMissing(String name, String email, String phone, String rawPassword, Role role) {
        if (repository.existsByEmailIgnoreCase(email)) {
            return;
        }
        if (rawPassword == null || rawPassword.isBlank()) {
            log.warn("Skipping demo {} seed ({}): password env var is not set.", role, email);
            return;
        }
        UserAccount user = new UserAccount(name, email.toLowerCase(), phone, passwordEncoder.encode(rawPassword), role);
        repository.save(user);
        log.info("Seeded demo {} account: {}", role, email);
    }
}
