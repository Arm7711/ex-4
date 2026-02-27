# Event Management System — Backend

Full-featured Node.js backend with Express, MySQL (Sequelize), Socket.io, JWT auth, Multer, and Nodemailer.

---

## Project Structure

```
├── src/
│   ├── server.js                  # Entry point
│   ├── app.js                    # Express app
│   ├── migrate.js                     
│   ├── db/
│   │   └── sequalize.js              # Sequelize connection
│   ├── models/
│   │   ├── index.js
│   │   ├── User.js
│   │   ├── Event.js
│   │   └── EventRegistration.js  # Many-to-many join table
│   ├── socket/
│   │   └── Socket.js             # Socket.io class
│   ├── middlewares/
│   │   ├── auth.js               # JWT validation
│   │   ├── validate.js           # Joi validation
│   │   └── upload.js             # Multer file upload
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── registrationController.js
│   │   └── userController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── events.js
│   │   ├── registrations.js
│   │   └── users.js
│   ├── services/
│   │   ├── mailer.js             # Nodemailer
│   │   └── fileHelper.js
│   └── validations/
│       ├── auth.js
│       └── event.js
├── views/
│   └── email/
│       ├── welcome.ejs
│       ├── registration_confirm.ejs
│       └── event_updated.ejs
├── public/uploads/               # Uploaded files (auto-created)
├── .env.example
└── package.json
```

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy and fill in environment variables
cp .env.example .env

# 3. Run dev server
npm run dev
```

---

## API Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user (auth) |

### Events
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/events` | List events (search: `?title=&location=&page=&limit=`) |
| GET | `/api/events/:id` | Get event detail |
| POST | `/api/events` | Create event (auth, multipart/form-data with `image`) |
| PUT | `/api/events/:id` | Update event (auth, owner or admin) |
| DELETE | `/api/events/:id` | Delete event (auth, owner or admin) |
| GET | `/api/events/:id/export` | Export registrations as XLSX (owner/admin) |

### Registrations
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/registrations/my` | My registered events |
| POST | `/api/registrations/:eventId` | Register for event |
| DELETE | `/api/registrations/:eventId` | Unregister from event |

### Users
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/users/profile` | Get profile |
| POST | `/api/users/avatar` | Upload avatar (multipart, field: `avatar`) |

---

## Authentication

Pass JWT in the `Authorization` header:
```
Authorization: Bearer <your_token>
```

---

## Socket.io Events

Connect with token:
```js
const socket = io('http://localhost:3007', {
  query: { token: 'Bearer <your_token>' }
});

// Listen for real-time event updates
socket.on('event_updated', (data) => {
  console.log(data.message, data.event);
});
```

---

