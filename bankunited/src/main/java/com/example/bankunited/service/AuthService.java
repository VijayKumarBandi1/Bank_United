package com.example.bankunited.service;

import com.example.bankunited.dto.LoginRequest;
import com.example.bankunited.dto.LoginResponse;
import com.example.bankunited.dto.LogoutResponse;

public interface AuthService {
    LoginResponse login(LoginRequest request);

    LoginResponse ssoLogin();

    LogoutResponse logout(String authorizationHeader);
}
