# Guard Dai — Guards API Documentation 🔒

Comprehensive documentation for the Guard-related endpoints in the Guard Dai backend. This file focuses on Guard authentication and profile endpoints: registration, login, profile, and logout.

---

## Base URL 🚦

- Local development: `http://localhost:3000`
- Base URL is configurable with the `PORT` environment variable (see `server.js`).

---

## Authentication 🔐

- This API uses **JWT (JSON Web Tokens)** for authentication.
- Tokens are signed with `process.env.JWT_SECRET` and expire after **24 hours**.
- Tokens can be supplied via the `Authorization` header using the `Bearer <token>` scheme or via a cookie named `token`.
  - Example header:
    - `Authorization: Bearer eyJhbGciOiJI...`
  - Example cookie:
    - `Cookie: token=eyJhbGciOiJI...`
- Token blacklisting is implemented using the `BlacklistToken` collection. When a guard logs out, their token is saved in the blacklist and subsequent uses of that token will return `401 Unauthorized`. Blacklisted tokens automatically expire from the DB after 24 hours.

---

## Endpoints 📚

> All endpoints below live under the `/guards` route (e.g., `POST /guards/register`).

### 1) POST /guards/register

- **Description:** Register a new guard account. Returns an auth token and the created guard object.
- **Method & URL:** `POST /guards/register`

#### Required Headers
- `Content-Type: application/json`

#### Request Body (JSON example)
```json
{
  "fullname": { "firstname": "John", "lastname": "Doe" },
  "email": "john.doe@example.com",
  "password": "SuperSecret123",
  "phone": "0123456789",
  "status": "inactive",
  "experience": 2,
  "documents": { "idProof": "https://example.com/id.jpg", "policeVerification": true },
  "availability": { "from": "2026-01-01T08:00:00Z", "to": "2026-01-01T17:00:00Z" },
  "address": "123 Guard Street, City, Country"
}
```

#### Success Response (201 Created)
```json
{
  "token": "<jwt-token>",
  "guard": {
    "_id": "60a7b2...",
    "fullname": { "firstname": "John", "lastname": "Doe" },
    "email": "john.doe@example.com",
    "phone": "0123456789",
    "role": "guard",
    "status": "inactive",
    "experience": 2,
    "documents": { "idProof": "https://example.com/id.jpg", "policeVerification": true },
    "availability": { "from": "2026-01-01T08:00:00.000Z", "to": "2026-01-01T17:00:00.000Z" },
    "address": "123 Guard Street, City, Country",
    "rating": 0,
    "isBlocked": false,
    "createdAt": "2026-01-01T12:00:00.000Z",
    "updatedAt": "2026-01-01T12:00:00.000Z"
  }
}
```

> Note: The password stored in the DB is hashed and is not returned in responses.

#### Error Responses (examples)
- **Validation errors (400 Bad Request)** — when input fails validation
```json
{
  "errors": [
    { "msg": "Invalid Email", "param": "email", "location": "body" },
    { "msg": "Password must be at least 6 characters long", "param": "password", "location": "body" }
  ]
}
```

- **Conflict / Already exists (400 Bad Request)** — when an account with the email already exists
```json
{ "message": "Guard already exists" }
```

- **Server error (500 Internal Server Error)**
```json
{ "message": "Registration failed", "error": "<error message>" }
```

---

### 2) POST /guards/login

- **Description:** Authenticate guard and obtain a JWT token.
- **Method & URL:** `POST /guards/login`

#### Required Headers
- `Content-Type: application/json`

#### Request Body (JSON example)
```json
{
  "email": "john.doe@example.com",
  "password": "SuperSecret123"
}
```

#### Success Response (200 OK)
```json
{
  "token": "<jwt-token>",
  "guard": {
    "_id": "60a7b2...",
    "fullname": { "firstname": "John", "lastname": "Doe" },
    "email": "john.doe@example.com",
    "phone": "0123456789",
    "role": "guard",
    "status": "inactive",
    "experience": 2
  }
}
```

