const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

// DATABASE CONNECTION
const connectDB = require("./config/db");

// ROUTE IMPORTS
const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const customerRoutes = require("./routes/customerRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const storeSettingsRoutes = require("./routes/storeSettingsRoutes");
const cartRoutes = require("./routes/cartRoutes");

// EXPRESS APP
const app = express();

// CORS CONFIGURATION
const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header, such as Postman or server-to-server calls.
    if (!origin) {
      return callback(null, true);
    }

    // Allow configured frontend origins.
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // Allow localhost and 127.0.0.1 on any port during local development.
    try {
      const parsedOrigin = new URL(origin);
      const isLocalhost =
        parsedOrigin.hostname === "localhost" ||
        parsedOrigin.hostname === "127.0.0.1";

      if (isLocalhost) {
        return callback(null, true);
      }
    } catch (error) {
      // Invalid Origin header will be rejected below.
    }

    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

// MIDDLEWARE
app.use(cors(corsOptions));
app.use(express.json());

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/store-settings", storeSettingsRoutes);
app.use("/api/cart", cartRoutes);

// HOME ROUTE
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ShopSphere API is running successfully!",
  });
});

// API 404 HANDLER
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// CENTRALIZED ERROR HANDLER
app.use((error, req, res, next) => {
  console.error("Server error:", error);

  // Malformed JSON request body
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON in request body",
    });
  }

  // CORS rejection
  if (error.message === "Not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed",
    });
  }

  const statusCode = error.statusCode || error.status || 500;

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal server error"
        : error.message || "Something went wrong",
  });
});

// START SERVER
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("ShopSphere API is ready!");
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();