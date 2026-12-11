package com.example.bankunited.repository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;

import javax.sql.DataSource;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DataJpaTest
class SeedDataRepositoryTest {
    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private ServiceRequestRepository serviceRequestRepository;

    @Autowired
    private EmployeeActivityRepository activityRepository;

    @Autowired
    private DataSource dataSource;

    @Test
    void initializesDatabaseWithIdempotentSeedRecords() {
        var employee = employeeRepository.findByEmployeeId("EMP-1001").orElseThrow();
        var user = userRepository.findByUsername("user1").orElseThrow();

        assertEquals("John Smith", employee.getEmployeeName());
        assertEquals(employee.getId(), user.getEmployee().getId());
        assertEquals("{noop}test123", user.getPassword());
        assertEquals(12L, taskRepository.countByEmployee_Id(employee.getId()));
        assertEquals(3L, serviceRequestRepository.countByEmployee_IdAndStatusIgnoreCase(
                employee.getId(), "Pending"));
        assertEquals(4, activityRepository.findTop10ByEmployee_IdOrderByTimestampDesc(employee.getId()).size());
        assertTrue(user.isEnabled());
    }

    @Test
    void seedScriptCanRunAgainWithoutCreatingDuplicates() {
        new ResourceDatabasePopulator(new ClassPathResource("data.sql")).execute(dataSource);

        assertEquals(1, employeeRepository.count());
        assertEquals(1, userRepository.count());
        assertEquals(12, taskRepository.count());
        assertEquals(3, serviceRequestRepository.count());
        assertEquals(4, activityRepository.count());
    }
}
