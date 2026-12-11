package com.example.bankunited.service.impl;

import com.example.bankunited.dto.ProfileResponse;
import com.example.bankunited.dto.UpdateProfileRequest;
import com.example.bankunited.entity.Employee;
import com.example.bankunited.entity.EmployeeActivity;
import com.example.bankunited.entity.User;
import com.example.bankunited.exception.ResourceNotFoundException;
import com.example.bankunited.repository.EmployeeActivityRepository;
import com.example.bankunited.repository.EmployeeRepository;
import com.example.bankunited.repository.UserRepository;
import com.example.bankunited.service.ProfileService;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@Transactional(readOnly = true)
public class ProfileServiceImpl implements ProfileService {
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final EmployeeActivityRepository activityRepository;

    public ProfileServiceImpl(
            UserRepository userRepository,
            EmployeeRepository employeeRepository,
            EmployeeActivityRepository activityRepository) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.activityRepository = activityRepository;
    }

    @Override
    public ProfileResponse getProfile() {
        User user = currentUser();
        return toResponse(user, user.getEmployee());
    }

    @Override
    @Transactional
    public ProfileResponse updateProfile(UpdateProfileRequest request) {
        User user = currentUser();
        Employee employee = user.getEmployee();
        employee.setEmployeeName(request.employeeName());
        employee.setEmail(request.email());
        if (request.phone() != null) {
            employee.setPhone(request.phone());
        }
        employee.setDepartment(request.department());
        employee.setRole(request.role());
        employee.setOfficeLocation(request.officeLocation());
        employee.setManager(request.manager());
        Employee updatedEmployee = employeeRepository.save(employee);

        EmployeeActivity activity = new EmployeeActivity();
        activity.setEmployee(updatedEmployee);
        activity.setDescription("Profile updated");
        activity.setTimestamp(LocalDateTime.now());
        activityRepository.save(activity);
        return toResponse(user, updatedEmployee);
    }

    private User currentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            throw new ResourceNotFoundException("Authenticated user not found");
        }
        try {
            return userRepository.findById(Long.parseLong(authentication.getName()))
                    .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        } catch (NumberFormatException exception) {
            throw new ResourceNotFoundException("Employee not found");
        }
    }

    private ProfileResponse toResponse(User user, Employee employee) {
        return new ProfileResponse(
                user.getId().toString(),
                employee.getEmployeeId(),
                employee.getEmployeeName(),
                employee.getEmail(),
                employee.getPhone(),
                employee.getDepartment(),
                employee.getRole(),
                employee.getOfficeLocation(),
                employee.getManager());
    }
}
