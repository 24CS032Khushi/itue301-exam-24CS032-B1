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

## Frontend bundle baseline

| Doctor Panel loading | Main JS | Gzip |
| --- | ---: | ---: |
| Eager | 343.59 kB | 111.18 kB |

Measured with `npm run build` in `frontend`.

## Concurrent booking

The slot lookup and insert are separate operations. Two simultaneous requests, including requests handled by different instances, can both see an empty slot and insert a booking.
For deployment, enforce one active booking per doctor, date and slot with a MongoDB partial unique index and map collisions to HTTP 409. Exclude cancelled records from that index so the slot can be reused.
