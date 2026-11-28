<div align="center">
  <img src="../frontend/public/darsly-mark.png" width="72" height="72" alt="Darsly logo" />

  # Darsly API

  **Production-grade RESTful API for a multi-role Learning Management System**

  <p>
    <img src="https://img.shields.io/badge/.NET-10-512BD4?style=flat" alt=".NET 10" /> <img src="https://img.shields.io/badge/ASP.NET%20Core-Web%20API-512BD4?style=flat" alt="ASP.NET Core Web API" /> <img src="https://img.shields.io/badge/EF%20Core-10-512BD4?style=flat" alt="EF Core 10" /> <img src="https://img.shields.io/badge/SQL%20Server-Database-CC292B?style=flat" alt="SQL Server" /> <img src="https://img.shields.io/badge/Auth-JWT-black?style=flat" alt="Auth JWT" /> <img src="https://img.shields.io/badge/xUnit-92%20passed-success?style=flat" alt="xUnit 92 passed" /> <img src="https://img.shields.io/badge/API-healthy-brightgreen?style=flat" alt="API healthy" />
  </p>
  <p>
    <a href="https://lms-platform.tryasp.net/api/health">Live API Health Check</a> | <a href="https://lms-platform.tryasp.net">Live App</a> | <a href="../frontend/README.md">Frontend Docs</a> | <a href="../README.md">Project Overview</a>
  </p>
</div>

---

Backend REST API serving the Darsly LMS web application for student learning, instructor authoring, and platform administration.

Demo accounts: Student `demo@example.com`, Instructor `demo-instructor@example.com`, password `Darsly@Demo2026` (public sandbox data; admin account is seeded, credentials not public).

## 1. Overview & Key Design Decisions

- **Layered Architecture**: Clean separation between controllers, scoped services, and EF Core persistence without leaky abstractions.
- **No Repository Layer on Purpose**: EF Core `DbContext` already acts as unit of work and `DbSet` as repository; custom generic repositories add bloat without benefit.
- **DTO Isolation**: Strict separation between API contracts and EF Core entities prevents over-posting and database schema exposure.
- **RFC 7807 ProblemDetails**: Centralized `GlobalExceptionHandler` and `AddProblemDetails` format all unhandled errors and HTTP statuses with a `traceId`.
- **Two-Layer Authorization**: Declarative policies (`StudentOnly`, `InstructorOnly`, `AdminOnly`) enforce roles; services verify resource ownership.
- **Server-Side Quiz Grading**: Pure computation engine (`QuizGrader`) grades submissions server-side; `isCorrect` is never exposed before submission.

## 2. Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Runtime & Web | .NET 10 / ASP.NET Core Web API | RESTful endpoints, dependency injection, middleware pipeline |
| ORM & Database | EF Core 10 (SQL Server provider) | Code-first migrations, relational mapping, LINQ queries |
| Auth & Security | JwtBearer / BCrypt.Net-Next | Stateless JWT auth, active user check, password hashing |
| Validation & Docs | DataAnnotations / OpenAPI | DTO request validation and OpenAPI document generation |
| Automated Testing | xUnit / EF Core InMemory | Unit and integration testing for business rules and constraints |

## 3. Project Structure

```text
backend/
+-- src/Lms.Api/
|   +-- Authorization/   # ActiveUserCheck and role policies
|   +-- Controllers/     # REST controllers (Admin, Instructor, Student, Catalog)
|   +-- Data/            # AppDbContext, 5 EF migrations, and seed scripts
|   +-- Dtos/            # Strongly-typed request/response contract models
|   +-- Entities/        # 13 EF Core domain entities
|   +-- Middleware/      # GlobalExceptionHandler (RFC 7807 ProblemDetails)
|   +-- Services/        # Domain business logic and static calculation helpers
+-- tests/Lms.Tests/
    +-- Dtos/            # Request model validation tests
    +-- Services/        # Domain rules, quiz grading, and progress tests (92 passed)
    +-- Support/         # In-memory test database fixture
```

## 4. Data Model

```mermaid
erDiagram
    Users ||--o{ Courses : teaches
    Users ||--o{ Enrollments : has
    Users ||--o{ LessonProgresses : tracks
    Users ||--o{ QuizAttempts : takes
    Users ||--o{ Submissions : submits
    Courses ||--o{ Modules : contains
    Courses ||--o{ Quizzes : has
    Courses ||--o{ Assignments : has
    Modules ||--o{ Lessons : contains
    Quizzes ||--o{ Questions : contains
    Questions ||--o{ AnswerOptions : has
    QuizAttempts ||--o{ AttemptAnswers : records
    Assignments ||--o{ Submissions : receives
    Users { int Id PK; string Role }
    Courses { int Id PK; string Slug UK }
    Modules { int Id PK; int CourseId FK }
    Lessons { int Id PK; string Type }
    Enrollments { int Id PK; int UserId FK }
    LessonProgresses { int Id PK; int LessonId FK }
    Quizzes { int Id PK; int CourseId FK }
    Questions { int Id PK; string Type }
    AnswerOptions { int Id PK; bool IsCorrect }
    QuizAttempts { int Id PK; bool Passed }
    AttemptAnswers { int Id PK; int AttemptId FK }
    Assignments { int Id PK; int CourseId FK }
    Submissions { int Id PK; int Score }
```

