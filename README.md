# MediSlot Clinic Appointment Booking System
AWDF External Exam - Set B , Id :  24CS032 , Name: Khushi Ka.Patel

## Run locally

1. Start MongoDB locally on port 27017. Use `backend/.env.example` to create `backend/.env` and set `JWT_SECRET` to a random value, for example with `node -p "require('crypto').randomBytes(48).toString('hex')"`. Adjust `MONGO_URI` if needed.
2. In `backend`, run `npm ci` and `npm start`. The API uses `http://localhost:5000/api/v1` by default.
3. In `frontend`, copy `.env.example` to `.env`, then run `npm ci` and `npm run dev`. Open the URL printed by Vite and sign in or create a patient account.

## Seed and verify

In `backend`, set the process environment variable `SEED_PASSWORD` to a local test password, then run `npm run seed`. This creates three demo doctors and sets the chosen password on the demo accounts `patient@medislot.test` and `doctor@medislot.test`.

Run `npm test` from `backend` with local MongoDB running. The smoke test creates and drops its own randomly named test database and uses an ephemeral HTTP port.

## Richardson Maturity Model

The API reaches Level 2 using resource URLs, HTTP methods and meaningful HTTP status codes.
Clients discover actions from API documentation, so the API has no Level 3 hypermedia controls.

## Doctor Panel bundle comparison

| Doctor Panel loading | Main JS | Gzip |
| --- | ---: | ---: |
| Before, eager | 343.59 kB | 111.18 kB |
| After, lazy | 344.95 kB | 111.80 kB |

Measured with Vite 8.4.2 using `npm run build`. See the [before build](evidence/build-before.txt) and [after build](evidence/build-after.txt). The after build emits a separate 0.66 kB DoctorPanel chunk (0.36 kB gzip); the main bundle grew by 1.36 kB in this build.

The [Chrome network capture](evidence/doctor-panel-network.txt) used disabled browser caching and a custom 3G throttle. It recorded zero DoctorPanel requests on guest or patient routes, including a rejected patient visit to `/doctor`, and one request when a doctor opened the panel.

To reproduce the exam screenshots, run `npm run build` in `frontend` and capture the terminal line for `DoctorPanel-*.js`. Run `npm run preview`, open its login page in a fresh Chrome tab, and open DevTools **Network**. Enable **Disable cache** and **Preserve log**, select **Slow 3G** (or add a custom profile with 400 kb/s download and upload and 400 ms latency), and filter for `DoctorPanel`. Reload and capture the empty request list, then sign in as the seeded doctor and capture the chunk request after the route changes to `/doctor`.

## Doctor directory cache

`GET /api/v1/doctors` caches the directory for 60 seconds. A successful doctor availability toggle clears the cache. The next GET returns `X-Cache: MISS` and the updated availability.

| X-Cache | Run 1 (ms) | Run 2 (ms) | Run 3 (ms) | Average (ms) |
| --- | ---: | ---: | ---: | ---: |
| MISS | 3.88 | 2.91 | 2.76 | 3.18 |
| HIT | 2.30 | 2.42 | 1.08 | 1.94 |

In this local run, hits averaged 1.24 ms faster because the cache bypassed the MongoDB directory query.

Run `npm test` in `backend` to reproduce the [recorded timings](evidence/cache-smoke.txt). The test uses Node fetch on localhost and measures through JSON parsing. It starts with an empty cache, verifies the first MISS/HIT pair, then toggles availability before each remaining pair and checks the returned doctor data.

To collect the Postman screenshots, send GET `http://localhost:5000/api/v1/doctors` after restarting the API. Capture the response time and `X-Cache: MISS` header, then repeat the GET for `HIT`. Before each additional pair, authenticate as the seeded doctor and PATCH `/api/v1/doctors/:id` with that doctor's Bearer token to clear the cache.

## Concurrent booking

The slot lookup and insert are separate operations. Two simultaneous requests, including requests handled by different instances, can both see an empty slot and insert a booking.
For deployment, enforce one active booking per doctor, date and slot with a MongoDB partial unique index and map collisions to HTTP 409. Exclude cancelled records from that index so the slot can be reused.
