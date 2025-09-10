// backend/routes/students.js
import express from "express";
import Student from "../models/Student.js";
import User from "../models/User.js";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Get all students (Admin only)
router.get("/", authenticateToken, requireAdmin, async (req, res) => {
	try {
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 10;
		const skip = (page - 1) * limit;

		const students = await Student.find().skip(skip).limit(limit);
		const total = await Student.countDocuments();

		res.json({
			students,
			totalPages: Math.ceil(total / limit),
			currentPage: page,
			total,
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

// Get student profile (Student can see only their own)
router.get("/profile", authenticateToken, async (req, res) => {
	try {
		const student = await Student.findOne({ email: req.user.email });
		if (!student) {
			return res.status(404).json({ message: "Student profile not found" });
		}
		res.json(student);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

// Get specific student by ID (Admin only)
router.get("/:id", authenticateToken, requireAdmin, async (req, res) => {
	try {
		const student = await Student.findById(req.params.id);
		if (!student) {
			return res.status(404).json({ message: "Student not found" });
		}
		res.json(student);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

// Create new student (Admin only)
router.post("/", authenticateToken, requireAdmin, async (req, res) => {
	try {
		const { name, email, course } = req.body;

		// Check if student already exists
		const existingStudent = await Student.findOne({ email });
		if (existingStudent) {
			return res
				.status(400)
				.json({ message: "Student with this email already exists" });
		}

		const student = new Student({
			name,
			email,
			course,
			enrollmentDate: new Date(),
		});

		await student.save();
		res.status(201).json(student);
	} catch (error) {
		res.status(400).json({ error: error.message });
	}
});

// Update student (Admin can update any, Student can update only their own)
router.put("/:id", authenticateToken, async (req, res) => {
	try {
		const { name, email, course } = req.body;
		const studentId = req.params.id;

		// If user is not admin, they can only update their own profile
		if (req.user.role !== "admin") {
			const student = await Student.findById(studentId);
			if (!student || student.email !== req.user.email) {
				return res
					.status(403)
					.json({ message: "You can only update your own profile" });
			}
		}

		const updatedStudent = await Student.findByIdAndUpdate(
			studentId,
			{ name, email, course },
			{ new: true, runValidators: true }
		);

		if (!updatedStudent) {
			return res.status(404).json({ message: "Student not found" });
		}

		res.json(updatedStudent);
	} catch (error) {
		res.status(400).json({ error: error.message });
	}
});

// Update own profile (Student only)
router.put("/profile/update", authenticateToken, async (req, res) => {
	try {
		if (req.user.role !== "student") {
			return res
				.status(403)
				.json({ message: "This endpoint is for students only" });
		}

		const { name, email, course } = req.body;

		const updatedStudent = await Student.findOneAndUpdate(
			{ email: req.user.email },
			{ name, email, course },
			{ new: true, runValidators: true }
		);

		if (!updatedStudent) {
			return res.status(404).json({ message: "Student profile not found" });
		}

		// Update user email if changed
		if (email !== req.user.email) {
			await User.findByIdAndUpdate(req.user._id, { email });
		}

		res.json(updatedStudent);
	} catch (error) {
		res.status(400).json({ error: error.message });
	}
});

// Delete student (Admin only)
router.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
	try {
		const student = await Student.findByIdAndDelete(req.params.id);
		if (!student) {
			return res.status(404).json({ message: "Student not found" });
		}
		res.json({ message: "Student deleted successfully" });
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

export default router;
