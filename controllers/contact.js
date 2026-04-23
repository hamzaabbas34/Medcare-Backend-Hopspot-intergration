const Contact = require("../models/Contact");
const nodemailer = require("nodemailer");

exports.contactUs = async (req, res) => {
	try {
		const data = req.body;

		// 1️⃣ Save to Database
		const contact = new Contact(data);
		await contact.save();

		// 2️⃣ Create Transporter
		const transporter = nodemailer.createTransport({
			service: "gmail",
			auth: {
				user: "hamzaabbasofficial2022@gmail.com",
				pass: "kmcu rvnu sqvg pidl",
			},
		});

		// 3️⃣ Admin Email
		const adminMail = {
			from: "hamzaabbasofficial2022@gmail.com",
			to: "medcaremonitoringservices@outlook.com",
			subject: `📩 New Contact Message from ${data.firstName} ${data.lastName}`,
			html: `
        <h2>New Contact Request</h2>
        <p><strong>Name:</strong> ${data.firstName} ${data.lastName}</p>
        <p><strong>Email:</strong> ${data.email}</p>

        <p><strong>Message:</strong></p>
        <p>${data.message}</p>
      `,
		};

		// 4️⃣ User Confirmation Email
		const userMail = {
			from: "hamzaabbasofficial2022@gmail.com",
			to: data.email,
			subject: "We received your message",
			html: `
        <h3>Hi ${data.firstName},</h3>
        <p>Thank you for contacting us. We have received your message and will get back to you soon.</p>
        <br/>
        <p><strong>Your Message:</strong></p>
        <p>${data.message}</p>
        <br/>
        <p>Best Regards,<br/>Support Team</p>
      `,
		};

		// 5️⃣ Send Emails
		await transporter.sendMail(adminMail);
		await transporter.sendMail(userMail);

		res.status(200).json({
			success: true,
			message: "Message sent successfully",
		});
	} catch (error) {
		console.error(error);
		res.status(500).json({
			success: false,
			message: "Something went wrong",
		});
	}
};
