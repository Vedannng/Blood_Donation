document.getElementById("requestForm").addEventListener("submit", async function(e) {
  e.preventDefault();

  // GET VALUES BY ID
  const request = {
    patient: document.getElementById("reqPatient").value,
    blood: document.getElementById("reqBlood").value,
    location: document.getElementById("reqLocation").value,
    hospital: document.getElementById("reqHospital").value,
    contact: document.getElementById("reqContact").value
  };

  try {
    // 🔥 SEND TO BACKEND
    const res = await fetch("/request", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(request)
    });

    const data = await res.json();

    // ✅ SUCCESS MESSAGE
    const modal = document.createElement("div");
    modal.style.position = "fixed";
    modal.style.top = "20px";
    modal.style.left = "50%";
    modal.style.transform = "translateX(-50%)";
    modal.style.background = "#48BB78"; // Premium Green
    modal.style.color = "white";
    modal.style.padding = "20px 40px";
    modal.style.borderRadius = "8px";
    modal.style.boxShadow = "0 10px 15px -3px rgba(0, 0, 0, 0.2)";
    modal.style.zIndex = "9999";
    modal.style.fontSize = "1.1rem";
    modal.style.fontWeight = "600";
    modal.innerText = "Request Successfully stored and will be actioned shortly.";
    document.body.appendChild(modal);

    // OPTIONAL: redirect after submit with a small delay so they can read the popup!
    setTimeout(() => {
      window.location.href = "donor.html";
    }, 2500);

  } catch (error) {
    console.error("Error:", error);
    alert("Failed to submit request. Check backend.");
  }
});

// CANCEL BUTTON
function cancel() {
  window.location.href = "donor.html";
}