- **Student Progress Protection**: Foreign keys on progress records (`Enrollments`, `LessonProgresses`, `QuizAttempts`, `Submissions`) use `Restrict` so student records and grades are never deleted silently.
- **Course Structure Cascade**: Course hierarchy (`Modules`, `Lessons`, `Quizzes`, `Questions`, `AnswerOptions`) cascades delete when a draft course is removed.
- **SQL Server Cascade Path Resolution**: `Quiz -> Module` and `Assignment -> Module` use `Restrict` because SQL Server forbids multiple cascade paths; module deletion cleans up references in code.
- **Single Open Attempt Index**: Filtered unique database index `[UserId, QuizId] WHERE [SubmittedAt] IS NULL` strictly restricts students to one active quiz attempt at a time.

## 5. Authentication & Authorization

Authentication uses stateless JWT tokens (`sub`, `email`, `name`, `role` claims; 60 min; no refresh tokens) with BCrypt password hashing. Declarative policies (`StudentOnly`, `InstructorOnly`, `AdminOnly`) enforce roles, while services verify resource ownership. Per-request `ActiveUserCheck` queries the database on every call to verify the user exists, is active, and retains their assigned role — invalidating existing tokens immediately upon account deactivation or role change.

| Status | Rule |
| --- | --- |
| **401 Unauthorized** | Missing or invalid token, or account deactivated / role changed in database |
| **403 Forbidden** | Valid token but unauthorized role or un-enrolled course access |
| **404 Not Found** | Resource missing or owned by another user (existence not revealed) |
| **409 Conflict** | Business rule conflict (locked quiz, demoting instructor with courses, duplicate attempt) |
| **400 Bad Request** | Request payload fails DataAnnotations validation |

## 6. Business Rules

- **Live Progress Calculation**: Progress percent is computed live as `Math.Round(completed * 100 / total)`; an enrollment is marked completed at 100%.
- **Server-Side Grading**: Quizzes are graded entirely on the server; `isCorrect` flags are never sent to the client before submission.
- **All-or-Nothing Scoring**: Multiple-choice questions require selecting all correct options and no incorrect ones; earned score vs passing percent determines pass/fail.
- **Attempt Limits & Lock**: Students cannot exceed `MaxAttempts`; quizzes with existing attempts cannot be edited or deleted.
- **Assignments & Late Detection**: Submissions accept text and/or link; resubmission updates the record until graded; late status is evaluated dynamically against `DueDate`.
- **Instructor Ownership**: Instructors can only view and mutate their own courses, modules, lessons, quizzes, and assignments.
- **Draft Course Isolation**: Unpublished courses, quizzes, and assignments are completely excluded from student views and public catalog queries.

## 7. API Reference

Base path: `/api`. JSON responses use camelCase with enum strings. Paged lists return `{ items, page, pageSize, totalCount, totalPages }`.

