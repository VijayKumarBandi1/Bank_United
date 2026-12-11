package com.example.bankunited.service.impl;

import com.example.bankunited.dto.UpdateProfileRequest;
import com.example.bankunited.entity.Employee;
import com.example.bankunited.entity.User;
import com.example.bankunited.repository.EmployeeActivityRepository;
import com.example.bankunited.repository.EmployeeRepository;
import com.example.bankunited.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ProfileServiceImplTest {
    private User user;
    private Employee employee;
    private EmployeeRepository employeeRepository;
    private EmployeeActivityRepository activityRepository;
    private ProfileServiceImpl profileService;

    @BeforeEach
    void setUp() {
        UserRepository userRepository = mock(UserRepository.class);
        employeeRepository = mock(EmployeeRepository.class);
        activityRepository = mock(EmployeeActivityRepository.class);
        profileService = new ProfileServiceImpl(userRepository, employeeRepository, activityRepository);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("123", null, List.of()));

        user = mock(User.class);
        employee = new Employee();
        employee.setEmployeeId("EMP-1001");
        employee.setEmployeeName("John Smith");
        employee.setEmail("john.smith@bankunited.example");
        employee.setPhone("+1 305-555-0142");
        employee.setDepartment("Retail Banking");
        employee.setRole("Business Analyst");
        employee.setOfficeLocation("Miami Lakes HQ - Floor 4");
        employee.setManager("Sarah Johnson");
        when(user.getId()).thenReturn(123L);
        when(user.getEmployee()).thenReturn(employee);
        when(userRepository.findById(123L)).thenReturn(Optional.of(user));
        when(employeeRepository.save(any(Employee.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(activityRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void fetchProfileReturnsEmployee() {
        var response = profileService.getProfile();

        assertEquals("EMP-1001", response.employeeId());
        assertEquals("John Smith", response.employeeName());
        assertEquals("Sarah Johnson", response.manager());
    }

    @Test
    void updateProfileChangesContactFieldsAndPreservesEmployeeFields() {
        var response = profileService.updateProfile(new UpdateProfileRequest(
                "John A. Smith",
                "new.email@bankunited.example",
                "+1 305-555-0199",
                "Commercial Banking",
                "Senior Analyst",
                "Miami Lakes HQ - Floor 5",
                "Alex Johnson"));

        assertEquals("new.email@bankunited.example", employee.getEmail());
        assertEquals("+1 305-555-0199", employee.getPhone());
        assertEquals("Commercial Banking", employee.getDepartment());
        assertEquals("Senior Analyst", employee.getRole());
        assertEquals("Miami Lakes HQ - Floor 5", employee.getOfficeLocation());
        assertEquals("John A. Smith", employee.getEmployeeName());
        assertEquals("Alex Johnson", employee.getManager());
        assertEquals("EMP-1001", response.employeeId());
        assertEquals("John A. Smith", response.employeeName());
        assertEquals("Alex Johnson", response.manager());
    }

    @Test
    void updateProfilePreservesPhoneWhenOptionalPhoneIsOmitted() {
        profileService.updateProfile(new UpdateProfileRequest(
                "John Smith",
                "new.email@bankunited.example",
                null,
                "Retail Banking",
                "Business Analyst",
                "Miami Lakes HQ - Floor 5",
                "Sarah Johnson"));

        assertEquals("+1 305-555-0142", employee.getPhone());
    }
}
