const express = require("express");
const router = express.Router();
const { Donor, Request, Notification } = require("../models");
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS ? process.env.EMAIL_PASS.replace(/\s/g, "") : "",
  },
});

// DONOR RESPONDS DIRECTLY FROM EMAIL LINK (GET)
router.get("/action", async (req, res) => {
  const { reqId, donorId, status } = req.query;
  
  if (!reqId || !donorId || !status) {
    return res.status(400).send("<h3>Invalid or missing link parameters.</h3>");
  }

  try {
    await Notification.updateOne({ request_id: reqId, donor_id: donorId }, { status });
    res.send(`
      <script>
        setTimeout(() => { window.close(); }, 2000);
      </script>
      <div style="font-family: Arial, sans-serif; text-align: center; margin-top: 50px;">
        <h2 style="color: ${status === 'Accepted' ? '#48bb78' : '#e53e3e'}">Response recorded!</h2>
        <p>Your status has been officially updated to <strong>${status}</strong>.</p>
        <p style="color: #718096;">Closing this tab automatically...</p>
      </div>
    `);
  } catch (err) {
    res.status(500).send("<h3>Server Error. Please try again.</h3>");
  }
});

// FIND MATCHING DONORS
router.get("/:requestId", async (req, res) => {
  const reqId = req.params.requestId;

  try {
    const request = await Request.findById(reqId);
    if (!request) return res.status(404).send({ error: "Request not found" });

    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const donors = await Donor.find({ 
      blood_group: request.blood_group,
      is_active: true
    });

    const matchingDonors = donors.map(d => {
      const donor = d.toObject();
      const lastDonation = donor.medical_history?.last_donation_date;
      
      donor.inCooldown = false;
      if (lastDonation && new Date(lastDonation) > threeMonthsAgo) {
        donor.inCooldown = true;
      }
      
      return donor;
    });

    res.send({ request, matchingDonors });
  } catch (err) {
    res.status(500).send(err);
  }
});

// TRIGGER NOTIFICATION
router.post("/notify", async (req, res) => {
  const { request_id, donor_id } = req.body;
  console.log(`\n🔔 Notify request received for Request: ${request_id}, Donor: ${donor_id}`);

  try {
    console.log("Creating notification record...");
    await Notification.create({ request_id, donor_id, status: 'Pending' });
    
    console.log("Fetching donor and request details...");
    const donor = await Donor.findById(donor_id);
    const request = await Request.findById(request_id);

    if (!donor || !request) {
        console.warn("⚠️ Donor or Request not found in database.");
        return res.send({ success: true, trackingLink: `http://localhost:5000/respond.html?req=${request_id}&donor=${donor_id}` });
    }

    const trackingLinkYes = `http://localhost:5000/match/action?reqId=${request_id}&donorId=${donor_id}&status=Accepted`;
    const trackingLinkNo = `http://localhost:5000/match/action?reqId=${request_id}&donorId=${donor_id}&status=Declined`;
    
    console.log(`\n================================`);
    console.log(`📩 INCOMING MESSAGE DISPATCHED TO DONOR [ID:${donor_id}]`);
    console.log(`💬 Message: "URGENT: A patient near you needs your blood group! Reply YES: ${trackingLinkYes} or NO: ${trackingLinkNo}"`);
    console.log(`================================\n`);

    if (process.env.EMAIL_USER && process.env.EMAIL_PASS && donor.email) {
      const mailOptions = {
        from: `"LifeLink Blood System" <${process.env.EMAIL_USER}>`,
        to: donor.email,
        subject: `URGENT: Blood Request Match for ${request.blood_group}`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
            <h2 style="color: #e53e3e;">URGENT: Blood Request Match</h2>
            <p>Dear ${donor.name},</p>
            <p>A patient near you is in urgent need of your blood group <strong>(${request.blood_group})</strong>.</p>
            <div style="background-color: #f7fafc; padding: 15px; border-left: 4px solid #e53e3e; margin: 20px 0;">
              <p><strong>Patient:</strong> ${request.patient_name}</p>
              <p><strong>Hospital:</strong> ${request.hospital}</p>
              <p><strong>Location:</strong> ${request.location || 'Not Provided'}</p>
              <p><strong>Contact:</strong> ${request.contact}</p>
            </div>
            <p>Are you available to donate? Please select an option below:</p>
            <div style="margin-top: 20px;">
              <a href="${trackingLinkYes}" style="display: inline-block; background-color: #48bb78; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; margin-right: 15px;">Yes, I can donate</a>
              <a href="${trackingLinkNo}" style="display: inline-block; background-color: #e2e8f0; color: #4a5568; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">No, not this time</a>
            </div>
            <p style="margin-top: 30px; font-size: 12px; color: #718096;">If you are unavailable, please decline so we can notify other donors immediately.</p>
          </div>
        `
      };

      console.log(`📧 Attempting to send email to ${donor.email}...`);
      
      // We send the response immediately so the UI doesn't hang.
      // The email will continue to send in the background.
      res.send({ success: true, trackingLink: trackingLinkYes });

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error("❌ Error sending email:", error);
        } else {
          console.log("✅ Email sent successfully: %s", info.messageId);
        }
      });
    } else {
      console.log("⚠️ Email skipped: Missing credentials or donor email address.");
      res.send({ success: true, trackingLink: trackingLinkYes });
    }
  } catch (err) {
    console.error("❌ Notify Route Error:", err);
    res.status(500).send({ error: "Failed to process notification" });
  }
});

// DONOR RESPONDS VIA POST API (Alternative UI fallback)
router.post("/response", async (req, res) => {
  const { request_id, donor_id, status } = req.body;
  try {
    await Notification.updateOne({ request_id, donor_id }, { status });
    res.send({ success: true, message: `Status updated to ${status}` });
  } catch (err) {
    res.status(500).send(err);
  }
});

// GET DONOR RESPONSES FOR A SPECIFIC REQUEST (used by Hospital Dashboard)
router.get("/responses/:requestId", async (req, res) => {
  try {
    const notifications = await Notification.find({ request_id: req.params.requestId }).populate('donor_id', 'name phone blood_group');
    
    const responses = notifications.map(n => ({
      donor_id: n.donor_id ? n.donor_id._id : null,
      name: n.donor_id ? n.donor_id.name : 'Unknown',
      phone: n.donor_id ? n.donor_id.phone : 'Unknown',
      blood_group: n.donor_id ? n.donor_id.blood_group : 'Unknown',
      status: n.status
    }));

    res.send(responses);
  } catch (err) {
    res.status(500).send(err);
  }
});

module.exports = router;
