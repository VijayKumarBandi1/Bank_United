# BankUnited Employee Operations Portal API Examples

Base URL: `http://localhost:8080`

For protected endpoints, send this header:

```http
Authorization: Bearer <accessToken>
```

Replace `<accessToken>` with the token returned by Login or Mock SSO Login.

## 1. Login

**POST** `/api/v1/auth/login`

Request:

```json
{
  "username": "user1",
  "password": "test123"
}
```

Success response — HTTP 200:

```json
{
  "status": "success",
  "userId": "123",
  "role": "User",
  "employeeName": "John Smith",
  "accessToken": "<generated-jwt>",
  "tokenType": "Bearer",
  "expiresIn": 900,
  "message": "Login successful"
}
```

Invalid credentials — HTTP 401:

```json
{
  "timestamp": "2026-12-10T03:45:37.452Z",
  "status": 401,
  "error": "Unauthorized",
  "message": "Invalid username or password",
  "path": "/api/v1/auth/login",
  "fieldErrors": {}
}
```

## 2. Dashboard

**GET** `/api/v1/dashboard`

Authentication: Bearer token required.

Success response — HTTP 200:

```json
{
  "employeeName": "John Smith",
  "department": "Retail Banking",
  "role": "Business Analyst",
  "lastLogin": "10-Dec-2026 09:15 AM",
  "totalTasks": 12,
  "pendingRequests": 3,
  "recentActivities": [
    {
      "description": "Logged in successfully",
      "timestamp": "10-Dec-2026 09:15 AM"
    },
    {
      "description": "Profile updated",
      "timestamp": "07-Dec-2026 10:45 AM"
    },
    {
      "description": "Task assigned",
      "timestamp": "07-Dec-2026 10:40 AM"
    },
    {
      "description": "Profile viewed",
      "timestamp": "07-Dec-2026 10:35 AM"
    },
    {
      "description": "Logged in successfully",
      "timestamp": "07-Dec-2026 10:30 AM"
    }
  ]
}
```

Activity and last-login timestamps depend on data recorded in the database.

## 3. Get Employee Profile

**GET** `/api/v1/profile`

Authentication: Bearer token required.

Success response — HTTP 200:

```json
{
  "userId": "123",
  "employeeId": "EMP-1001",
  "employeeName": "John Smith",
  "email": "john.smith@bankunited.example",
  "phone": "+1 305-555-0142",
  "department": "Retail Banking",
  "role": "Business Analyst",
  "officeLocation": "Miami Lakes HQ - Floor 4",
  "manager": "Sarah Johnson"
}
```

## 4. Update Employee Profile

**PUT** `/api/v1/profile`

Authentication: Bearer token required.

Request:

```json
{
  "employeeName": "John A. Smith",
  "email": "john.smith@bankunited.example",
  "phone": "+1 305-555-0142",
  "department": "Retail Banking",
  "role": "Business Analyst",
  "officeLocation": "Miami Lakes HQ - Floor 4",
  "manager": "Sarah Johnson"
}
```

All fields except `phone` are required. `employeeId` is deliberately not included in the request; it remains unchanged and unique.

Success response — HTTP 200:

```json
{
  "userId": "123",
  "employeeId": "EMP-1001",
  "employeeName": "John A. Smith",
  "email": "john.smith@bankunited.example",
  "phone": "+1 305-555-0142",
  "department": "Retail Banking",
  "role": "Business Analyst",
  "officeLocation": "Miami Lakes HQ - Floor 4",
  "manager": "Sarah Johnson"
}
```

Validation error — HTTP 400:

```json
{
  "timestamp": "2026-12-10T03:45:37.452Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Request validation failed",
  "path": "/api/v1/profile",
  "fieldErrors": {
    "email": "Email must be valid"
  }
}
```

## 5. Mock SSO Login

**POST** `/api/v1/auth/sso-login`

No request body required. This endpoint simulates SSO for the seeded demo user.

Success response — HTTP 200:

```json
{
  "status": "success",
  "userId": "123",
  "role": "User",
  "employeeName": "John Smith",
  "accessToken": "<generated-jwt>",
  "tokenType": "Bearer",
  "expiresIn": 900,
  "message": "Login successful"
}
```

## 6. Logout

**POST** `/api/v1/auth/logout`

Authentication: Bearer token required. The current JWT is revoked.

Success response — HTTP 200:

```json
{
  "status": "success",
  "ssoLogoutUrl": "http://localhost:9000/v2/logout?client_id=portal-ui&returnTo=http://localhost:3000/login"
}
```

After logout, the revoked token must not be used for protected endpoints.

## Shared Authentication Error

Missing, invalid, expired, or revoked token — HTTP 401:

```json
{
  "timestamp": "2026-12-10T03:45:37.452Z",
  "status": 401,
  "error": "Unauthorized",
  "message": "Authentication is required",
  "path": "/api/v1/dashboard",
  "fieldErrors": {}
}
```
