package com.example.bankunited.service.impl;

import com.example.bankunited.dto.ActivityItem;
import com.example.bankunited.dto.DashboardResponse;
import com.example.bankunited.entity.EmployeeActivity;
import com.example.bankunited.entity.User;
import com.example.bankunited.exception.ResourceNotFoundException;
import com.example.bankunited.repository.EmployeeActivityRepository;
import com.example.bankunited.repository.ServiceRequestRepository;
import com.example.bankunited.repository.TaskRepository;
import com.example.bankunited.repository.UserRepository;
import com.example.bankunited.service.DashboardService;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

@Service
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {
    private static final String LOGIN_ACTIVITY = "Logged in successfully";
    private static final DateTimeFormatter TIMESTAMP_FORMAT =
            DateTimeFormatter.ofPattern("dd-MMM-yyyy hh:mm a", Locale.US);

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final ServiceRequestRepository serviceRequestRepository;
    private final EmployeeActivityRepository activityRepository;

    public DashboardServiceImpl(
            UserRepository userRepository,
            TaskRepository taskRepository,
            ServiceRequestRepository serviceRequestRepository,
            EmployeeActivityRepository activityRepository) {
        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
        this.serviceRequestRepository = serviceRequestRepository;
        this.activityRepository = activityRepository;
    }

    @Override
    public DashboardResponse getDashboard() {
        User user = currentUser();
        Long employeeId = user.getEmployee().getId();
        String lastLogin = activityRepository
                .findFirstByEmployee_IdAndDescriptionOrderByTimestampDesc(employeeId, LOGIN_ACTIVITY)
                .map(EmployeeActivity::getTimestamp)
                .map(TIMESTAMP_FORMAT::format)
                .orElse("");
        List<ActivityItem> activities = activityRepository
                .findTop10ByEmployee_IdOrderByTimestampDesc(employeeId)
                .stream()
                .map(activity -> new ActivityItem(
                        activity.getDescription(),
                        TIMESTAMP_FORMAT.format(activity.getTimestamp())))
                .toList();
        return new DashboardResponse(
                user.getEmployee().getEmployeeName(),
                user.getEmployee().getDepartment(),
                user.getEmployee().getRole(),
                lastLogin,
                Math.toIntExact(taskRepository.countByEmployee_Id(employeeId)),
                Math.toIntExact(serviceRequestRepository.countByEmployee_IdAndStatusIgnoreCase(
                        employeeId, "Pending")),
                activities);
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
}
