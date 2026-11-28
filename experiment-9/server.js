require("dotenv").config();

const path = require("node:path");
const bcrypt = require("bcryptjs");
const cookieParser = require("cookie-parser");
const express = require("express");
const { rateLimit } = require("express-rate-limit");
const helmet = require("helmet");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const JWT_COOKIE = "lab_auth";
const TOKEN_LIFETIME = "1h";
const COOKIE_MAX_AGE = 60 * 60 * 1000;

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
        email: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 254 },
        password: { type: String, required: true, select: false }
    },
    { timestamps: true }
);

const User = mongoose.model("User", userSchema);

app.disable("x-powered-by");
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                "upgrade-insecure-requests":
                    process.env.NODE_ENV === "production" ? [] : null
            }
        }
    })
);
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many attempts. Wait 15 minutes and try again." }
});

function publicUser(user) {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
    };
}

function issueToken(user) {
    return jwt.sign(
        { sub: user._id.toString() },
        process.env.JWT_SECRET,
        { expiresIn: TOKEN_LIFETIME }
    );
}

function setAuthCookie(response, token) {
    response.cookie(JWT_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: COOKIE_MAX_AGE
    });
}

function clearAuthCookie(response) {
    response.clearCookie(JWT_COOKIE, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/"
    });
}

async function requireUser(request, response, next) {
    const token = request.cookies[JWT_COOKIE];
    if (!token) {
        return response.status(401).json({ error: "Please log in to continue." });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(payload.sub).select("name email createdAt");
        if (!user) {
            clearAuthCookie(response);
            return response.status(401).json({ error: "Your session has expired. Please log in again." });
        }
        request.user = user;
        next();
    } catch {
        clearAuthCookie(response);
        response.status(401).json({ error: "Your session is invalid or has expired. Please log in again." });
    }
}

app.get("/api/health", (request, response) => {
    response.json({
        status: mongoose.connection.readyState === 1 ? "ready" : "connecting",
        database: "MongoDB"
    });
});

app.post("/api/auth/register", authLimiter, async (request, response, next) => {
    try {
        const { name, email, password } = request.body || {};
        const cleanName = typeof name === "string" ? name.trim() : "";
        const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

        if (cleanName.length < 2 || cleanName.length > 60) {
            return response.status(400).json({ error: "Name must be between 2 and 60 characters." });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 254) {
            return response.status(400).json({ error: "Enter a valid email address." });
        }
        if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
            return response.status(400).json({ error: "Password must be at least 8 characters and no more than 72 bytes." });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({ name: cleanName, email: cleanEmail, password: passwordHash });
        setAuthCookie(response, issueToken(user));
        response.status(201).json({ user: publicUser(user) });
    } catch (error) {
        if (error.code === 11000) {
            return response.status(409).json({ error: "An account with that email already exists." });
        }
        if (error.name === "ValidationError") {
            return response.status(400).json({ error: "Please check the account details and try again." });
        }
        next(error);
    }
});

app.post("/api/auth/login", authLimiter, async (request, response, next) => {
    try {
        const { email, password } = request.body || {};
        const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
        if (!cleanEmail || typeof password !== "string" || !password) {
            return response.status(400).json({ error: "Enter your email and password." });
        }

        const user = await User.findOne({ email: cleanEmail }).select("+password");
        const passwordMatches = user && await bcrypt.compare(password, user.password);
        if (!passwordMatches) {
            return response.status(401).json({ error: "Email or password is incorrect." });
        }

        setAuthCookie(response, issueToken(user));
        response.json({ user: publicUser(user) });
    } catch (error) {
        next(error);
    }
});

app.get("/api/auth/me", requireUser, (request, response) => {
    response.json({ user: publicUser(request.user) });
});

app.post("/api/auth/logout", (request, response) => {
    clearAuthCookie(response);
    response.json({ message: "You have been logged out." });
});

app.use("/api", (request, response) => {
    response.status(404).json({ error: "API route not found." });
});

app.use((error, request, response, next) => {
    if (response.headersSent) return next(error);
    if (error.type === "entity.parse.failed") {
        return response.status(400).json({ error: "Request body must be valid JSON." });
    }
    console.error(error);
    response.status(500).json({ error: "The server could not complete that request." });
});

async function startServer() {
    if (!process.env.MONGODB_URI) {
        throw new Error("Set MONGODB_URI in experiment-9/.env before starting the server.");
    }
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
        throw new Error("Set JWT_SECRET in experiment-9/.env to a random value at least 32 characters long.");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    app.listen(PORT, () => {
        console.log("Experiment 9 is running at http://localhost:" + PORT);
        console.log("MongoDB connection is ready.");
    });
}

if (require.main === module) {
    startServer().catch((error) => {
        console.error("Could not start Experiment 9:", error.message);
        process.exitCode = 1;
    });
}

module.exports = { app, User, requireUser, startServer };
