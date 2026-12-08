# MediSlot Clinic Appointment Booking System
AWDF External Exam - Set B , Id :  24CS032 , Name: Khushi Ka.Patel

MediSlot lets patients book and cancel clinic or video visits and lets doctors toggle availability and advance appointment status through the API. The frontend uses React, Vite, React Router and Axios. The API uses Express, MongoDB/Mongoose, bcrypt, JWT, node-cache and Node.js EventEmitter.

## Run locally

1. Start MongoDB locally on port 27017. Use `backend/.env.example` to create `backend/.env` and set `JWT_SECRET` to a random value, for example with `node -p "require('crypto').randomBytes(48).toString('hex')"`. Adjust `MONGO_URI` if needed.
2. In `backend`, run `npm ci` and `npm start`. The API uses `http://localhost:5000/api/v1` by default.
3. In `frontend`, copy `.env.example` to `.env`, then run `npm ci` and `npm run dev`. Open the URL printed by Vite and sign in or create a patient account.

## Seed and verify

After checking that `backend/.env` points to your local demo database, run these commands from the repository root in PowerShell 7:

```powershell
$env:SEED_PASSWORD = Read-Host "Demo password" -MaskInput
try { npm --prefix backend run seed }
finally { Remove-Item Env:SEED_PASSWORD }
```

Use the chosen password for `patient@medislot.test`, `asha@medislot.test`, `dev@medislot.test`, and `mira@medislot.test`. The three doctor logins use their existing Doctor profiles. Seeding resets the four named demo passwords and preserves current doctor availability and existing appointments. Older doctor logins without a doctor profile can still authenticate, but have no access to the doctor inbox or doctor updates.

For the demonstration, book an available slot with Dr. Asha Shah as the patient. Sign out, sign in as Asha, and select **Check in** on the received appointment. Sign back in as the patient to see **Checked in** under **My appointments**.

Run `npm test` from `backend` with local MongoDB running. The smoke test creates and drops its own randomly named test database and uses an ephemeral HTTP port.

## API reference

Prefix all routes with `/api/v1`. Protected routes accept `Authorization: Bearer <token>`.

| Method | Path | Access | Result |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | 201, patient created |
| POST | `/auth/login` | Public | 200, user and one-hour token |
| GET | `/doctors` | Public | 200, directory and X-Cache header |
| PATCH | `/doctors/:id` | Linked doctor | 200, toggles own availability |
| POST | `/appointments` | Patient | 201, booked appointment |
| GET | `/appointments/my` | Patient | 200, own appointments with doctor details |
| GET | `/appointments/doctor` | Linked doctor | 200, own profile and assigned appointments with patient names |
| PATCH | `/appointments/:id/cancel` | Owner | 200, cancels a booked appointment |
| PATCH | `/appointments/:id/status` | Linked doctor | 200, advances an assigned appointment to the next status |

## Richardson Maturity Model

The API reaches Level 2 using resource URLs, HTTP methods and meaningful HTTP status codes.
Clients discover actions from API documentation, so the API has no Level 3 hypermedia controls.

## Doctor Panel bundle comparison

The original examination measurements below cover the earlier placeholder panel.

| Doctor Panel loading | Main JS | Gzip |
| --- | ---: | ---: |
| Before, eager | 343.59 kB | 111.18 kB |
| After, lazy | 344.95 kB | 111.80 kB |

Measured with Vite 8.4.2 using `npm run build`. See the [before build](evidence/build-before.txt) and [after build](evidence/build-after.txt). The after build emits a separate 0.66 kB DoctorPanel chunk (0.36 kB gzip); the main bundle grew by 1.36 kB in this build.

| Functional panel comparison | Main JS | Gzip | DoctorPanel JS |
| --- | ---: | ---: | ---: |
| Eager, in-memory comparison | 347.44 kB | 110.59 kB | Included in main |
| Lazy, production build | 345.05 kB | 111.85 kB | 4.47 kB (1.61 kB gzip) |

The [eager comparison](evidence/build-doctor-workflow-eager.txt) replaced the dynamic import only during Vite's in-memory build with no output written. The [lazy build](evidence/build-doctor-workflow.txt) is the application build. Code splitting reduced the uncompressed main bundle by 2.39 kB here, while gzipped main increased by 1.26 kB.

The [Chrome network capture](evidence/doctor-panel-network.txt) used Chrome DevTools' 3G setting (2,000 ms latency, 400 kb/s down and up) with caching disabled. It recorded zero DoctorPanel requests on guest or patient routes, including a rejected patient visit to `/doctor`, and one request when a doctor opened the panel. See the Network panel [before doctor sign-in](evidence/doctor-network-throttled-before.png) and [after the doctor route opened](evidence/doctor-network-throttled-after.png).

