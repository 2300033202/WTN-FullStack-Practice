package com.gadapa.user.controller;

import com.gadapa.user.dto.ProfileUpdateRequest;
import com.gadapa.user.entity.UserProfile;
import com.gadapa.user.repository.UserProfileRepository;
import com.gadapa.user.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@Tag(name = "Users", description = "Manage customer, agent, and admin profiles")
public class UserController {

    private final UserProfileRepository repository;

    public UserController(UserProfileRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/me")
    @Operation(summary = "Get or auto-create the current user's profile")
    public ResponseEntity<UserProfile> me(Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        UserProfile profile = getOrCreate(user);
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/me")
    @Operation(summary = "Update the current user's profile details")
    public ResponseEntity<UserProfile> updateMe(@Valid @RequestBody ProfileUpdateRequest req, Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        UserProfile profile = getOrCreate(user);
        if (req.name() != null && !req.name().isBlank()) profile.setName(req.name().trim());
        profile.setPhone(req.phone());
        profile.setCity(req.city());
        profile.setAgencyName(req.agencyName());
        profile.setBio(req.bio());
        return ResponseEntity.ok(repository.save(profile));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all user profiles (Admin only)")
    public ResponseEntity<List<UserProfile>> allProfiles() {
        return ResponseEntity.ok(repository.findAll());
    }

    private UserProfile getOrCreate(AuthenticatedUser user) {
        return repository.findByEmailIgnoreCase(user.email())
                .orElseGet(() -> {
                    UserProfile p = new UserProfile();
                    p.setAuthUserId(user.userId());
                    p.setEmail(user.email().toLowerCase());
                    p.setName(user.name());
                    p.setRole(user.role());
                    p.setCity("Vijayawada");
                    return repository.save(p);
                });
    }
}
