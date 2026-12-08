**Charotar University of Science and Technology, CHARUSAT**

**Chandubhai S. Patel Institute of Technology (CSPIT)**

**Devang Patel Institute of Advance Technology and Research (DEPSTAR)**

Information Technology / Computer Engineering / Computer Science & Engineering / Artificial Intelligence and Machine Learning

# ITUE301: Advanced Web Development Frameworks

Open-Book Practical Examination  |  B.Tech. Semester 5  |  AY 2026-27

| **Date**              | 08/12/2026                                                                                                                                           |
| :-------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Branch**            | CE / CSE / IT / AIML                                                                                                                                 |
| **Duration**          | 3 Hours                                                                                                                                              |
| **Total Marks**       | 20 Marks (4 Marks × 5 Tasks)                                                                                                                         |
| **Syllabus Coverage** | Units 1–4 (Frontend & Component Architecture, Frontend Engineering, Backend Architecture & Data Engineering, Scalable Web Systems) · Practicals 1–10 |
| **Tech Stack**        | React (Vite) + Express.js + MongoDB with Mongoose · `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`                                         |
| **Internet**          | Permitted for official documentation, MDN, Stack Overflow reference.                                                                                 |
| **AI Tools**          | Permitted: ChatGPT, GitHub Copilot, Claude, Gemini, etc. may be used. Students must be able to explain every line of submitted code during viva.     |
| **Code Sharing**      | Strictly prohibited: identical submissions across students will be awarded zero.                                                                     |

### General Instructions

1. Read the complete question paper before starting implementation. Plan your folder structure first.
2. Attempt all five tasks in your allotted set. Partial implementation earns partial marks: do not leave any task blank.
3. Use React for frontend tasks, Express.js for backend tasks, and MongoDB with Mongoose for database tasks. No other database is permitted.
4. GitHub repository must be public and named exactly: `itue301-exam-[roll-number]-[batch]` (e.g. `itue301-exam-24it045-A`).
5. Use a `.env` file for `MONGO_URI`, `JWT_SECRET` and `PORT`. Do not hardcode credentials. Commit a `.env.example`; never commit the real `.env`.
6. Backend must start with `node server.js` or `npm start`. Document this in `README.md`.
7. AI code-generation tools are permitted for this exam (see AI Tools row above). Regardless of how the code was produced, you must be able to explain it in viva: code you cannot explain will be marked zero for that task.
8. Sharing code with another student is strictly prohibited. Copying another student's code results in a zero for both students.
9. Include a `README.md` with project name, frontend/backend run instructions, MongoDB setup steps, and the measurement tables and analysis asked for in Tasks 2, 3 and 5.
10. Final submission must include **both** of the following before the examination window closes: (a) your public GitHub repository link together with the final commit SHA, and (b) the PDF report named as specified in your set. Submit both via the Google Form shared by faculty. Late submissions lose 1 mark per 5 minutes beyond a 5-minute grace period.

## SET B: MediSlot Clinic Appointment Booking System

ITUE301 · Open-Book Practical Examination · CSPIT, CHARUSAT

**Scenario:** MediSlot, a multi-speciality clinic, takes appointments on the phone and writes them in a register. Two patients are often given the same doctor and time slot, patients cannot see their bookings, and the doctor list page is slow in the morning rush. Build a web platform where patients book and track appointments, doctors move patients through the visit, and frequently read data is served quickly without blocking the API.\
\
**Data Entities** (use exactly these collection names):

- **User**: name, email, password (hashed), phone, role (patient | doctor | admin)
- **Doctor**: name, specialization, consultationFee, isAvailable (Boolean)
- **Appointment**: appointmentNo, patientId (ref User), doctorId (ref Doctor), date, timeSlot, visitType (in-person | video), fee, status (booked | checked-in | in-consultation | completed | cancelled)

**User Roles:** PatientDoctorAdmin

*Rules used in Tasks 1 and 4: **fee = doctor's consultationFee**, or **80%** of it for a `video` visit (rounded to the nearest rupee). Example: ₹500 doctor, video visit = ₹400. Allowed time slots: `09:00, 09:30, 10:00, 10:30, 11:00, 11:30, 12:00, 12:30`.*

#### Mandatory Requirements

