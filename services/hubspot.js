

const hubspot = require("@hubspot/api-client");

// Initialize the client
const hubspotClient = new hubspot.Client({
	apiKey: process.env.HUBSPOT_API_KEY,
});

exports.syncToHubSpot = async (data) => {
	try {
		// Format properties for HubSpot
		const properties = {
			user_email: data.email,
			firstname: data.firstName,
			lastname: data.lastName,
			phone: data.phone || "",
			appointment_date: data.appointmentDate, // Ensure format is YYYY-MM-DD
			appointment_time: data.appointmentTime,
			services: Array.isArray(data.services)
				? data.services.join(";")
				: data.services || "",
			is_free_consultation: String(!!data.isFreeConsultation), // Force "true"/"false" string
			details: data.details || "",
		};


		try {
			// 1. TRY TO CREATE
			const createResponse = await hubspotClient.crm.contacts.basicApi.create({
				properties,
			});
			console.log(`✅ Contact ${data.email} created in HubSpot.`);
			console.log("✅ Success: New contact created.");
			return createResponse;
		} catch (e) {
			// 2. IF CONTACT EXISTS (Error 409), UPDATE INSTEAD
			const statusCode = e.code === 409 || e.response?.statusCode === 409;

			if (statusCode) {
				console.log(`⚠️ Contact ${data.email} exists. Updating record...`);

				// .update(id, { properties }, idProperty)
				const updateResponse = await hubspotClient.crm.contacts.basicApi.update(
					data.email,
					{ properties },
					"email", // This tells HubSpot to use the email string as the ID
				);

				console.log("✅ Success: Existing contact updated.");
				return updateResponse;
			}

			// If it's a different error (like 400 Bad Request), re-throw it to the outer catch
			throw e;
		}
	} catch (error) {
		// DETAILED ERROR LOGGING
		const errorMessage = error.response?.body?.message || error.message;
		const errorDetails = error.response?.body?.errors
			? error.response.body.errors[0]
			: null;

		console.error("❌ HubSpot Sync Failed:");
		console.error("Message:", errorMessage);

		if (errorDetails) {
			console.error("Reason:", errorDetails.message);
			console.error(
				"Property causing issue:",
				errorDetails.context?.propertyName,
			);
		}

		return null;
	}
};
