# Kudos System Specification

## 1. Feature Overview

**Purpose:**  
Let employees recognize colleagues with short, positive messages and surface that recognition on a shared dashboard.

**Scope (MVP):**

- Give kudos: Pick a colleague, write a message, submit.
- Public feed: Show recent kudos in reverse chronological order.
- Admin moderation: Administrators can hide or delete inappropriate kudos.

**Out of Scope (MVP):**  
Reactions, replies, editing messages, private kudos, leaderboards, notifications.

---

## 2. Functional Requirements

### User Stories

1. As an employee, I can select a colleague from a list
2. As an employee, I can write a short appreciation message
3. As an employee, I can submit kudos
4. As an employee, I can view recent kudos on the dashboard
5. As an employee, I can see who gave kudos and when
6. As an administrator, I can hide or delete inappropriate kudos messages

### Content Moderation

- Administrators can hide or delete inappropriate kudos messages
- Hidden or deleted kudos must not appear in the public feed
- Moderation actions must be auditable (who and when)

### Acceptance Criteria

- Kudos submissions appear in the feed after submission
- Users cannot send kudos to themselves
- Admins can hide/delete kudos
- Hidden/deleted kudos do not appear in the feed

---

## 3. Authorization Rules

- Only authenticated users can create kudos
- Users can only interact within their organization
- Only administrators can hide or delete kudos
- Non-admin users cannot see moderation controls

---

## 4. Data Model

### Entity: Kudos

| Field | Type | Notes |
|------|------|------|
| id | UUID | Primary key |
| from_user_id | FK | Sender |
| to_user_id | FK | Recipient |
| message | string | Max 500 characters |
| created_at | timestamp | Server generated |
| hidden_at | timestamp | Nullable |
| hidden_by_user_id | FK | Nullable |
| deleted_at | timestamp | Nullable |
| deleted_by_user_id | FK | Nullable |
| reason_for_moderation | string | Nullable |

---

## 5. API Endpoints

| Method | Endpoint | Description |
|--------|---------|------------|
| GET | /api/users | Get user list |
| POST | /api/kudos | Create kudos |
| GET | /api/kudos | Get feed |
| PATCH | /api/kudos/:id/hide | Hide kudos (admin) |
| DELETE | /api/kudos/:id | Delete kudos (admin) |

---

## 6. Validation Rules

- User must be authenticated
- Recipient must exist
- Cannot send kudos to self
- Message must not be empty
- Message max length: 500 characters
- Input must be sanitized
- Only admins can moderate content

---

## 7. UI Components

### Dashboard

- Kudos feed list
- Displays sender, recipient, message, timestamp

### Kudos Form

- User selector (dropdown/search)
- Message input
- Submit button

### Admin Controls

- Hide button
- Delete button
- Confirmation prompt before delete

---

## 8. Admin UI Behavior

- Admin users see moderation buttons
- Hide/Delete removes kudos from feed immediately
- Confirmation required before deletion

---

## 9. Edge Cases

- Spam or repeated submissions
- Inappropriate content
- Duplicate submissions
- Deleted users in feed
- Rapid multiple submissions

---

## 10. Implementation Plan

1. Set up project structure
2. Create database schema
3. Implement API endpoints
4. Build frontend components
5. Connect frontend to backend
6. Add validation logic
7. Implement moderation features
8. Test functionality
9. Prepare for deployment

---

## 11. Testing Strategy

- Unit tests for API endpoints
- Validation tests
- Authorization tests (admin vs user)
- Integration tests for feed and submission
- Manual UI testing

---

## 12. Non-Functional Requirements

- Performance: Efficient queries with indexing
- Security: Authentication and input sanitization
- Scalability: Pagination for feed
- Auditability: Moderation actions tracked