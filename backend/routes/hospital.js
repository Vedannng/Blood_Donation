const express = require("express");
const router = express.Router();
const { Donor, Request, Donation } = require("../models");

// GET ALL DONORS
router.get("/donors", async (req, res) => {
  try {
    const donors = await Donor.find().sort({ _id: -1 });
    res.send(donors);
  } catch (err) {
    res.status(500).send(err);
  }
});

// GET ALL REQUESTS
router.get("/requests", async (req, res) => {
  try {
    const requests = await Request.aggregate([
      { $match: { status: 'Pending' } },
      {
        $lookup: {
          from: 'notifications', 
          localField: '_id',
          foreignField: 'request_id',
          as: 'matched_notifications'
        }
      },
      {
        $addFields: {
          accepted_count: {
            $size: {
              $filter: {
                input: "$matched_notifications",
                as: "n",
                cond: { $eq: ["$$n.status", "Accepted"] }
              }
            }
          },
          id: { $toString: "$_id" } // Explicitly cast the ObjectId to string for id
        }
      },
      { $project: { matched_notifications: 0 } },
      { $sort: { created_at: -1 } }
    ]);
    res.send(requests);
  } catch (err) {
    console.error("Fetch requests error:", err);
    res.status(500).send(err);
  }
});

// GET DONOR MEDICAL HISTORY
router.get("/donors/:id/medical-history", async (req, res) => {
  try {
    const donor = await Donor.findById(req.params.id);
    if (!donor) return res.send({});
    
    // Structure it exactly how the frontend expects (which uses data.donor_id)
    const historyObj = donor.medical_history ? donor.medical_history.toObject() : {};
    res.send({ donor_id: donor.id, ...historyObj });
  } catch (err) {
    res.status(500).send(err);
  }
});

// GET SYSTEM STATS (Reports)
router.get("/stats", async (req, res) => {
  try {
    const totalDonors = await Donor.countDocuments();
    const bloodGroupStats = await Donor.aggregate([
      { $group: { _id: "$blood_group", count: { $sum: 1 } } }
    ]);
    const monthlyDonations = await Donation.aggregate([
      {
        $group: {
          _id: { $month: "$donation_date" },
          count: { $sum: 1 }
        }
      }
    ]);
    const emergencyRequestsHandled = await Request.countDocuments({ status: 'Fulfilled' });

    res.send({ totalDonors, bloodGroupStats, monthlyDonations, emergencyRequestsHandled });
  } catch (err) {
    res.status(500).send(err);
  }
});

// COMPLETE REQUEST AND LOG DONATION
router.post("/complete/:requestId", async (req, res) => {
  const { donor_id, hospital_name } = req.body;
  
  if (!donor_id) {
    return res.status(400).send({ error: "Donor ID is required to log a donation." });
  }

  try {
    const request = await Request.findByIdAndUpdate(req.params.requestId, { status: 'Fulfilled' }, { new: true });
    if (!request) return res.status(404).send({ error: "Request not found" });

    const donation = await Donation.create({
      donor_id,
      request_id: request._id,
      hospital_name: hospital_name || request.hospital
    });

    // Mark donor as unavailable and update last donation date
    await Donor.findByIdAndUpdate(donor_id, { 
      availability_status: false, 
      'medical_history.last_donation_date': new Date() 
    });

    res.send({ message: "Request fulfilled and donation logged", donation });
  } catch (err) {
    console.error("Complete Request Error:", err);
    res.status(500).send(err);
  }
});

module.exports = router;
