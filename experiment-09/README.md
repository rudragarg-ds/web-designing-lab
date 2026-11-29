# Experiment 9: User Authentication with JWT

# Experiment 9: User Authentication with JWT

## Experiment description

Implement user authentication in a web app using Node.js, Express.js, MongoDB, and JWT for secure login/logout functionality.

## Aim

Build a web app with signup, login, logout, and a protected account route using **Node.js**, **Express.js**, **MongoDB**, and **JSON Web Tokens**.

## What the practical demonstrates

- User registration with email validation and duplicate-account handling
- Password hashing with bcrypt before the user is stored in MongoDB
- Login with a signed JWT that expires after one hour
- An HttpOnly, SameSite cookie for the session token
- A protected `GET /api/auth/me` route
- Logout by clearing the authentication cookie
- Rate limiting for registration and login attempts

The browser does not put the token in localStorage or sessionStorage. The example is suitable for a local practical demonstration; it is not a substitute for a production security review.

## Requirements

- Node.js 18 or newer and npm
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup

1. Open a terminal in the `experiment-9` folder.
2. Install the dependencies:

   ```sh
   npm install
   ```

3. Copy `.env.example` to a new file named `.env`.
4. Set `MONGODB_URI` to your local MongoDB connection string or Atlas URI.
5. Replace `JWT_SECRET` with a private random value of at least 32 characters. For example, run `openssl rand -base64 48` in a terminal and paste its output into `.env`. Do not commit `.env`.
6. Start the app:

   ```sh
   npm start
   ```

7. Open **http://localhost:3001**. Keep the terminal and MongoDB running while you demonstrate it.

## Practical demonstration

1. Select **Create account**, enter a name, email, and password of at least 8 characters.
2. The page switches to the account view after successful registration.
3. Refresh the page. The protected session is restored from the HttpOnly cookie.
4. Select **Log out**. The cookie is cleared.
5. Log in again with the same email and password.
6. Open **http://localhost:3001/api/auth/me** in a separate browser tab while signed in to see the protected user response. After logging out, the route returns HTTP 401.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check server and MongoDB status |
| POST | `/api/auth/register` | Create account and start a session |
| POST | `/api/auth/login` | Verify password and start a session |
| GET | `/api/auth/me` | Return the signed-in user (protected) |
| POST | `/api/auth/logout` | Clear the session cookie |

## Project tree

```text
experiment-9/
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Security notes

- Password hashes use bcrypt with a cost factor of 12; plaintext passwords are never stored.
- JWTs are signed with a secret read from `.env` and expire after one hour.
- The token is held in an HttpOnly, SameSite=Strict cookie. In production, the Secure cookie flag is enabled when `NODE_ENV=production`.
- Login and registration are rate limited.
- Keep MongoDB credentials and the JWT secret private. Never commit `.env`.