- React frontend with at least three distinct pages (Login, BookAppointment, MyAppointments) plus a lazy-loaded Doctor Panel.
- Client-side routing: BookAppointment and MyAppointments must be protected routes; Doctor Panel requires role `doctor`.
- A reusable `AppointmentCard` component that accepts props and renders appointment details.
- Global auth state via useState / useContext or Zustand.
- Express backend exposing at least 8 REST endpoints at `/api/v1/`, with JWT authentication and bcrypt password hashing.
- All protected routes pass through a custom `authGuard` middleware; role-restricted routes also pass through `authorize(role)`; a global `requestLogger` is applied to every request.
- MongoDB collections for User, Doctor, and Appointment with Mongoose schemas and schema-level validation (required, unique, enum, min/max, match).
- Lazy-loaded route using `React.lazy` + `Suspense`, with evidence that it produces a separate bundle chunk.
- In-memory caching with `node-cache` and asynchronous background work with a custom Node.js `EventEmitter`, both supported by measured evidence.
- API call from React using fetch or Axios; display a loading state while data is fetched.

**4 Marks**

### Task 1: React Component Architecture, Routing and State

*Unit 1 · Practicals 1, 2 · CO1*

Create the React frontend for MediSlot using Vite.

Create the following pages/components: `LoginPage`, `BookAppointmentPage`, `MyAppointmentsPage`, `DoctorPanel`, `AppointmentCard`, `NavBar`, `ProtectedRoute`. Place reusable components inside a suitable `/components` folder and pages inside `/pages`.

The `AppointmentCard` component must accept the props `appointmentNo`, `doctorName`, `date`, `timeSlot`, `visitType`, `status`, `fee`, and a callback prop `onCancel`. Display all seven values, with the date formatted as `DD/MM/YYYY`.

Inside `AppointmentCard`: (a) render the status as a coloured pill badge using a colour-map object (for example: blue = booked, teal = checked-in, orange = in-consultation, green = completed, grey = cancelled); (b) show a "VIDEO" tag only when `visitType` is `video`; (c) show a "Cancel" button only when `status` is `booked`, and call `onCancel(appointmentNo)` when clicked.

Configure React Router with the following routes and a `NavBar` that uses `Link` (no full-page reload):

| **Route**          | **Component**                                                 |
| :----------------- | :------------------------------------------------------------ |
| `/`                | LoginPage                                                     |
| `/book`            | BookAppointmentPage (protected)                               |
| `/my-appointments` | MyAppointmentsPage (protected)                                |
| `/doctor`          | DoctorPanel (lazy-loaded, role `doctor` required: see Task 2) |

Implement an `AuthContext` holding `{ user, token, role }` plus `login()` and `logout()`. `ProtectedRoute` must redirect users without a token to `/`.

In `BookAppointmentPage`, build a form with controlled inputs (`useState`) for: doctor, date, time slot and visit type. Show a live **"Payable fee: ₹\_\_\_"** that updates as the user changes the doctor or visit type, using the fee rule in the scenario. The payable fee must be **derived during render** from the selected doctor and visit type, not stored in a separate state variable.

**Hint:** keep `AppointmentCard` presentational: it receives data and an `onCancel` function but never calls the API itself. The doctor list (with fees) for the form can come from `GET /api/v1/doctors`.

**4 Marks**

### Task 2: API Consumption, Lazy Loading and Measured Performance

*Units 1, 2 · Practicals 3, 6, 8 · CO1*

Connect the React frontend to the Express API from Task 3 (backend base URL from a Vite environment variable such as `VITE_API_URL`).

In `MyAppointmentsPage`, retrieve the logged-in patient's appointments using `GET /api/v1/appointments/my` inside `useEffect()`, sending the token as `Authorization: Bearer <token>`. Maintain three states: `appointments`, `loading`, and `error`.

The page must: 1) show a loading indicator while the request is in progress; 2) show "Unable to load your appointments. Please try again." on failure; 3) render each appointment through `AppointmentCard`. If the server returns 401, call `logout()` and redirect to `/`. Appointment data must come from the API response, not be hardcoded.

Add two client-side filters that **combine** on the already-fetched array without a new API request: a status dropdown (All | booked | checked-in | in-consultation | completed | cancelled) and a visit-type dropdown (All | in-person | video).

