require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const appointRoutes = require("./routes/appointRoutes");
const contactRoutes = require("./routes/contact");

const app = express();

// Middleware
app.use(cors("*"));
app.use(express.json());
// Routes
app.use("/api", appointRoutes);
app.use("/api", contactRoutes);
// Database Connection

app.get("/", (req, res) => {
	res.send("Welcome to MedCare API");
});
mongoose
	.connect(
		"mongodb+srv://5kiptvprovider_db_user:OMWQC7U85L4eDjMT@cluster0.hk0ffvy.mongodb.net/medcare",
	)
	.then(() => console.log("✅ MongoDB Connected (SSL Bypass Active)"))
	.catch((err) => {
		console.log("❌ DB Error:", err.message);
		console.log(
			"Tip: Check if your IP is whitelisted in MongoDB Atlas (0.0.0.0/0)",
		);
	});
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
