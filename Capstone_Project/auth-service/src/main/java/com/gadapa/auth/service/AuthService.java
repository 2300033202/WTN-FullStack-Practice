package com.gadapa.auth.service;

import com.gadapa.auth.dto.AuthResponse;
import com.gadapa.auth.dto.LoginRequest;
import com.gadapa.auth.dto.RegisterRequest;
import com.gadapa.auth.dto.UserInfoResponse;
import com.gadapa.auth.entity.Role;
import com.gadapa.auth.entity.UserAccount;
import com.gadapa.auth.repository.UserAccountRepository;
import com.gadapa.auth.security.JwtService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserAccountRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserAccountRepository repository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {
        if (request.role() == Role.ADMIN) {
            throw new IllegalArgumentException("Admin accounts cannot be self-registered.");
        }
        String normalizedEmail = request.email().trim().toLowerCase();
        if (repository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new IllegalStateException("An account with this email already exists.");
        }

        UserAccount user = new UserAccount(
                request.name().trim(),
                normalizedEmail,
                request.phone() != null ? request.phone().trim() : null,
                passwordEncoder.encode(request.password()),
                request.role()
        );
        UserAccount saved = repository.save(user);
        log.info("Registered new {} account: {}", saved.getRole(), saved.getEmail());

        String token = jwtService.generateToken(saved);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), toUserInfo(saved));
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        UserAccount user = repository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        if (!user.isActive()) {
            throw new BadCredentialsException("This account is disabled. Contact admin.");
        }
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password.");
        }

        log.info("User logged in: {} ({})", user.getEmail(), user.getRole());
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), toUserInfo(user));
    }

    public UserInfoResponse getByEmail(String email) {
        UserAccount user = repository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        return toUserInfo(user);
    }

    public List<UserInfoResponse> getAllUsers() {
        return repository.findAll().stream()
                .map(this::toUserInfo)
                .toList();
    }

    private UserInfoResponse toUserInfo(UserAccount user) {
        return new UserInfoResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.isActive()
        );
    }
}