Wire `onCancel` to `PATCH /api/v1/appointments/:id/cancel` and update that appointment in state from the response (no full re-fetch). Wire the `BookAppointmentPage` form to `POST /api/v1/appointments` and display the `appointmentNo` returned by the server, or the server's error message if the slot is already taken.

Load `DoctorPanel` with `React.lazy` + `Suspense` using a meaningful fallback (e.g. "Loading doctor tools…"). If the logged-in role is not `doctor`, redirect to `/my-appointments`. The panel only needs to show a heading and a placeholder for status updates.

**Performance evidence:** (a) run `npm run build` before and after adding lazy loading and record the main JS bundle size in a two-row table in `README.md`; (b) screenshot the build output showing a separate chunk for `DoctorPanel`; (c) screenshot the DevTools Network tab (Slow 3G) showing that chunk downloads only when `/doctor` is opened.

**Hint:** `appointments.filter(a => (status==='All' || a.status===status) && (type==='All' || a.visitType===type))`. Reset `loading` in a `finally` block.

**4 Marks**

### Task 3: Express REST API, Middleware Pipeline and JWT Authentication

*Unit 3 · Practicals 4, 7 · CO2, CO6*

Build the Express backend for MediSlot and implement the following REST endpoints:

| **Method** | **Endpoint**                      | **Access** | **Purpose**                                                       |
| :--------- | :-------------------------------- | :--------- | :---------------------------------------------------------------- |
| POST       | `/api/v1/auth/register`           | Public     | Register a patient (bcrypt hash, role always `patient`)           |
| POST       | `/api/v1/auth/login`              | Public     | Verify password, issue JWT containing `id` and `role` (expiry 1h) |
| GET        | `/api/v1/doctors`                 | Public     | List doctors with fees (cached in Task 5)                         |
| PATCH      | `/api/v1/doctors/:id`             | Doctor     | Toggle `isAvailable` (cache invalidation in Task 5)               |
| POST       | `/api/v1/appointments`            | Patient    | Book an appointment                                               |
| GET        | `/api/v1/appointments/my`         | Patient    | List the logged-in patient's appointments                         |
| PATCH      | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own appointment (403 if not the owner)                     |
| PATCH      | `/api/v1/appointments/:id/status` | Doctor     | Move appointment to the next status                               |

Create the following middleware, each in its own file under `/middleware`:

