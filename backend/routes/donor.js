const express = require("express");
const router = express.Router();
const { Donor, Donation } = require("../models");

// REGISTER
router.post("/register", async (req, res) => {
  const { 
    name, age, blood, phone, email, location,
    height, weight, conditions, medications, allergies, last_donation_date, notes
  } = req.body;

  console.log("\n🏥 --- NEW DONOR REGISTRATION ---");
  console.log(`👤 Name: ${name} | Age: ${age} | Blood: ${blood}`);
  console.log(`📋 Medical Info:`);
  console.log(`   - Height/Weight: ${height || 'N/A'} / ${weight || 'N/A'}`);
  console.log(`   - Conditions: ${conditions || 'None'}`);
  console.log(`   - Last Donation: ${last_donation_date || 'N/A'}`);
  console.log(`----------------------------------\n`);

  try {
    const donor = await Donor.create({
      name, age, blood_group: blood, phone, email, location,
      medical_history: {
        height: height || '',
        weight: weight || '',
        conditions: conditions || 'None',
        medications: medications || 'None',
        allergies: allergies || 'None',
        last_donation_date: last_donation_date || null,
        notes: notes || ''
      }
    });
    res.send({ id: donor.id });
  } catch (err) {
    console.error("❌ Registration Error:", err);
    if (err.code === 11000) {
      return res.status(400).send({ error: "Email or phone number already registered." });
    }
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).send({ error: messages.join(', ') });
    }
    res.status(500).send({ error: "Server error during registration." });
  }
});

// SEARCH
router.get("/search", async (req, res) => {
  const { blood, location } = req.query;
  try {
    const donors = await Donor.find({ 
      blood_group: blood, 
      location: { $regex: location, $options: 'i' },
      availability_status: true,
      is_active: true
    });
    res.send(donors);
  } catch (err) {
    res.status(500).send(err);
  }
});

// GET PROFILE
router.get("/:id", async (req, res) => {
  try {
    const donor = await Donor.findById(req.params.id);
    res.send(donor || {});
  } catch (err) {
    res.status(500).send(err);
  }
});

// GET DONATION HISTORY
router.get("/:id/history", async (req, res) => {
  try {
    const history = await Donation.find({ donor_id: req.params.id }).sort({ donation_date: -1 });
    res.send(history);
  } catch (err) {
    res.status(500).send(err);
  }
});

module.exports = router;