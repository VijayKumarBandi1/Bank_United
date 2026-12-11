package com.example.bankunited.service.impl;

import com.example.bankunited.dto.ActivityItem;
import com.example.bankunited.entity.Employee;
import com.example.bankunited.entity.EmployeeActivity;
import com.example.bankunited.entity.User;
import com.example.bankunited.repository.EmployeeActivityRepository;
import com.example.bankunited.repository.ServiceRequestRepository;
import com.example.bankunited.repository.TaskRepository;
import com.example.bankunited.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class DashboardServiceImplTest {
    private UserRepository userRepository;
    private TaskRepository taskRepository;
    private ServiceRequestRepository serviceRequestRepository;
    private EmployeeActivityRepository activityRepository;
    private DashboardServiceImpl dashboardService;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        taskRepository = mock(TaskRepository.class);
        serviceRequestRepository = mock(ServiceRequestRepository.class);
        activityRepository = mock(EmployeeActivityRepository.class);
        dashboardService = new DashboardServiceImpl(
                userRepository, taskRepository, serviceRequestRepository, activityRepository);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("123", null, List.of()));

        User user = mock(User.class);
        Employee employee = mock(Employee.class);
        when(user.getEmployee()).thenReturn(employee);
        when(employee.getId()).thenReturn(1L);
        when(employee.getEmployeeName()).thenReturn("John Smith");
        when(employee.getDepartment()).thenReturn("Retail Banking");
        when(employee.getRole()).thenReturn("Business Analyst");
        when(userRepository.findById(123L)).thenReturn(Optional.of(user));
        when(taskRepository.countByEmployee_Id(1L)).thenReturn(12L);
        when(serviceRequestRepository.countByEmployee_IdAndStatusIgnoreCase(1L, "Pending")).thenReturn(3L);
        EmployeeActivity login = mock(EmployeeActivity.class);
        when(login.getTimestamp()).thenReturn(LocalDateTime.of(2026, 12, 7, 10, 30));
        when(activityRepository.findFirstByEmployee_IdAndDescriptionOrderByTimestampDesc(
                1L, "Logged in successfully")).thenReturn(Optional.of(login));
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void fetchDashboardReturnsDatabaseCounts() {
        var response = dashboardService.getDashboard();

        assertEquals("John Smith", response.employeeName());
        assertEquals(12, response.totalTasks());
        assertEquals(3, response.pendingRequests());
        assertEquals("07-Dec-2026 10:30 AM", response.lastLogin());
    }

    @Test
    void fetchDashboardIncludesDatabaseActivities() {
        EmployeeActivity activity = mock(EmployeeActivity.class);
        when(activity.getDescription()).thenReturn("Profile viewed");
        when(activity.getTimestamp()).thenReturn(LocalDateTime.of(2026, 12, 7, 10, 35));
        when(activityRepository.findTop10ByEmployee_IdOrderByTimestampDesc(1L))
                .thenReturn(List.of(activity));

        List<ActivityItem> activities = dashboardService.getDashboard().recentActivities();

        assertEquals(1, activities.size());
        assertEquals("Profile viewed", activities.get(0).description());
    }
}
