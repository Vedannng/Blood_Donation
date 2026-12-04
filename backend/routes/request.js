const express = require("express");
const router = express.Router();
const { Request } = require("../models");

router.post("/", async (req, res) => {
  const { patient, blood, hospital, contact, location, urgency_level } = req.body;

  try {
    await Request.create({ 
      patient_name: patient, 
      blood_group: blood, 
      hospital, 
      contact, 
      location,
      urgency_level: urgency_level || 'High'
    });
    res.send({ message: "Request submitted" });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).send({ error: messages.join(', ') });
    }
    res.status(500).send(err);
  }
});

module.exports = router;