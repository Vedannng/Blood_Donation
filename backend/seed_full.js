require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { Donor } = require('./models');

async function seedAll() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/blood_donation");
  console.log("Connected to MongoDB for full seeding...");
  
  await Donor.deleteMany({});
  
  const sqlContent = fs.readFileSync(path.join(__dirname, '../goa_donors.sql'), 'utf-8');
  
  // Extract all the values from the INSERT INTO donors statement
  const valuesRegex = /\('(.*?)',\s*(\d+),\s*'(.*?)',\s*'(.*?)',\s*'(.*?)',\s*'(.*?)'\)/g;
  
  let match;
  let count = 0;
  while ((match = valuesRegex.exec(sqlContent)) !== null) {
    const donor = {
      name: match[1],
      age: parseInt(match[2], 10),
      blood_group: match[3],
      phone: match[4],
      email: match[5],
      location: match[6],
      medical_history: {
        height: '170cm', // generic default
        weight: '70kg',  // generic default
        conditions: 'None',
        medications: 'None',
        allergies: 'None',
        last_donation_date: new Date('2023-01-01'),
        notes: 'Migrated directly from SQL records'
      }
    };
    await Donor.create(donor);
    count++;
  }
  
  console.log(`Successfully seeded ${count} donors directly from your goa_donors.sql script!`);
  process.exit(0);
}

seedAll();
