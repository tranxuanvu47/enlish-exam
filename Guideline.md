# English Exam Platform - Walkthrough

## Overview

This project is a full-stack web application designed for creating and taking English proficiency exams (TOEIC/IELTS style). It features a **NestJS** backend and an **Angular** frontend.

## Features Implemented

- **Authentication**: JWT-based login for Teachers and Students.
- **Exam Management**: Teachers can create exams with Sections and Questions (MCQ, etc.).
- **Visual Editor**: "Hole-punching" editor allowing teachers to define answers directly on PDF uploads.
- **Exam Taking**: Students can take exams with real-time progress, audio recording for speaking parts, and auto-grading.
- **Auto-grading**: Backend automatically grades MCQs and Text blanks.

## Tech Stack

- **Backend**: NestJS, Prisma, PostgreSQL, MinIO (S3 compatible storage).
- **Frontend**: Angular 17, Angular Material, Tailwind CSS, PDF.js, MediaRecorder API.

## Setup Instructions

### Prerequisites

- Node.js v20+
- Docker & Docker Compose
- PostgreSQL Client (optional)

### 1. Infrastructure (Database & Storage)

Start the required services using Docker:

```bash
cd docker
docker-compose up -d
```

This starts PostgreSQL on port `5432` and MinIO on port `9000`.

### 2. Backend Setup

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npx prisma db seed  # Populates initial users and sample exam
npm run start:dev
```

- **API URL**: `http://localhost:3000`
- **Swagger Docs**: (Not enabled by default, but endpoints available at `/api`)

### 3. Frontend Setup

```bash
cd frontend
npm install
ng serve
```

- **App URL**: `http://localhost:4200`

## accounts

The seed script creates two default users:

| Role    | Email              | Password      |
| ------- | ------------------ | ------------- |
| Teacher | `teacher@test.com` | `password123` |
| Student | `student@test.com` | `password123` |

## core Workflows

### Teacher Workflow

1. Log in as Teacher.
2. Go to **Dashboard** -> **Create Exam**.
3. Enter details (Title, Type).
4. Use the **Exam Builder** to add Sections/Questions or upload a PDF to add interactive fields.
5. **Publish** the exam.

### Student Workflow

1. Log in as Student.
2. Navigate to available exams (via URL `/exam/take/:id` for now).
3. Complete the questions (MCQ selection, Audio recording).
4. Click **Submit**.
5. View results (scores are calculated immediately for auto-gradable parts).

## Project Structure

- `backend/src`: NestJS source code.
  - `auth`: Authentication logic.
  - `exams`: Exam CRUD, Submissions, Grading logic.
  - `prisma`: Database schema and seed script.
- `frontend/src/app`: Angular source code.
  - `core/layouts`: App shells (Teacher/Student).
  - `features/teacher`: Exam Builder tools.
  - `features/student`: Exam Runner logic.
