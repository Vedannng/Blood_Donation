USE blood_donation;

DROP TABLE IF EXISTS donor_medical_history;

CREATE TABLE donor_medical_history (
    donor_id INT PRIMARY KEY,
    height VARCHAR(50),
    weight VARCHAR(50),
    conditions TEXT,
    medications TEXT,
    allergies TEXT,
    last_donation_date DATE,
    notes TEXT,
    FOREIGN KEY (donor_id) REFERENCES donors(id) ON DELETE CASCADE
);

-- Insert a default medical history for ALL current donors so no one is blank
INSERT INTO donor_medical_history (donor_id, conditions, medications, allergies, last_donation_date, notes)
SELECT id, 'None', 'None', 'None', '2023-01-01', 'Default medical file initialized.' 
FROM donors;

-- Update a few of the top donors with interesting data to test the UI display
UPDATE donor_medical_history SET conditions = 'Mild hypertension', medications = 'Amlodipine 5mg' WHERE donor_id = (SELECT MIN(id) FROM donors);
UPDATE donor_medical_history SET allergies = 'Dust, Penicillin', notes = 'Healthy, good iron levels.' WHERE donor_id = (SELECT MIN(id)+1 FROM donors);
UPDATE donor_medical_history SET conditions = 'Asthma (childhood)', allergies = 'Peanuts' WHERE donor_id = (SELECT MIN(id)+2 FROM donors);