#### Error Responses (examples)
- **Validation errors (400 Bad Request)**
```json
{
  "errors": [
    { "msg": "Invalid Email", "param": "email", "location": "body" }
  ]
}
```

- **Unauthorized (401)** — invalid credentials
```json
{ "message": "Invalid email or password" }
```

- **Server error (500 Internal Server Error)**
```json
{ "message": "Login failed", "error": "<error message>" }
```

---

### 3) GET /guards/profile

- **Description:** Retrieve the currently authenticated guard's profile.
- **Method & URL:** `GET /guards/profile`

#### Required Headers
- `Authorization: Bearer <token>` OR `Cookie: token=<token>`

#### Success Response (200 OK)
```json
{
  "_id": "60a7b2...",
  "fullname": { "firstname": "John", "lastname": "Doe" },
  "email": "john.doe@example.com",
  "phone": "0123456789",
  "role": "guard",
  "status": "inactive",
  "experience": 2,
  "documents": { "policeVerification": true },
  "availability": { "from": "2026-01-01T08:00:00.000Z", "to": "2026-01-01T17:00:00.000Z" },
  "address": "123 Guard Street, City, Country"
}
```

#### Error Responses (examples)
- **Unauthorized (401)** — no token, invalid token, or blacklisted token
```json
{ "message": "Unauthorized" }
```

- **Not Found (401)** — guard not found for token
```json
{ "message": "Guard not found!" }
```

---

### 4) GET /guards/logout

- **Description:** Log out the authenticated guard. The current token will be blacklisted and the `token` cookie cleared.
- **Method & URL:** `GET /guards/logout`

#### Required Headers
- `Authorization: Bearer <token>` OR `Cookie: token=<token>`

#### Success Response (200 OK)
```json
{ "message": "Logout Successfully" }
```

#### Error Responses (examples)
- **Unauthorized (401)** — missing or blacklisted token
```json
{ "message": "Unauthorized" }
```

- **Server error (500 Internal Server Error)** — failure while saving blacklist entry
```json
{ "message": "Logout failed!", "error": "<error message>" }
```

---

## Validation Rules 📋

| Field | Rules | Notes |
| --- | --- | --- |
| `fullname.firstname` | required, min length 3 | string |
| `fullname.lastname` | optional, min length 3 | string |
| `email` | required, valid email format | unique, lowercase |
| `password` | required, min length 6 | hashed before saving |
| `phone` | required, min length 10 | unique |
| `status` | optional, one of `active`, `inactive`, `busy` | default: `inactive` |
| `experience` | optional, integer >= 0 | number |
| `documents.policeVerification` | optional, boolean | boolean |
| `documents.idProof` | optional, string (URL or filename) | string |
| `availability.from` | optional, ISO date | date |
| `availability.to` | optional, ISO date | date |

---

## Notes & Implementation Details 💡

> **Password hashing**

- Passwords are hashed using **bcrypt** (salt rounds = 10) before being stored in the database.

> **JWT expiration**

- JWTs are issued with a **24-hour** expiration (`expiresIn: "24h"`). Clients should refresh/re-login as appropriate.

> **Token blacklisting**

- on logout, the server stores the token in `BlacklistToken` and clears the `token` cookie. The blacklist collection has an automatic TTL of **24 hours** so blacklisted tokens are removed after that time.

> **Optional fields**

- Fields such as `fullname.lastname`, `documents`, `availability`, `experience`, and `address` are optional when registering. Validation rules still apply when present.

> **Status options**

- Valid `status` values are: `active`, `inactive`, `busy` (default is `inactive`).

---

## Example cURL snippets 🔧

- Register
```bash
curl -X POST http://localhost:3000/guards/register \
  -H "Content-Type: application/json" \
  -d '{"fullname":{"firstname":"John"},"email":"john.doe@example.com","password":"SuperSecret123","phone":"0123456789"}'
```

