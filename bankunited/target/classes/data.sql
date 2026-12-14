INSERT INTO employees
    (id, employee_id, employee_name, email, phone, department, role, office_location, manager)
SELECT 1, 'EMP-1001', 'John Smith', 'john.smith@bankunited.example', '+1 305-555-0142',
       'Retail Banking', 'Business Analyst', 'Miami Lakes HQ - Floor 4', 'Sarah Johnson'
WHERE NOT EXISTS (SELECT 1 FROM employees WHERE employee_id = 'EMP-1001');

INSERT INTO portal_users (id, username, password, employee_id, role, enabled)
SELECT 123, 'user1', '{noop}test123',
       (SELECT id FROM employees WHERE employee_id = 'EMP-1001'), 'User', TRUE
WHERE NOT EXISTS (SELECT 1 FROM portal_users WHERE username = 'user1');

INSERT INTO employee_tasks (employee_id, task_name, status, created_at)
SELECT e.id, seed.task_name, seed.status, TIMESTAMP '2026-12-07 09:00:00'
FROM employees e
CROSS JOIN (
    SELECT 'Review branch performance' AS task_name, 'Pending' AS status
    UNION ALL SELECT 'Prepare weekly report', 'Pending'
    UNION ALL SELECT 'Update customer journey map', 'In Progress'
    UNION ALL SELECT 'Review loan applications', 'Completed'
    UNION ALL SELECT 'Analyze deposit trends', 'Pending'
    UNION ALL SELECT 'Reconcile daily transactions', 'Completed'
    UNION ALL SELECT 'Document process changes', 'Pending'
    UNION ALL SELECT 'Attend compliance briefing', 'Completed'
    UNION ALL SELECT 'Validate service metrics', 'In Progress'
    UNION ALL SELECT 'Coordinate branch feedback', 'Pending'
    UNION ALL SELECT 'Review audit observations', 'Completed'
    UNION ALL SELECT 'Update operations dashboard', 'Pending'
) seed
WHERE e.employee_id = 'EMP-1001'
  AND NOT EXISTS (
      SELECT 1 FROM employee_tasks t
      WHERE t.employee_id = e.id AND t.task_name = seed.task_name
  );

INSERT INTO service_requests (employee_id, request_title, status, created_at)
SELECT e.id, seed.request_title, 'Pending', TIMESTAMP '2026-12-07 09:15:00'
FROM employees e
CROSS JOIN (
    SELECT 'Access to analytics workspace' AS request_title
    UNION ALL SELECT 'Branch report export'
    UNION ALL SELECT 'Office equipment request'
) seed
WHERE e.employee_id = 'EMP-1001'
  AND NOT EXISTS (
      SELECT 1 FROM service_requests r
      WHERE r.employee_id = e.id AND r.request_title = seed.request_title
  );

INSERT INTO employee_activities (employee_id, description, activity_timestamp)
SELECT e.id, seed.description, seed.activity_timestamp
FROM employees e
CROSS JOIN (
    SELECT 'Logged in successfully' AS description, TIMESTAMP '2026-12-07 10:30:00' AS activity_timestamp
    UNION ALL SELECT 'Profile viewed', TIMESTAMP '2026-12-07 10:35:00'
    UNION ALL SELECT 'Task assigned', TIMESTAMP '2026-12-07 10:40:00'
    UNION ALL SELECT 'Profile updated', TIMESTAMP '2026-12-07 10:45:00'
) seed
WHERE e.employee_id = 'EMP-1001'
  AND NOT EXISTS (
      SELECT 1 FROM employee_activities a
      WHERE a.employee_id = e.id
        AND a.description = seed.description
        AND a.activity_timestamp = seed.activity_timestamp
  );