With the functional panel, the [new Chrome capture](evidence/doctor-workflow-network.txt) again recorded zero requests on guest and patient routes and one request after doctor sign-in. Chrome captured [Asha's panel after check-in](evidence/doctor-workflow-panel.png) and [the patient's updated status](evidence/doctor-workflow-patient-status.png). The [new API smoke run](evidence/doctor-workflow-api.txt) verified that Dev could neither see nor advance Asha's bookings, and received HTTP 403 when attempting to toggle Asha's availability.

To reproduce the exam screenshots, run `npm run build` in `frontend` and capture the terminal line for `DoctorPanel-*.js`. Run `npm run preview`, open its login page in a fresh Chrome tab, and open DevTools **Network**. Enable **Disable cache** and **Preserve log**, select **Slow 3G** (or add a custom profile with 400 kb/s download and upload and 400 ms latency), and filter for `DoctorPanel`. Reload and capture the empty request list, then sign in as the seeded doctor and capture the chunk request after the route changes to `/doctor`.

## Doctor directory cache

`GET /api/v1/doctors` caches the directory for 60 seconds. A successful doctor availability toggle clears the cache. The next GET returns `X-Cache: MISS` and the updated availability.

| X-Cache | Run 1 (ms) | Run 2 (ms) | Run 3 (ms) | Average (ms) |
| --- | ---: | ---: | ---: | ---: |
| MISS | 3.88 | 2.91 | 2.76 | 3.18 |
| HIT | 2.30 | 2.42 | 1.08 | 1.94 |

In this local run, hits averaged 1.24 ms faster because the cache bypassed the MongoDB directory query.

The functional-panel regression run used Asha's linked account for invalidation and measured MISS samples of 8.70, 13.93 and 4.41 ms (9.01 ms average) and HIT samples of 3.73, 2.94 and 2.23 ms (2.97 ms average). These are separate Node localhost timings.

Run `npm test` in `backend` to reproduce the [recorded timings](evidence/cache-smoke.txt). The test uses Node fetch on localhost and measures through JSON parsing. It starts with an empty cache, verifies the first MISS/HIT pair, then toggles availability before each remaining pair and checks the returned doctor data.

Postman response times are pending and are separate from the Node timings above. Import the [Postman collection](evidence/MediSlot.postman_collection.json), set its local `seedPassword` to the password used for seeding, and run the numbered folders in order against the seeded demo API. The cache folder toggles a doctor before each MISS/HIT pair, checks the changed availability, and logs all three samples and averages in the Postman Console. Capture the response status, time and header for both cache outcomes. The collection also includes the booking 201, duplicate 409 and mapped validation 400 requests. Choose a free `bookingDate` or `timeSlot` when repeating the booking sequence.

## Appointment reminder

A successful booking emits `appointment-booked`. The startup listener simulates an SMS with a two-second async delay. In the [server capture](evidence/reminder-console.txt), the request logger recorded HTTP 201 at 15.55 ms and the client received it in 17.60 ms. The reminder completed 2,006 ms after it started. The duplicate request returned HTTP 409 and triggered no second reminder.

To reproduce the ordering, start the API, sign in as a patient and book an available slot. The POST line with HTTP 201 should appear before `[REMINDER] done` in the server console.

## Scaling to three API instances

- Each instance has its own doctor cache, so a toggle can leave the other two serving stale data. Use a shared Redis key and invalidate it after a successful update.
- The process-local EventEmitter can lose pending reminders if an instance crashes. Use a durable queue with a retryable, idempotent worker and a transactional outbox to publish confirmed bookings.
- Separate slot checks and inserts can race. Enforce uniqueness on doctor, UTC day and slot with a MongoDB partial unique index covering booked, checked-in, in-consultation and completed statuses. Map conflicts to HTTP 409.
- Keep API instances interchangeable behind the load balancer by sharing JWT verification configuration and storing booking, cache and job state in external services.

## Final verification and evidence

- Frontend production build and lint passed. Chrome checked registration and login, patient and doctor routing, 401 logout, booking and 409 feedback, combined filters without a new request, in-place cancellation, and layout widths of 390, 768 and 1366 px. See [desktop](evidence/my-appointments-desktop.png), [mobile](evidence/my-appointments-mobile.png), and the [build capture](evidence/build-output.png).
- The [original API test](evidence/final-api-smoke.txt) passed against local MongoDB, including role checks, input validation, cache invalidation, cancellation ownership, slot reuse and status progression. A separate live-server run recorded the [201, 409, mapped 400 and MongoDB readback](evidence/api-and-mongodb-readback.json).
- The Chrome UI calls the captured throttling preset **3G**. Its configured latency and throughput are recorded in the network evidence. The screenshots show the chunk absent before doctor sign-in and fetched after the route opened.
- Postman screenshots and measurements and a Compass/Atlas screenshot remain pending. To capture the MongoDB screenshot, connect Compass to the demo MongoDB URI, open the database in `MONGO_URI`, select `Appointment`, and filter by the `appointmentNo` returned by a fresh 201 request. Capture the saved document and collection name.
