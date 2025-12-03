# EduCompete Backend API Documentation

Complete API reference for the EduCompete backend.

## Base URL
```
http://localhost:5000/api
```

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 🔐 Authentication Endpoints

### Register User
**POST** `/auth/register`

Register a new user (TEAM_LEAD, TEAM_MEMBER, EVALUATOR, ADMIN).

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "1234567890",
  "role": "TEAM_LEAD"
}
```

**For Evaluator:**
```json
{
  "name": "Jane Evaluator",
  "email": "jane@example.com",
  "password": "password123",
  "phone": "1234567890",
  "role": "EVALUATOR",
  "address": "123 Main St",
  "qualification": "PhD in Education",
  "experience": "10 years"
}
```

**For Admin:**
```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "password123",
  "phone": "1234567890",
  "role": "ADMIN",
  "secretKey": "your_admin_secret_key"
}
```

**Response:** `201 Created`
```json
{
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": { ... }
}
```

---

### Login
**POST** `/auth/login`

Login user and get JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": { ... }
}
```

---

### Forgot Password
**POST** `/auth/forgot-password`

Request password reset email.

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response:** `200 OK`
```json
{
  "message": "If user exists, reset link will be sent to email"
}
```

---

### Reset Password
**POST** `/auth/reset-password`

Reset password with token.

**Request Body:**
```json
{
  "token": "reset_token_from_email",
  "password": "newpassword123"
}
```

**Response:** `200 OK`
```json
{
  "message": "Password reset successfully"
}
```

---

## 👥 Team Endpoints

### Create Team
**POST** `/teams`  
**Auth:** Required (TEAM_LEAD only)

Create a new team.

**Request Body:**
```json
{
  "teamName": "Team Alpha"
}
```

**Response:** `201 Created`
```json
{
  "message": "Team created successfully",
  "team": { ... }
}
```

---

### Get All Teams
**GET** `/teams`  
**Auth:** Required

- **Admin:** Sees all teams
- **Users:** See only their own team

**Response:** `200 OK`
```json
{
  "teams": [ ... ]
}
```

---

### Get Team by ID
**GET** `/teams/:id`  
**Auth:** Required

Get specific team details.

**Response:** `200 OK`
```json
{
  "team": {
    "_id": "...",
    "teamName": "Team Alpha",
    "teamLead": { "name": "...", "email": "..." },
    "members": [ ... ],
    "videoLink": "...",
    "topic": "...",
    "learningOutcomes": "...",
    "description": "...",
    "status": "draft",
    "assignedEvaluators": [ ... ],
    "averageScore": 85.5
  }
}
```

---

### Update Team
**PUT** `/teams/:id`  
**Auth:** Required (TEAM_LEAD only)

Update team information.

**Request Body:**
```json
{
  "teamName": "Updated Team Name",
  "videoLink": "https://youtube.com/watch?v=...",
  "topic": "Project Topic",
  "learningOutcomes": "Learning outcomes here",
  "description": "Project description"
}
```

**Response:** `200 OK`
```json
{
  "message": "Team updated successfully",
  "team": { ... }
}
```

---

### Submit Team
**PUT** `/teams/:id/submit`  
**Auth:** Required (TEAM_LEAD only)

Submit team (change status to "submitted").

**Request Body:**
```json
{
  "videoLink": "https://youtube.com/watch?v=...",
  "topic": "Project Topic",
  "learningOutcomes": "Learning outcomes here",
  "description": "Project description"
}
```

**Response:** `200 OK`
```json
{
  "message": "Team submitted successfully",
  "team": { ... }
}
```

---

### Invite Team Member
**POST** `/teams/:id/invite`  
**Auth:** Required (TEAM_LEAD only)

Invite a member to join the team.

**Request Body:**
```json
{
  "email": "member@example.com",
  "name": "Member Name"
}
```

**Response:** `200 OK`
```json
{
  "message": "Member invited successfully",
  "member": { ... }
}
```

---

## 👨‍🏫 Evaluator Endpoints

### Get All Evaluators
**GET** `/evaluators`  
**Auth:** Required (ADMIN only)

Get list of all evaluators.

**Response:** `200 OK`
```json
{
  "evaluators": [ ... ]
}
```

---

### Approve Evaluator
**PUT** `/evaluators/:id/approve`  
**Auth:** Required (ADMIN only)

