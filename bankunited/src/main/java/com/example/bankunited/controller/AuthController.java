package com.example.bankunited.controller;

import com.example.bankunited.dto.LoginRequest;
import com.example.bankunited.dto.LoginResponse;
import com.example.bankunited.dto.LogoutResponse;
import com.example.bankunited.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    @Operation(summary = "Log in with mock credentials")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/sso-login")
    @Operation(summary = "Simulate SSO login")
    public LoginResponse ssoLogin() {
        return authService.ssoLogin();
    }

    @PostMapping("/logout")
    @Operation(summary = "Log out and revoke the current access token")
    @SecurityRequirement(name = "bearerAuth")
    public LogoutResponse logout(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorizationHeader) {
        return authService.logout(authorizationHeader);
    }
}