| Area | Method & Route Pattern | Role | Description |
| --- | --- | --- | --- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`<br>`GET /api/auth/me` | Public<br>Auth | Register student/instructor account, obtain JWT<br>Retrieve current user profile and role |
| **Catalog** | `GET /api/courses`, `GET /api/courses/{slug}`, `GET /api/courses/categories` | Public | Browse published courses, view details and categories |
| **Student** | `POST /api/courses/{id}/enroll`, `GET /api/me/enrollments`<br>`GET /api/courses/{id}/learn`, `GET /api/lessons/{id}`<br>`POST/DELETE /api/lessons/{id}/complete`<br>`GET /api/me/dashboard`, `GET /api/me/grades` | Student<br>Auth<br>Student<br>Student | Enroll in course, list active student enrollments<br>View course syllabus and lesson content<br>Toggle lesson completion status<br>Student progress overview and course grades |
| **Quizzes** | `GET /api/courses/{id}/quizzes`, `GET /api/quizzes/{id}`<br>`POST /api/quizzes/{id}/attempts`, `POST /api/attempts/{id}/submit`<br>`GET /api/quizzes/{id}/my-attempts`, `GET /api/attempts/{id}` | Auth<br>Student<br>Student | View published quizzes and metadata<br>Start attempt, submit answers for server grading<br>View attempt history and graded results |
| **Assignments** | `GET /api/courses/{id}/assignments`, `GET /api/assignments/{id}`<br>`POST /api/assignments/{id}/submission`, `GET .../my-submission` | Auth<br>Student | View assignments and instructions<br>Submit assignment work (text/link), view status |
| **Instructor** | `GET/POST /api/instructor/courses`, `GET/PUT/DELETE .../courses/{id}`<br>`POST/PUT/DELETE .../modules`, `POST .../modules/{id}/move`<br>`POST/PUT/DELETE .../lessons`, `POST .../lessons/{id}/move`<br>`GET/POST/PUT/DELETE .../quizzes`, `.../questions`<br>`GET/POST/PUT/DELETE .../assignments`, `PUT .../grade`<br>`GET /api/instructor/courses/{id}/students` | Instructor | Manage owned courses and publish state<br>Manage course modules and ordering<br>Manage module lessons and ordering<br>Manage quizzes, questions, view student results<br>Manage assignments, list and grade submissions<br>List enrolled students and completion progress |
| **Admin** | `GET /api/admin/users`, `PUT .../users/{id}/role`, `.../active`<br>`GET /api/admin/courses`, `POST .../courses/{id}/unpublish`<br>`GET /api/admin/stats` | Admin | Manage users, promote roles, toggle active status<br>Moderate platform courses and unpublish content<br>Platform-wide totals and engagement metrics |

## 8. Configuration

| Key | Environment Variable | Secret? | Purpose |
| --- | --- | :---: | --- |
| `ConnectionStrings:DefaultConnection` | `ConnectionStrings__DefaultConnection` | Yes | SQL Server connection string |
| `Jwt:Key` | `Jwt__Key` | Yes | HMAC-SHA256 signing key (>= 32 characters; API halts if missing) |
| `Jwt:Issuer` | `Jwt__Issuer` | No | Expected JWT issuer (`Lms.Api`) |
| `Jwt:Audience` | `Jwt__Audience` | No | Expected JWT audience (`Lms.Client`) |
| `Jwt:ExpiryMinutes` | `Jwt__ExpiryMinutes` | No | Token lifetime duration in minutes (default: 60) |
| `Cors:AllowedOrigins` | `Cors__AllowedOrigins__0` | No | Array of allowed CORS origin URLs |
| `Seed:AdminEmail` | `Seed__AdminEmail` | Yes | Seeded administrator email |
| `Seed:AdminPassword` | `Seed__AdminPassword` | Yes | Seeded administrator password |

*Note: Demo seeding flags (`Seed:DemoData`, `Seed:DemoContent`, `Seed:DemoPassword`) stay unset in production.*

## 9. Running Locally

```powershell
cd backend/src/Lms.Api
dotnet user-secrets set "Jwt:Key" "<at-least-32-characters-secret-key>"
dotnet user-secrets set "Seed:AdminEmail" "<admin-email-placeholder>"
dotnet user-secrets set "Seed:AdminPassword" "<admin-password-placeholder>"
dotnet user-secrets set "Cors:AllowedOrigins:0" "http://localhost:5173"
dotnet ef database update; dotnet run --launch-profile http
```
API runs at `http://localhost:5224` with Swagger at `http://localhost:5224/swagger` (Development only; `DbSeeder` also auto-migrates on startup).
*Note: Use the `http` launch profile; the `https` profile issues redirects that break browser CORS preflight requests.*

## 10. Testing

```powershell
dotnet test backend/tests/Lms.Tests/Lms.Tests.csproj
```
Runs 92 unit and integration tests (xUnit + EF InMemory) covering quiz grading, progress calculation, ownership checks, and cascade rules.
The root script `scripts/seed-demo.mjs` seeds demo data through the live API and executes 240 end-to-end checks against a fresh database (227 when run without admin credentials, as in the live demo).

## 11. Deployment

Hosted on MonsterASP.NET (.NET 10, SQL Server, Web Deploy from Visual Studio, Let's Encrypt HTTPS). Schema is managed via 5 EF Core migrations applied via `dotnet ef database update`. Swagger UI is disabled in production.
- Production environment variables: `ConnectionStrings__DefaultConnection`, `Jwt__Key`, `Seed__AdminEmail`, `Seed__AdminPassword`, `Cors__AllowedOrigins__0`, `ASPNETCORE_ENVIRONMENT=Production`.
- Live API: [https://lms-platform.tryasp.net](https://lms-platform.tryasp.net) | Health Check: [https://lms-platform.tryasp.net/api/health](https://lms-platform.tryasp.net/api/health)

## 12. Roadmap

- Course completion certificates with verifiable unique verification links
- Student course reviews and star ratings with instructor response capability
- Direct file and media attachments via external cloud object storage
- Transactional email notifications for assignment grades and course announcements
- Admin-managed taxonomy for customizable course categories and subcategories

## 13. Author

**Almaghraby Ali** - GitHub [https://github.com/AlmaghrabyAli](https://github.com/AlmaghrabyAli)