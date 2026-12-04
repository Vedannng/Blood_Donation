CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    request_id INT,
    donor_id INT,
    status VARCHAR(255) DEFAULT 'Pending'
);
