# SemaSpace React Frontend Plan

## Goal
Build a React (Vite) + Bootstrap 5 frontend in `frontend/` alongside Django, integrating only existing backend endpoints. No backend changes unless approved.

## Backend endpoint inventory (verified)
Base: http://127.0.0.1:8000. Session auth + CSRF. `withCredentials: true`.

Auth (accounts):
- GET /accounts/csrf/ -> sets CSRF cookie, {"message"}
- GET/POST /accounts/register/ -> POST username, password1, password2 (form-encoded) -> 201 {message, username, role}; 400 {errors}
- POST /accounts/login/ -> username, password (form-encoded) -> {message, username, role} or 401 {error}
- POST /accounts/logout/ -> requires auth -> {message} or 401

Wellness (wellness):
- GET/POST /wellness/checkins/ -> POST JSON {mood, stress_level} -> 201 {message, id, mood, stress_level, created_at}; GET {checkins: [{id,mood,stress_level,created_at}]}
- PUT/DELETE /wellness/checkins/<id>/ -> PUT JSON {mood?, stress_level?}; DELETE -> {message}
- GET /wellness/progress/ -> {period, total_checkins, average_stress, highest_stress, lowest_stress, progress:[{id,mood,stress_level,date}]}
- GET /wellness/daily-summary/ -> {period, daily_summary:[{date,total_checkins,average_stress,highest_stress,lowest_stress}]}

Journal (journal):
- GET/POST /journal/ -> POST JSON {title, content} -> 201 {message,id,title,content}; GET {entries:[{id,title,content,created_at,updated_at}]}
- PUT/DELETE /journal/<id>/ -> PUT JSON {title?, content?}; DELETE -> {message}

Counselling (counselling):
- GET/POST /counselling/ -> POST JSON {category, description} -> 201 {message, case_reference, category, status, created_at}; GET {requests:[{case_reference,category,status,appointment_date,appointment_time,created_at}]}
- GET /counselling/<uuid>/ -> {case_reference, category, description, status, appointment_date, appointment_time, created_at, updated_at}
- GET /counselling/counsellor/dashboard/ -> (login_required; role check) {message, total_assigned_cases, cases:[{case_reference,category,description,status,created_at,appointment_date,appointment_time}]}
- POST /counselling/counsellor/case/<uuid>/status/ -> form-encoded status (SCHEDULED/COMPLETED/CANCELLED) -> {message, case_reference, new_status}
- POST /counselling/counsellor/case/<uuid>/schedule/ -> form-encoded appointment_date (YYYY-MM-DD), appointment_time (HH:MM) -> {message, case_reference, appointment_date, appointment_time, status}
- GET /counselling/counsellor/case/<uuid>/ -> {message, case:{...}}

Resources (resources):
- GET /resources/ -> {resources:[{id,title,category,description,content,external_link,created_at}]} (published only)
- GET /resources/<id>/ -> {resource:{...}}

Administration: no API endpoints. Only Django admin at /admin/. Admin role users redirected there; React admin pages identify missing endpoints (user management, counsellor assignment, reports).

Mood values: VERY LOW, LOW, NEUTRAL, GOOD, VERY GOOD. Stress 1-5.

Counselling categories: ACADEMIC, PERSONAL, EMOTIONAL, RELATIONSHIPS, OTHER.
Statuses: PENDING, ASSIGNED, SCHEDULED, COMPLETED, CANCELLED.

## Missing backend endpoints (do not fake)
- Current user /me endpoint (role inferred from login response; store in React context only)
- Student dashboard aggregate endpoint (compose from existing calls)
- Admin user management, counsellor assignment, reports
- Wellness Support Fund / M-Pesa (not implemented)

## CSRF flow
1. GET /accounts/csrf/ first (ensure_csrf_cookie) to set csrftoken cookie.
2. Axios interceptor reads csrftoken cookie and sets X-CSRFToken on unsafe methods.
3. withCredentials true. Form-encoded for login/register/logout/status/schedule; JSON for others.

## Project structure
frontend/src/{api,components,layouts,pages,context,styles}, plus App.jsx, main.jsx.

## Stages
1. Done (this report).
2. Scaffold Vite React, install bootstrap, react-router-dom, axios, chart.js (or recharts). Configure proxy? Use env VITE_API_BASE_URL.
3. Auth + role layouts + ProtectedRoute.
4. Student dashboard + wellness.
5. Journal.
6. Counselling (student + counsellor).
7. Resources.
8. Admin (limited + missing endpoints noted).
9. Integrate + test.
10. Polish responsive.

## Notes for implementer
- Counsellor endpoints use @login_required (session redirect on unauth) not JSON; but return JSON when authed. Handle 302/HTML gracefully.
- update_case_status and schedule use request.POST (form-encoded), not JSON.
- Date/time parsing: appointment_date YYYY-MM-DD, appointment_time HH:MM.
- No admin API; admin pages should link to Django admin and list missing endpoints.
- Do not store passwords/sensitive data in localStorage. Store only non-sensitive UI prefs; auth state in React context, re-fetch on load via csrf + maybe a /me (missing) -> on refresh, role unknown until re-login. Consider adding optional backend /me later (requires approval). For now, persist username/role in sessionStorage? Sensitive? Role/username non-sensitive; acceptable. But security: sessionStorage okay. Or require re-login. Plan: keep in memory + sessionStorage for UX; note.
- Charts: wellness progress data available; use recharts.

## Validation
- Run Django tests? Frontend lint/build. Manual smoke against running backend.<|end|><|start|>startup to=write<|channel|>analysis <|constrain|>xml<|message|><rfl:parameter name="filePath">
C:\Users\sshuk\PycharmProjects\SEMA-SPACE_PROJECT\.kilo\plans\1796722378552-semaspace-react-frontend-plan.md