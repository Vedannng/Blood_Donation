document.getElementById("donorForm").addEventListener("submit", async function(e) {
  e.preventDefault();

  const donor = {
    name: document.getElementById("r_name").value,
    age: document.getElementById("r_age").value,
    blood: document.getElementById("r_blood").value,
    phone: document.getElementById("r_phone").value,
    email: document.getElementById("r_email").value,
    location: document.getElementById("r_location").value,
    
    height: document.getElementById("m_height").value,
    weight: document.getElementById("m_weight").value,
    conditions: document.getElementById("m_conditions").value,
    medications: document.getElementById("m_medications").value,
    allergies: document.getElementById("m_allergies").value,
    last_donation_date: document.getElementById("m_last_donation_date").value || null,
    notes: document.getElementById("m_notes").value
  };

  try {
    // 🔥 SEND DATA TO BACKEND API
    const response = await fetch("http://localhost:5000/donor/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(donor)
    });

    const data = await response.json();

    if (!response.ok) {
      alert("Registration failed: " + (data.error || "Unknown error"));
      return;
    }

    // ✅ SAVE DONOR ID (IMPORTANT)
    localStorage.setItem("donorId", data.id);

    // OPTIONAL (if you still want fallback)
    localStorage.setItem("donorData", JSON.stringify(donor));

    // ✅ REDIRECT TO PROFILE PAGE
    window.location.href = "profile.html";

  } catch (error) {
    console.error("Error:", error);
    alert("Registration failed. Please check if the backend server is running.");
  }
});

// CANCEL BUTTON
function cancel() {
  window.location.href = "donor.html";
}

// BACK BUTTON
function goBack() {
  window.location.href = "donor.html";
}