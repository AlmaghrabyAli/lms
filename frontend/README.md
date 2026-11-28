<div align="center">
  <img src="public/darsly-mark.png" width="72" height="72" alt="Darsly logo" />

# Darsly - Frontend

**Modern, accessible Learning Management System frontend for students, instructors, and administrators.**

[![React 19](https://img.shields.io/badge/React-19-blue?style=flat)](https://react.dev/) [![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?style=flat)](https://vite.dev/) [![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=flat)](https://tailwindcss.com/) [![TanStack Query 5](https://img.shields.io/badge/TanStack_Query-5-FF4154?style=flat)](https://tanstack.com/query) [![Vitest](https://img.shields.io/badge/Vitest-90_passed-green?style=flat)](https://vitest.dev/) [![ESLint](https://img.shields.io/badge/ESLint-clean-4B32C3?style=flat)](https://eslint.org/) [![Deployment](https://img.shields.io/badge/Deployment-Vercel-black?style=flat)](https://vercel.com/)

[Live Application](https://lms-almaghrabyali.vercel.app) | [Live API](https://lms-platform.tryasp.net) | [API Health Check](https://lms-platform.tryasp.net/api/health) | [Full Project Documentation](../README.md)
</div>

---

## Overview

Darsly is a responsive single-page learning management system serving students, instructors, and administrators. Built with an English LTR layout, it features a clean light theme anchored by an indigo primary brand color (`#4F46E5`) and the Inter typography system. The interface adapts seamlessly across mobile screens, tablets, and desktop displays.

## Live Demo & Public Credentials

- **Web Application:** https://lms-almaghrabyali.vercel.app
- **REST API:** https://lms-platform.tryasp.net
- **API Health Check:** https://lms-platform.tryasp.net/api/health
- **Public Demo Accounts:** Student `demo@example.com`, Instructor `demo-instructor@example.com`, demo credential `Darsly@Demo2026` (public demo data, may be reset).
- The admin account is not public.

## Table of Contents

- [Overview](#overview)
- [Live Demo & Public Credentials](#live-demo--public-credentials)
- [Table of Contents](#table-of-contents)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Routes & Guards](#routes--guards)
- [Architecture Notes](#architecture-notes)
- [Project Structure](#project-structure)
- [Running Locally](#running-locally)
- [Scripts & Quality](#scripts--quality)
- [Deployment](#deployment)
- [Author](#author)

## Screenshots

| View | Screenshot | Description |
| --- | --- | --- |
| Catalog | <img src="../docs/screenshots/01-catalog.png" width="360" alt="Catalog"> | Public course catalog with search, category and level filters |
| Course details | <img src="../docs/screenshots/02-course-details.png" width="360" alt="Course details"> | Outline, instructor and enroll call to action |
| Student dashboard | <img src="../docs/screenshots/03-student-dashboard.png" width="360" alt="Student dashboard"> | My Learning with progress bars and recent quiz results |
| Course player | <img src="../docs/screenshots/04-course-player.png" width="360" alt="Course player"> | Sidebar with completion ticks and a video lesson |
| Quiz result | <img src="../docs/screenshots/05-quiz-result.png" width="360" alt="Quiz result"> | Server-graded score, correct answers revealed after submission |
| Graded assignment | <img src="../docs/screenshots/06-assignment-graded.png" width="360" alt="Graded assignment"> | Score and instructor feedback |
| Course builder | <img src="../docs/screenshots/07-instructor-course-builder.png" width="360" alt="Course builder"> | Modules, lessons and publish control |
| Quiz builder | <img src="../docs/screenshots/08-instructor-quiz-builder.png" width="360" alt="Quiz builder"> | Questions and options with correct answers marked |
| Grading | <img src="../docs/screenshots/09-instructor-grading.png" width="360" alt="Grading"> | Submissions table and grading drawer |
| Admin users | <img src="../docs/screenshots/10-admin-users.png" width="360" alt="Admin users"> | Role changes and account enable/disable |
| Admin overview | <img src="../docs/screenshots/13-admin-overview.png" width="360" alt="Admin overview"> | Platform statistics |
| Mobile catalog | <img src="../docs/screenshots/11-mobile-catalog.png" width="360" alt="Mobile catalog"> | Single-column responsive layout |
| Mobile player | <img src="../docs/screenshots/12-mobile-player.png" width="360" alt="Mobile player"> | Lesson view with the sidebar as a drawer |

## Features

- **Student:** Browse and search course catalog, enroll in courses, track lesson completions in the player, attempt quizzes with instant server scoring and review, submit text/link assignments, and review grades and instructor feedback.
- **Instructor:** Author courses, arrange modules and lessons, create quizzes (single-choice, multiple-choice, true/false) with answer keys, inspect enrolled students, and grade assignment submissions with feedback.
- **Admin:** Monitor platform analytics and popular courses, manage user activation statuses and roles, and oversee course publication states.
- **UX & Accessibility:** Skeleton loaders, empty and error states with retry triggers, toasts, inline validation, protected and role-based routes, accessible forms, tables converting to cards on mobile, and a collapsible course-player drawer on small screens.

## Tech Stack

| Layer / Tool | Technology | Notes |
| --- | --- | --- |
| Core Framework | React 19 (JavaScript) | Component-driven UI development |
| Build Tool | Vite 8 | Fast ESM dev server and optimized production bundling |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) | Design tokens configured in `src/index.css` |
| Routing | react-router-dom 7 | Client-side routing, nested layouts, and route guards |
| Server State | TanStack React Query 5 | Data caching, background fetching, and mutation invalidation |
| Forms | React Hook Form 7 | Form state management and schema validation |
| HTTP Client | Axios | Configured with timeout and unauthorized handling interceptors |
| UI Elements | lucide-react | Consistent iconography across views |
| Markdown | react-markdown | Secure markdown rendering without raw HTML |
| Testing | Vitest 5 + Testing Library | Unit, contract, screen, and regression test suites |
| Lint & Format | ESLint 9 + Prettier 3 | Flat configuration with `eslint-plugin-jsx-a11y` |

## Routes & Guards

| Domain | Route Path | Access & Guards |
| --- | --- | --- |
| Public | `/`, `/courses/:slug`, `/login`, `/register` | Publicly accessible |
| Student | `/my-learning`, `/my-grades`, `/learn/:courseId/lessons/:lessonId?`, `/quizzes/:quizId`, `/quizzes/:quizId/result/:attemptId`, `/assignments/:assignmentId` | `ProtectedRoute` + `RoleRoute` (Student) |
| Instructor | `/instructor/courses`, `/instructor/courses/:courseId` (content, quizzes, assignments, students), `/instructor/quizzes/:quizId`, `/instructor/assignments/:assignmentId/submissions` | `ProtectedRoute` + `RoleRoute` (Instructor) |
| Admin | `/admin`, `/admin/users`, `/admin/courses` | `ProtectedRoute` + `RoleRoute` (Admin) |

Route access is enforced by `ProtectedRoute` and `RoleRoute`. Upon login, each role lands on its dedicated home (`/my-learning`, `/instructor/courses`, or `/admin`).

## Architecture Notes

- **API Client:** Axios instance configured with base URL `${VITE_API_URL}/api`, a 20 s timeout, and a single 401 rule: 401s on login/register represent credential errors; elsewhere, the stored session is cleared and the user is redirected once to login.
- **Session Persistence:** Auth tokens are stored in `localStorage` under `darsly.session` and validated on startup via `GET /auth/me`.
- **Error Normalization:** Backend `ProblemDetails` errors and validation dictionaries map to localized messages through a centralized lookup table.
- **Cache Invalidation:** Mutations trigger focused React Query cache invalidations for course lists, enrollments, and submissions.
- **Safe Date Handling:** API dates serialize without a trailing `Z`; dates are safely parsed as UTC across all environments.
- **Quiz Security:** Correct quiz answers are never sent by the backend before submission, preventing premature answers exposure in the UI.

## Project Structure

```text
frontend/
├── public/                # Static assets, favicon, and darsly-mark.png
├── src/
│   ├── api/               # Axios client, error mapping, and REST endpoint definitions
│   ├── components/        # Modals, layout wrappers, player, and accessible UI controls
│   ├── constants/         # Roles, navigation links, and validation constraints
│   ├── context/           # AuthContext and session state provider
│   ├── hooks/             # Custom hooks (useAuth, useToast, useDocumentTitle)
│   ├── pages/             # Screens for public, student, instructor, and admin domains
│   ├── routes/            # React Router setup, ProtectedRoute, RoleRoute, and error boundaries
│   ├── test/              # Test fixtures and custom rendering utilities
│   └── utils/             # Date UTC parser, formatters, and session storage helpers
```

## Running Locally

```bash
npm install
cp .env.example .env
npm run dev
```

The application runs on fixed port `http://localhost:5173`. The backend must run with `dotnet run --launch-profile http` and permit `http://localhost:5173` via `Cors__AllowedOrigins__0`.

## Scripts & Quality

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `npm run dev` | Start Vite dev server on `http://localhost:5173` |
| `build` | `npm run build` | Build production bundle into `dist/` |
| `preview` | `npm run preview` | Preview production build locally |
| `lint` | `npm run lint` | Run ESLint 9 flat config with `jsx-a11y` |
| `format:check` | `npm run format:check` | Verify code formatting with Prettier |
| `test:run` | `npm run test:run` | Execute all Vitest test suites once |

The Vitest suite includes 90 tests across 18 files covering utilities, API contracts, forms and validation, route guards and role matrices, screens, and React Query cache behaviour.

## Deployment

- **Hosting Platform:** Deployed on Vercel with Root Directory set to `frontend` and framework preset `Vite`.
- **Build & Artifacts:** Built using `npm run build` with output directory `dist`.
- **SPA Rewrites:** `vercel.json` rewrites all route paths to `/index.html` to support deep linking and client-side refreshes.
- **Build Configuration:** Environment variable `VITE_API_URL=https://lms-platform.tryasp.net` is evaluated at build time (requires redeploy when changed).
- **Automation & CORS:** Automated deployment on every push to `main`. The API permits the production origin via `Cors__AllowedOrigins__0` (exact origin without trailing slash).

## Author

**Almaghraby Ali** - GitHub: https://github.com/AlmaghrabyAli
