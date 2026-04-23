const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
	services: [String],
	appointmentDate: { type: String, required: true },
	appointmentTime: { type: String, required: true },
	details: { type: String },
	firstName: { type: String, required: true },
	lastName: { type: String, required: true },
	email: { type: String, required: true },
	phone: { type: String, required: true },
	isFreeConsultation: { type: Boolean, default: false },
	status: { type: String, default: "pending" },
	createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Appointment", appointmentSchema);
