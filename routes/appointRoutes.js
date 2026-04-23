const express = require("express");
const router = express.Router();
const appointController = require("../controllers/appointController");

router.post("/appointment", appointController.createAppointment);
router.get("/appointment", appointController.getAllAppointment);
router.get("/appointment/booked-slots", appointController.getBookedSlots);
module.exports = router;
