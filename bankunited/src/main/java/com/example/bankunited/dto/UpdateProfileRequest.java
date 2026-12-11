package com.example.bankunited.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record UpdateProfileRequest(
        @NotBlank(message = "Employee name is required")
        String employeeName,
        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        String email,
        @Pattern(regexp = "^\\+?[0-9][0-9 -]{7,19}$", message = "Phone must be a valid phone number")
        String phone,
        @NotBlank(message = "Department is required")
        String department,
        @NotBlank(message = "Role is required")
        String role,
        @NotBlank(message = "Office location is required")
        String officeLocation,
        @NotBlank(message = "Manager is required")
        String manager) {
}
