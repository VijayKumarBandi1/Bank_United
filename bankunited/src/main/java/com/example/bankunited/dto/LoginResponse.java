package com.example.bankunited.dto;

public record LoginResponse(
        String status,
        String userId,
        String role,
        String employeeName,
        String accessToken,
        String tokenType,
        long expiresIn,
        String message) {
}