- `requestLogger` (global): logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]`, using `res.on('finish')` to capture the final status code.
- `authGuard`: verifies the Bearer JWT, attaches `req.user = { id, role }`, returns 401 if the token is missing, invalid or expired.
- `authorize(...roles)`: returns 403 if `req.user.role` is not allowed.
- `validateAppointment`: checks the POST body (doctorId is a valid ObjectId, date is a valid date that is not in the past, timeSlot is one of the allowed slots, visitType allowed) and returns 400 **before** any database call.
- A 404 handler for unknown routes and a global error handler registered **last**, both returning structured JSON `{ success:false, message }` with no stack trace.

Never return the password hash in any response. Use status codes 200, 201, 400, 401, 403, 404, 409 and 500 as applicable, and test with Postman or Thunder Client.

In `README.md`, state which level of the Richardson Maturity Model your API reaches and justify it in two lines.

**Hint:** `mongoose.isValidObjectId(id)` checks an id without a database call. Create the doctor login account by setting `role: 'doctor'` directly in MongoDB: the register endpoint must ignore any role sent by the client.

**4 Marks**

### Task 4: MongoDB + Mongoose Schema Design, Validation and Business Rules

*Unit 3 · Practical 5 · CO2, CO3*

Connect to MongoDB with Mongoose using `MONGO_URI` from `.env`. Create the following three schemas (use `{ timestamps: true }` on all three):

| **Schema**  | **Field Requirement**                                                                                                                                                                                                                          |
| :---------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| User        | name required; email required, unique, lowercase; password required, `select: false`; phone must match a 10-digit pattern; role enum `patient \| doctor \| admin`, default 'patient'                                                           |
| Doctor      | name required; specialization required; consultationFee required, min 100, max 5000; isAvailable Boolean, default true                                                                                                                         |
| Appointment | appointmentNo required, unique; patientId ref User, required; doctorId ref Doctor, required; date Date, required; timeSlot enum (the 8 allowed slots), required; visitType enum, default 'in-person'; fee min 0; status enum, default 'booked' |

Add a compound index on Appointment `{ doctorId: 1, date: 1, timeSlot: 1 }` and another on `{ patientId: 1, date: -1 }`. Seed at least 3 doctors (one with `isAvailable: false`) using Compass, mongosh or a seed script.

`POST /api/v1/appointments` must: (a) return 400 if the doctor does not exist or is not available; (b) return **409** if the same doctor already has a non-cancelled appointment on the same date and time slot; (c) compute `fee` on the server using the scenario rule, ignoring any fee sent by the client; (d) generate a unique `appointmentNo` (e.g. `MS` + timestamp + random digits); (e) save and return 201.

`PATCH /appointments/:id/cancel` is allowed only when status is `booked` (else 400); a cancelled slot can be booked again by another patient. `PATCH /appointments/:id/status` must move forward only, in the order `booked → checked-in → in-consultation → completed`; any backward or skipped move returns 400.

`GET /api/v1/appointments/my` must filter by `req.user.id`, sort by date (newest first), and use `.populate('doctorId', 'name specialization')`.

Map database errors to meaningful JSON instead of exposing the raw Mongoose error: `ValidationError` → 400 with a list of messages; duplicate key (code 11000, e.g. email already registered) → 409; invalid ObjectId (`CastError`) → 400. Show at least one of these in the report.

**Hint:** the clash check is `Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } })`. Store the date at midnight (UTC) so two bookings for the same day compare equal.

**4 Marks**

### Task 5: Caching, Event-Driven Asynchronous Processing and Scaling Analysis

*Units 3, 4 · Practicals 9, 10 · CO4*

**(a) In-memory caching.** Cache the response of `GET /api/v1/doctors` with `node-cache` using a 60-second TTL. Add an `X-Cache` response header with value `MISS` (served from MongoDB) or `HIT` (served from cache). When a doctor calls `PATCH /api/v1/doctors/:id`, delete the cached key so the next GET is a MISS and shows the updated availability.

**(b) Response-time evidence.** In Postman, record 3 MISS and 3 HIT response times for `GET /doctors`. Put them in a table in `README.md` with the average of each, and write one sentence interpreting the difference.

**(c) Event-driven background work.** Create a custom class extending Node.js `EventEmitter` in `events/appointmentEvents.js` and export a single shared instance. After an appointment is saved in `POST /appointments`, emit `appointment-booked` with the appointmentNo, doctor name, date and time slot. In a separate file `listeners/reminderListener.js`, handle the event by simulating an SMS reminder that takes 2 seconds (`setTimeout` or an awaited delay), logging `[REMINDER] start` and `[REMINDER] done` with timestamps. Errors in the listener must be caught and logged, never crash the server.

The API must send its 201 response **without waiting** for the reminder. Provide console-log evidence where the requestLogger line for `POST /appointments` (with its response time) appears before `[REMINDER] done`.

**(d) Scaling analysis.** In `README.md`, answer in 3–5 lines: MediSlot will run the backend as 3 instances behind a load balancer. What goes wrong with your `node-cache`, your in-process EventEmitter, and your slot-clash check when two patients book the same slot on different instances at the same moment? What would you replace or add for each? Relate your answer to stateless service design.

**Hint:** use one cache key such as `'doctors:all'` so invalidation is a single `cache.del()`. Register the listener once at server start (`require('./listeners/reminderListener')` in `server.js`).

#### Submission Requirements



- Public GitHub repo `itue301-exam-[roll-number]-[batch]` containing `/frontend` and `/backend`, a `README.md` (run steps, Richardson level, bundle-size table, cache timing table, scaling analysis) and `.env.example`.
- Submit a PDF `[RollNo]_SetB_Report.pdf` with these screenshots:
  - MyAppointmentsPage showing AppointmentCards with status badges and both filters
  - Postman showing `POST /api/v1/appointments` returning 201
  - Postman showing the 409 response for a double-booked slot
  - Build output with the separate DoctorPanel chunk and the Network tab under Slow 3G
  - Postman headers showing `X-Cache: MISS` then `HIT`
  - console log showing the POST response logged before `[REMINDER] done`
  - MongoDB Compass/Atlas showing a saved Appointment document.



**Final Submission (both required):** ① GitHub repository link + final commit SHA  ·  ② `[RollNo]_SetB_Report.pdf`: submit both through the Google Form shared by faculty before the exam ends.