package com.example.bankunited.repository;

import com.example.bankunited.entity.EmployeeActivity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmployeeActivityRepository extends JpaRepository<EmployeeActivity, Long> {
    List<EmployeeActivity> findTop10ByEmployee_IdOrderByTimestampDesc(Long employeeId);

    Optional<EmployeeActivity> findFirstByEmployee_IdAndDescriptionOrderByTimestampDesc(
            Long employeeId, String description);
}
