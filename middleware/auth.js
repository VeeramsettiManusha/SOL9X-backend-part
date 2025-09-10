// // backend/middleware/auth.js
// import jwt from "jsonwebtoken";

// export const authMiddleware = (req, res, next) => {
// 	const token = req.headers["authorization"]?.split(" ")[1];
// 	if (!token) return res.status(401).json({ message: "No token" });

// 	try {
// 		const decoded = jwt.verify(token, process.env.JWT_SECRET);
// 		req.user = decoded;
// 		next();
// 	} catch (err) {
// 		res.status(401).json({ message: "Invalid token" });
// 	}
// };

// export const adminOnly = (req, res, next) => {
// 	if (req.user.role !== "admin")
// 		return res.status(403).json({ message: "Admins only" });
// 	next();
// };
// backend/middleware/auth.js
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const authenticateToken = async (req, res, next) => {
	try {
		const authHeader = req.headers["authorization"];
		const token = authHeader && authHeader.split(" ")[1];

		if (!token) {
			return res.status(401).json({ message: "Access token required" });
		}

		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		const user = await User.findById(decoded.id);

		if (!user) {
			return res.status(401).json({ message: "Invalid token" });
		}

		req.user = user;
		next();
	} catch (error) {
		return res.status(403).json({ message: "Invalid token" });
	}
};

export const requireAdmin = (req, res, next) => {
	if (req.user.role !== "admin") {
		return res.status(403).json({ message: "Admin access required" });
	}
	next();
};
