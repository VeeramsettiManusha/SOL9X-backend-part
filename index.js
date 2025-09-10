// import express from "express";
// import dotenv from "dotenv";
// import mongoose from "mongoose";
// import authRoutes from "./routes/auth.js"; // ✅ correct path

// dotenv.config();
// const app = express();

// app.use(express.json());
// app.use("/api/auth", authRoutes);

// mongoose
// 	.connect(process.env.MONGO_URI)
// 	.then(() => console.log("✅ MongoDB connected"))
// 	.catch((err) => console.error("❌ MongoDB connection failed:", err));

// app.listen(process.env.PORT, () =>
// 	console.log(`🚀 Server running on port ${process.env.PORT}`)
// );
// backend/server.js
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";
import studentRoutes from "./routes/students.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
mongoose
	.connect(process.env.MONGO_URI)
	.then(() => console.log("MongoDB connected"))
	.catch((err) => console.log("MongoDB connection error:", err));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);

// Test route
app.get("/", (req, res) => {
	res.json({ message: "MERN Auth Server is running!" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
});
