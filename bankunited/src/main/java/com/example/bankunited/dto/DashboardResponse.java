package com.example.bankunited.dto;

import java.util.List;

public record DashboardResponse(
        String employeeName,
        String department,
        String role,
        String lastLogin,
        int totalTasks,
        int pendingRequests,
        List<ActivityItem> recentActivities) {
}
