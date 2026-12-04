const mongoose = require("mongoose");

const schemaOptions = {
  toJSON: {
    virtuals: true,
    transform: function (doc, ret) {
      delete ret._id;
      delete ret.__v;
    }
  }
};

const DonorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true, min: [18, 'Donor must be at least 18 years old'] },
  blood_group: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  phone: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  location: { type: String, required: true },
  availability_status: { type: Boolean, default: true },
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now },
  medical_history: {
    height: String,
    weight: String,
    conditions: String,
    medications: String,
    allergies: String,
    last_donation_date: Date,
    notes: String
  }
}, schemaOptions);

const RequestSchema = new mongoose.Schema({
  patient_name: { type: String, required: true },
  blood_group: { type: String, required: true },
  hospital: { type: String, required: true },
  contact: { type: String, required: true },
  location: String,
  urgency_level: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'High' },
  status: { type: String, enum: ['Pending', 'Fulfilled'], default: 'Pending' },
  created_at: { type: Date, default: Date.now }
}, schemaOptions);

const NotificationSchema = new mongoose.Schema({
  request_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Request' },
  donor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Donor' },
  status: { type: String, default: 'Pending' }, // Pending, Accepted, Declined
  created_at: { type: Date, default: Date.now }
}, schemaOptions);

const HospitalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: String,
  contact: String,
  email: String,
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now }
}, schemaOptions);

const DonationSchema = new mongoose.Schema({
  donor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Donor', required: true },
  request_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Request' },
  hospital_name: { type: String, required: true },
  donation_date: { type: Date, default: Date.now }
}, schemaOptions);

module.exports = {
  Donor: mongoose.model("Donor", DonorSchema),
  Request: mongoose.model("Request", RequestSchema),
  Notification: mongoose.model("Notification", NotificationSchema),
  Hospital: mongoose.model("Hospital", HospitalSchema),
  Donation: mongoose.model("Donation", DonationSchema)
};