Approve an evaluator account.

**Response:** `200 OK`
```json
{
  "message": "Evaluator approved successfully",
  "evaluator": { ... }
}
```

---

### Get Assigned Teams
**GET** `/evaluators/assigned-teams`  
**Auth:** Required (EVALUATOR only)

Get teams assigned to the logged-in evaluator.

**Response:** `200 OK`
```json
{
  "teams": [ ... ]
}
```

---

## 📝 Evaluation Endpoints

### Submit Evaluation
**POST** `/evaluations/:teamId`  
**Auth:** Required (EVALUATOR only)

Submit evaluation for a team.

**Request Body:**
```json
{
  "score": 85,
  "comments": "Great work! Well done."
}
```

**Response:** `200 OK`
```json
{
  "message": "Evaluation submitted successfully"
}
```

---

### Get Team Evaluations
**GET** `/evaluations/team/:teamId`  
**Auth:** Required

Get all evaluations for a specific team.

**Response:** `200 OK`
```json
{
  "evaluations": [ ... ],
  "averageScore": 85.5
}
```

---

### Get Evaluator Evaluations
**GET** `/evaluations/evaluator/:id`  
**Auth:** Required

Get all evaluations submitted by an evaluator.

**Response:** `200 OK`
```json
{
  "evaluations": [ ... ]
}
```

---

## 💬 Chat Endpoints

### Send Message
**POST** `/chats`  
**Auth:** Required

Send a message (Team ↔ Admin only).

**Request Body:**
```json
{
  "receiver": "user_id_here",
  "message": "Hello, I need help with..."
}
```

**Response:** `201 Created`
```json
{
  "message": "Message sent successfully",
  "chat": { ... }
}
```

---

### Get Team Chats
**GET** `/chats/team/:teamId`  
**Auth:** Required

Get all chat messages for a team.

**Response:** `200 OK`
```json
{
  "chats": [ ... ]
}
```

---

### Get Admin Chats
**GET** `/chats/admin`  
**Auth:** Required (ADMIN only)

Get all chats for admin.

**Response:** `200 OK`
```json
{
  "chats": [ ... ]
}
```

---

## 🏆 Leaderboard Endpoint

### Get Leaderboard
**GET** `/leaderboard`  
**Auth:** Not required (Public)

Get leaderboard sorted by average score.

**Response:** `200 OK`
```json
{
  "leaderboard": [
    {
      "teamName": "Team Alpha",
      "averageScore": 95.5,
      "rank": 1,
      "evaluationCount": 3
    },
    ...
  ],
  "totalTeams": 10
}
```

---

## 🔧 Admin Endpoints

### Assign Evaluators
**POST** `/admin/assign-evaluators`  
**Auth:** Required (ADMIN only)

Auto-assign exactly 3 evaluators to each team.

**Response:** `200 OK`
```json
{
  "message": "Evaluators assigned successfully",
  "assignments": [ ... ],
  "totalTeamsProcessed": 5
}
```

---

### Publish Results
**POST** `/admin/publish-results`  
**Auth:** Required (ADMIN only)

Publish results and calculate rankings.

**Response:** `200 OK`
```json
{
  "message": "Results published successfully",
  "leaderboard": [ ... ],
  "totalTeams": 10
}
```

---

### Get Dashboard Stats
**GET** `/admin/dashboard`  
**Auth:** Required (ADMIN only)

Get admin dashboard statistics.

**Response:** `200 OK`
```json
{
  "teams": {
    "total": 10,
    "submitted": 8,
    "draft": 2
  },
  "evaluators": {
    "total": 15,
    "approved": 12,
    "pending": 3
  },
  "evaluations": {
    "total": 24
  },
  "assignments": {
    "teamsWithFullEvaluators": 8
  }
}
```

---

## 📊 Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## 🔒 Role-Based Access

- **TEAM_LEAD**: Create teams, invite members, submit videos
- **TEAM_MEMBER**: View team info, participate
- **EVALUATOR**: Evaluate assigned teams (after approval)
- **ADMIN**: Full access to all features

---

## 📝 Notes

1. All dates are in ISO 8601 format
2. Scores are integers from 0-100
3. Team names must be unique
4. Max 5 members per team (1 lead + 4 members)
5. Each team gets exactly 3 evaluators
6. Average score calculated from all evaluations
7. Evaluators must be approved before they can evaluate

