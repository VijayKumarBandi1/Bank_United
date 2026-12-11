package com.example.bankunited.dto;

public record ProfileResponse(
        String userId,
        String employeeId,
        String employeeName,
        String email,
        String phone,
        String department,
        String role,
        String officeLocation,
        String manager) {
}
