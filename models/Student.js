import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
	user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
	course: { type: String, required: true },
	enrollmentDate: { type: Date, default: Date.now },
});

export default mongoose.model("Student", studentSchema);