- Login
```bash
curl -X POST http://localhost:3000/guards/login -H "Content-Type: application/json" -d '{"email":"john.doe@example.com","password":"SuperSecret123"}'
```

- Profile (with header)
```bash
curl -H "Authorization: Bearer <jwt-token>" http://localhost:3000/guards/profile
```

- Logout (with cookie)
```bash
curl -b "token=<jwt-token>" http://localhost:3000/guards/logout
```

---

If you would like, I can also add example requests to the Postman format, or create a `docs/` folder with OpenAPI spec for these routes. ✅

---


---
---
---

# Client Dai — Clients API Documentation 🔑

Comprehensive documentation for the Client-related endpoints in the Guard Dai backend. This file covers Client authentication and profile endpoints: registration, login, profile, and logout.

---

## Base URL 🚦

- Local development: `http://localhost:3000`
- Base URL is configurable with the `PORT` environment variable (see `server.js`).

---

## Authentication 🔐

- The API uses **JWT (JSON Web Tokens)** for authentication.
- Tokens are signed with `process.env.JWT_SECRET` and expire after **24 hours**.
- Tokens may be supplied via the `Authorization` header using the `Bearer <token>` scheme or via a cookie named `token`.
  - Example header: `Authorization: Bearer eyJhbGciOiJI...`
  - Example cookie: `Cookie: token=eyJhbGciOiJI...`
- Token blacklisting is implemented using the `BlacklistToken` collection. When a client logs out, their token is saved in the blacklist and subsequent uses of that token will return `401 Unauthorized`. Blacklisted tokens automatically expire from the DB after 24 hours.

---

## Endpoints 📚

> All endpoints below live under the `/clients` route (e.g., `POST /clients/register`).

### 1) POST /clients/register

- **Description:** Register a new client account. Returns an auth token and the created client object.
- **Method & URL:** `POST /clients/register`

#### Required Headers
- `Content-Type: application/json`

#### Request Body (JSON example)
```json
{
  "fullname": { "firstname": "Jane", "lastname": "Doe" },
  "email": "jane.doe@example.com",
  "phone": "0123456789",
  "password": "ClientPass123",
  "address": "456 Client Lane, City, Country"
}
```

#### Success Response (201 Created)
```json
{
  "token": "<jwt-token>",
  "client": {
    "_id": "60a7b2...",
    "fullname": { "firstname": "Jane", "lastname": "Doe" },
    "email": "jane.doe@example.com",
    "phone": "0123456789",
    "role": "client",
    "address": "456 Client Lane, City, Country",
    "isBlocked": false,
    "createdAt": "2026-01-01T12:00:00.000Z",
    "updatedAt": "2026-01-01T12:00:00.000Z"
  }
}
```

> Note: The password stored in the DB is hashed and is not returned in responses.

#### Error Responses (examples)
- **Validation errors (400 Bad Request)**
```json
{
  "errors": [
    { "msg": "Invalid Email", "param": "email", "location": "body" },
    { "msg": "First name must be at least 3 characters", "param": "fullname.firstname", "location": "body" }
  ]
}
```

- **Conflict / Already exists (400 Bad Request)** — when an account with the email already exists
```json
{ "message": "Client Already Exist" }
```

- **Server error (500 Internal Server Error)**
```json
{ "message": "Registration failed", "error": "<error message>" }
```

---

### 2) POST /clients/login

- **Description:** Authenticate client and obtain a JWT token.
- **Method & URL:** `POST /clients/login`

#### Required Headers
- `Content-Type: application/json`

#### Request Body (JSON example)
```json
{
  "email": "jane.doe@example.com",
  "password": "ClientPass123"
}
```

#### Success Response (200 OK)
```json
{
  "token": "<jwt-token>",
  "client": {
    "_id": "60a7b2...",
    "fullname": { "firstname": "Jane", "lastname": "Doe" },
    "email": "jane.doe@example.com",
    "phone": "0123456789",
    "role": "client"
  }
}
```

