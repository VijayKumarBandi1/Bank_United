package com.example.bankunited.repository;

import com.example.bankunited.entity.ServiceRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long> {
    long countByEmployee_IdAndStatusIgnoreCase(Long employeeId, String status);
}
