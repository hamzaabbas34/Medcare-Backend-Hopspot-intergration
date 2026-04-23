
const Appointment = require("../models/Appointment");
const nodemailer = require("nodemailer");
const { syncToHubSpot } = require("../services/hubspot"); // Import the service

exports.createAppointment = async (req, res) => {
	try {
		const data = req.body;
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(data.email)) {
			return res.status(400).json({
				status: "error",
				message: "Please provide a valid email address.",
			});
		}
		const newAppointment = new Appointment(data);
		const savedAppoint = await newAppointment.save();
		// await syncToHubSpot(data);

		const hubspotResult = await syncToHubSpot(data);

		console.log("HubSpot Sync Result:", hubspotResult); // Log the result for debugging
        // VALIDATION: If HubSpot sync returns null, stop the process
        if (!hubspotResult) {
            return res.status(500).json({
                status: "error",
                message: "Failed to sync data to HubSpot. Appointment was not created.",
            });
        }
		const transporter = nodemailer.createTransport({
			service: "gmail",
			auth: {
				user: "hamzaabbasofficial2022@gmail.com",
				pass: "kmcu rvnu sqvg pidl",
			},
		});
		const type = data.isFreeConsultation
			? "FREE 10-MIN CONSULTATION"
			: "PAID APPOINTMENT";
		const adminMail = {
			from: "hamzaabbasofficial2022@gmail.com",
			to: "medcaremonitoringservices@outlook.com",
			subject: `🚨 New Booking: ${data.firstName} ${data.lastName}`,
			html: `<h3>New Request Details:</h3>
                   <p><b>Type:</b> ${type}</p>
                   <p><b>Client:</b> ${data.firstName} ${data.lastName}</p>
                   <p><b>Date:</b> ${data.appointmentDate} at ${
				data.appointmentTime
			}</p>
                   <p><b>Phone:</b> ${data.phone}</p>
                   <p><b>Services:</b> ${data.services.join(", ")}</p>`,
		};
		const userMail = {
			from: "hamzaabbasofficial2022@gmail.com",
			to: data.email,
			subject: `Appointment Confirmed - MedCare`,
			html: `<h2>Hello ${data.firstName},</h2>
                   <p>Your request for a <b>${type}</b> has been received.</p>
                   <p>Our team will contact you at ${data.phone} to finalize the details.</p>
                   <p>Thank you for choosing MedCare.</p>`,
		};
		await transporter.sendMail(adminMail);
		await transporter.sendMail(userMail);
		res.status(201).json({ status: "success", data: savedAppoint });
	} catch (error) {
		res.status(500).json({ status: "error", message: error.message });
	}
};


exports.getAllAppointment = async (req, res) => {
    try {
        const appointments = await Appointment.find();
        res.status(200).json({
            success: true,
            count: appointments.length,
            data: appointments
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error: Could not retrieve appointments",
            error: error.message
        });
    }
};

exports.getBookedSlots = async (req, res) => {
    try {
        const { date } = req.query; 
        const booked = await Appointment.find({ appointmentDate: date })
                                        .select('appointmentTime -_id');
        const bookedSlots = booked.map(app => app.appointmentTime);

        res.status(200).json({
            success: true,
            bookedSlots
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};