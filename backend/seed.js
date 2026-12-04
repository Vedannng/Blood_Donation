require('dotenv').config();
const mongoose = require('mongoose');
const { Donor } = require('./models');

const mockDonors = [
  { name: 'Rohan Naik', age: 28, blood_group: 'O+', phone: '+91-9876543210', email: 'rohan.naik@example.com', location: 'Panaji, Goa' },
  { name: 'Priya Fernandes', age: 25, blood_group: 'A+', phone: '+91-8765432109', email: 'priya.f@example.com', location: 'Margao, Goa' },
  { name: 'Amit Dessai', age: 32, blood_group: 'B+', phone: '+91-7654321098', email: 'amit.dessai@example.com', location: 'Vasco da Gama, Goa' },
  { name: 'Sneha Prabhu', age: 22, blood_group: 'AB+', phone: '+91-6543210987', email: 'sneha.prabhu@example.com', location: 'Mapusa, Goa' }
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/blood_donation");
  console.log("Connected to MongoDB for seeding...");
  
  await Donor.deleteMany({});
  
  for (let donor of mockDonors) {
    donor.medical_history = {
        height: '170cm',
        weight: '70kg',
        conditions: 'None',
        medications: 'None',
        allergies: 'None',
        last_donation_date: new Date('2023-01-01'),
        notes: 'Migrated from SQL'
    };
    await Donor.create(donor);
  }
  
  console.log("Seeding complete!");
  process.exit(0);
}

seed();
