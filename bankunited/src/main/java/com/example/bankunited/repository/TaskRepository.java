package com.example.bankunited.repository;

import com.example.bankunited.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long> {
    long countByEmployee_Id(Long employeeId);
}
