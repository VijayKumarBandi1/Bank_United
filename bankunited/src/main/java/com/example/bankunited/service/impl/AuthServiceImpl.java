package com.example.bankunited.service.impl;

import com.example.bankunited.dto.LoginRequest;
import com.example.bankunited.dto.LoginResponse;
import com.example.bankunited.dto.LogoutResponse;
import com.example.bankunited.entity.EmployeeActivity;
import com.example.bankunited.entity.User;
import com.example.bankunited.exception.InvalidCredentialsException;
import com.example.bankunited.repository.EmployeeActivityRepository;
import com.example.bankunited.repository.UserRepository;
import com.example.bankunited.security.JwtService;
import com.example.bankunited.security.TokenBlacklist;
import com.example.bankunited.service.AuthService;
import io.jsonwebtoken.JwtException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class AuthServiceImpl implements AuthService {
    private static final String DEMO_USERNAME = "user1";
    private static final String SSO_LOGOUT_URL =
            "http://localhost:9000/v2/logout?client_id=portal-ui&returnTo=http://localhost:3000/login";

    private final UserRepository userRepository;
    private final EmployeeActivityRepository activityRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final TokenBlacklist tokenBlacklist;

    public AuthServiceImpl(
            UserRepository userRepository,
            EmployeeActivityRepository activityRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            TokenBlacklist tokenBlacklist) {
        this.userRepository = userRepository;
        this.activityRepository = activityRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.tokenBlacklist = tokenBlacklist;
    }

    @Override
    @Transactional
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.username())
                .filter(User::isEnabled)
                .filter(candidate -> passwordEncoder.matches(request.password(), candidate.getPassword()))
                .orElseThrow(() -> new InvalidCredentialsException("Invalid username or password"));
        recordActivity(user, "Logged in successfully");
        return createLoginResponse(user, "Login successful");
    }

    @Override
    @Transactional
    public LoginResponse ssoLogin() {
        User user = userRepository.findByUsername(DEMO_USERNAME)
                .filter(User::isEnabled)
                .orElseThrow(() -> new InvalidCredentialsException("Mock SSO user is unavailable"));
        recordActivity(user, "Logged in successfully");
        return createLoginResponse(user, "Login successful");
    }

    @Override
    public LogoutResponse logout(String authorizationHeader) {
        String token = extractBearerToken(authorizationHeader);
        try {
            jwtService.validateToken(token);
        } catch (JwtException | IllegalArgumentException exception) {
            throw new InvalidCredentialsException("Invalid or expired authentication token");
        }
        if (tokenBlacklist.isRevoked(token)) {
            throw new InvalidCredentialsException("Token has been revoked");
        }
        tokenBlacklist.revoke(token);
        return new LogoutResponse("success", SSO_LOGOUT_URL);
    }

    private LoginResponse createLoginResponse(User user, String message) {
        String userId = user.getId().toString();
        String token = jwtService.generateToken(userId, user.getRole());
        return new LoginResponse(
                "success",
                userId,
                user.getRole(),
                user.getEmployee().getEmployeeName(),
                token,
                "Bearer",
                jwtService.getExpirationSeconds(),
                message);
    }

    private void recordActivity(User user, String description) {
        EmployeeActivity activity = new EmployeeActivity();
        activity.setEmployee(user.getEmployee());
        activity.setDescription(description);
        activity.setTimestamp(LocalDateTime.now());
        activityRepository.save(activity);
    }

    private String extractBearerToken(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")
                || authorizationHeader.substring("Bearer ".length()).isBlank()) {
            throw new InvalidCredentialsException("A valid Bearer token is required");
        }
        return authorizationHeader.substring("Bearer ".length()).trim();
    }
}
