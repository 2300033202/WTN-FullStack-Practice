package com.gadapa.auth.service;

import com.gadapa.auth.dto.AuthResponse;
import com.gadapa.auth.dto.LoginRequest;
import com.gadapa.auth.dto.RegisterRequest;
import com.gadapa.auth.entity.Role;
import com.gadapa.auth.entity.UserAccount;
import com.gadapa.auth.repository.UserAccountRepository;
import com.gadapa.auth.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserAccountRepository repository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtService jwtService;
    @InjectMocks private AuthService authService;

    @Test
    void registerCustomer_hashesPasswordAndReturnsJwt() {
        RegisterRequest req = new RegisterRequest("Asha", "asha@gadapa.local", "9848011111", "secret123", Role.CUSTOMER);
        when(repository.existsByEmailIgnoreCase("asha@gadapa.local")).thenReturn(false);
        when(passwordEncoder.encode("secret123")).thenReturn("$2a$10$hashed");
        when(repository.save(any(UserAccount.class))).thenAnswer(inv -> {
            UserAccount u = inv.getArgument(0);
            u.setId(10L);
            return u;
        });
        when(jwtService.generateToken(any(UserAccount.class))).thenReturn("mock.jwt.token");
        when(jwtService.getExpirationMs()).thenReturn(86400000L);

        AuthResponse res = authService.register(req);

        assertEquals("mock.jwt.token", res.token());
        assertEquals(Role.CUSTOMER, res.user().role());
        verify(passwordEncoder).encode("secret123");
    }

    @Test
    void registerAsAdmin_isRejected() {
        RegisterRequest req = new RegisterRequest("Hacker", "h@gadapa.local", "999", "secret123", Role.ADMIN);
        assertThrows(IllegalArgumentException.class, () -> authService.register(req));
        verify(repository, never()).save(any());
    }

    @Test
    void registerDuplicateEmail_throwsConflict() {
        RegisterRequest req = new RegisterRequest("Asha", "asha@gadapa.local", "999", "secret123", Role.CUSTOMER);
        when(repository.existsByEmailIgnoreCase("asha@gadapa.local")).thenReturn(true);
        assertThrows(IllegalStateException.class, () -> authService.register(req));
    }

    @Test
    void loginWrongPassword_throwsBadCredentials() {
        UserAccount user = new UserAccount("Asha", "asha@gadapa.local", "999", "hashed", Role.CUSTOMER);
        when(repository.findByEmailIgnoreCase("asha@gadapa.local")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "hashed")).thenReturn(false);

        assertThrows(BadCredentialsException.class,
                () -> authService.login(new LoginRequest("asha@gadapa.local", "wrong")));
    }

    @Test
    void loginValidCredentials_returnsToken() {
        UserAccount user = new UserAccount("Asha", "asha@gadapa.local", "999", "hashed", Role.AGENT);
        user.setId(2L);
        when(repository.findByEmailIgnoreCase("asha@gadapa.local")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("right", "hashed")).thenReturn(true);
        when(jwtService.generateToken(user)).thenReturn("good.jwt");
        when(jwtService.getExpirationMs()).thenReturn(86400000L);

        AuthResponse res = authService.login(new LoginRequest("asha@gadapa.local", "right"));
        assertEquals("good.jwt", res.token());
        assertEquals("AGENT", res.user().role().name());
    }
}
