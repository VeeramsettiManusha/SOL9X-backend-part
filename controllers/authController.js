import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Student from "../models/Student.js";

export const signup = async (req, res) => {
	const { name, email, password, role, course } = req.body;

	try {
		// check if user exists
		const existingUser = await User.findOne({ email });
		if (existingUser)
			return res.status(400).json({ message: "User already exists" });

		// create new user
		const user = new User({ name, email, password, role });
		await user.save();

		if (role === "student") {
			const student = new Student({ name, email, course });
			await student.save();
		}

		res.status(201).json({ message: "User created successfully" });
	} catch (err) {
		res.status(500).json({ message: "Signup failed" });
	}
};

export const login = async (req, res) => {
	try {
		const { email, password } = req.body;

		// Find user by email
		const user = await User.findOne({ email });
		if (!user) {
			return res.status(400).json({ message: "Invalid credentials" });
		}

		// Compare password
		const isMatch = await bcrypt.compare(password, user.password);
		if (!isMatch) {
			return res.status(400).json({ message: "Invalid credentials" });
		}

		// Generate JWT token
		const token = jwt.sign(
			{ id: user._id, role: user.role },
			process.env.JWT_SECRET,
			{ expiresIn: "1d" }
		);

		// Send success response with token and role info
		res.status(200).json({
			token,
			user: {
				id: user._id,
				name: user.name,
				email: user.email,
				role: user.role,
			},
		});
	} catch (err) {
		console.error("Login error:", err);
		res.status(500).json({ message: "Server error" });
	}
};