#### Error Responses (examples)
- **Validation errors (400 Bad Request)**
```json
{
  "errors": [
    { "msg": "Invalid Email", "param": "email", "location": "body" }
  ]
}
```

- **Unauthorized (401)** — invalid credentials
```json
{ "message": "Invalid client or password" }
```

- **Server error (500 Internal Server Error)**
```json
{ "message": "Login failed", "error": "<error message>" }
```

---

### 3) GET /clients/profile

- **Description:** Retrieve the currently authenticated client's profile.
- **Method & URL:** `GET /clients/profile`

#### Required Headers
- `Authorization: Bearer <token>` OR `Cookie: token=<token>`

#### Success Response (200 OK)
```json
{
  "_id": "60a7b2...",
  "fullname": { "firstname": "Jane", "lastname": "Doe" },
  "email": "jane.doe@example.com",
  "phone": "0123456789",
  "role": "client",
  "address": "456 Client Lane, City, Country",
  "isBlocked": false
}
```

#### Error Responses (examples)
- **Unauthorized (401)** — no token, invalid token, or blacklisted token
```json
{ "message": "Unauthorized" }
```

- **Not Found (401)** — client not found for token
```json
{ "message": "Client not found!" }
```

---

### 4) GET /clients/logout

- **Description:** Log out the authenticated client. The current token will be blacklisted and the `token` cookie cleared.
- **Method & URL:** `GET /clients/logout`

#### Required Headers
- `Authorization: Bearer <token>` OR `Cookie: token=<token>`

#### Success Response (200 OK)
```json
{ "message": "Logout Successful!" }
```

#### Error Responses (examples)
- **Unauthorized (401)** — missing or blacklisted token
```json
{ "message": "Unauthorized" }
```

- **Server error (500 Internal Server Error)** — failure while saving blacklist entry
```json
{ "message": "Logout Failed!", "error": "<error message>" }
```

---

## Validation Rules 📋

| Field | Rules | Notes |
| --- | --- | --- |
| `fullname.firstname` | required, min length 3 | string |
| `fullname.lastname` | optional, min length 3 | string |
| `email` | required, valid email format, min length 5 | unique, lowercase |
| `password` | required, min length 6 | hashed before saving |
| `phone` | required, min length 10 | unique |
| `address` | optional | string |

---

## Notes & Implementation Details 💡

> **Password hashing**

- Passwords are hashed using **bcrypt** (salt rounds = 10) before being stored in the database.

> **JWT expiration**

- JWTs are issued with a **24-hour** expiration (`expiresIn: "24h"`). Clients should refresh/re-login as appropriate.

> **Token blacklisting**

- On logout, the server stores the token in `BlacklistToken` and clears the `token` cookie. The blacklist collection has an automatic TTL of **24 hours** so blacklisted tokens are removed after that time.

> **Optional fields**

- Fields such as `fullname.lastname` and `address` are optional when registering. Validation rules still apply when present.

> **Role**

- Clients are assigned the role `client` by default on creation.

---

## Example cURL snippets 🔧

- Register
```bash
curl -X POST http://localhost:3000/clients/register \
  -H "Content-Type: application/json" \
  -d '{"fullname":{"firstname":"Jane"},"email":"jane.doe@example.com","password":"ClientPass123","phone":"0123456789"}'
```

- Login
```bash
curl -X POST http://localhost:3000/clients/login -H "Content-Type: application/json" -d '{"email":"jane.doe@example.com","password":"ClientPass123"}'
```

- Profile (with header)
```bash
curl -H "Authorization: Bearer <jwt-token>" http://localhost:3000/clients/profile
```

- Logout (with cookie)
```bash
curl -b "token=<jwt-token>" http://localhost:3000/clients/logout
```

---

If you'd like, I can also add example requests to a Postman collection or generate an OpenAPI (Swagger) spec for these routes. ✅

---



