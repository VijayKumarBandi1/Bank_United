package com.example.bankunited.service.impl;

import com.example.bankunited.dto.LoginRequest;
import com.example.bankunited.dto.LoginResponse;
import com.example.bankunited.entity.Employee;
import com.example.bankunited.entity.User;
import com.example.bankunited.exception.InvalidCredentialsException;
import com.example.bankunited.repository.EmployeeActivityRepository;
import com.example.bankunited.repository.UserRepository;
import com.example.bankunited.security.JwtService;
import com.example.bankunited.security.TokenBlacklist;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AuthServiceImplTest {
    private UserRepository userRepository;
    private PasswordEncoder passwordEncoder;
    private TokenBlacklist tokenBlacklist;
    private AuthServiceImpl authService;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        EmployeeActivityRepository activityRepository = mock(EmployeeActivityRepository.class);
        passwordEncoder = mock(PasswordEncoder.class);
        tokenBlacklist = new TokenBlacklist();
        authService = new AuthServiceImpl(
                userRepository,
                activityRepository,
                passwordEncoder,
                new JwtService(testSecret(), 900_000),
                tokenBlacklist);

        User user = mock(User.class);
        Employee employee = mock(Employee.class);
        when(user.getId()).thenReturn(123L);
        when(user.getRole()).thenReturn("User");
        when(user.getEmployee()).thenReturn(employee);
        when(employee.getEmployeeName()).thenReturn("John Smith");
        when(userRepository.findByUsername("user1")).thenReturn(Optional.of(user));
        when(user.isEnabled()).thenReturn(true);
        when(user.getPassword()).thenReturn("{noop}test123");
        when(passwordEncoder.matches("test123", "{noop}test123")).thenReturn(true);
        when(activityRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void loginReturnsTokenForValidCredentials() {
        LoginResponse response = authService.login(new LoginRequest("user1", "test123"));

        assertEquals("123", response.userId());
        assertEquals("Bearer", response.tokenType());
        assertEquals(900, response.expiresIn());
        assertEquals("John Smith", response.employeeName());
    }

    @Test
    void loginRejectsInvalidUsername() {
        when(userRepository.findByUsername("invalid")).thenReturn(Optional.empty());

        assertThrows(InvalidCredentialsException.class,
                () -> authService.login(new LoginRequest("invalid", "test123")));
    }

    @Test
    void loginRejectsInvalidPassword() {
        when(passwordEncoder.matches("invalid", "{noop}test123")).thenReturn(false);

        assertThrows(InvalidCredentialsException.class,
                () -> authService.login(new LoginRequest("user1", "invalid")));
    }

    @Test
    void logoutRevokesTokenAndRejectsItOnSecondLogout() {
        String token = authService.login(new LoginRequest("user1", "test123")).accessToken();

        assertEquals("success", authService.logout("Bearer " + token).status());
        assertTrue(tokenBlacklist.isRevoked(token));
        assertThrows(InvalidCredentialsException.class,
                () -> authService.logout("Bearer " + token));
    }

    private static String testSecret() {
        return "dGVzdC1zZWNyZXQta2V5LXRlc3Qtc2VjcmV0LWtleS0zMg==";
    }
}
