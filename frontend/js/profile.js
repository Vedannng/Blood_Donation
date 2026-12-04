const fallbackData = JSON.parse(localStorage.getItem("donorData"));
const id = localStorage.getItem("donorId");

async function loadProfile() {
  if (!id) {
    if (fallbackData) displayData(fallbackData);
    else document.body.innerHTML = "<h3>Profile not found. Please register.</h3>";
    return;
  }

  try {
    // 1. Fetch Profile
    const response = await fetch(`/donor/${id}`);
    if (!response.ok) throw new Error("Failed to fetch");
    const data = await response.json();
    
    if (data && data.name) {
      displayData(data);
      checkCooldown(data.medical_history?.last_donation_date);
    } else if (fallbackData) {
      displayData(fallbackData);
    }

    // 2. Fetch History
    const historyRes = await fetch(`/donor/${id}/history`);
    if (historyRes.ok) {
      const history = await historyRes.json();
      renderHistory(history);
    }

  } catch (error) {
    console.error("Error fetching profile:", error);
    if (fallbackData) displayData(fallbackData);
  }
}

function displayData(data) {
  document.getElementById("name").innerText = data.name || "N/A";
  document.getElementById("age").innerText = (data.age || "N/A") + " years";
  document.getElementById("blood").innerText = data.blood_group || data.blood || "N/A";
  document.getElementById("phone").innerText = data.phone || "N/A";
  document.getElementById("location").innerText = data.location || "N/A";
  document.getElementById("email").innerText = data.email || "N/A";
  
  const lastDate = data.medical_history?.last_donation_date;
  document.getElementById("lastDonation").innerText = lastDate ? new Date(lastDate).toLocaleDateString() : "Never";
  
  const toggle = document.getElementById("availabilityToggle");
  if (toggle) toggle.checked = data.availability_status;
}

function checkCooldown(lastDateStr) {
  if (!lastDateStr) return;

  const lastDate = new Date(lastDateStr);
  const nextDate = new Date(lastDate);
  nextDate.setMonth(nextDate.getMonth() + 3);

  const today = new Date();
  const alertBox = document.getElementById("cooldownAlert");
  const nextDateEl = document.getElementById("nextDate");
  const statusEl = document.querySelector(".stat.green h2") || document.querySelector(".stat.green p");

  if (today < nextDate) {
    alertBox.style.display = "block";
    nextDateEl.innerText = nextDate.toLocaleDateString();
    
    // Update status badge
    const statusBadge = document.querySelector(".status");
    if (statusBadge) {
      statusBadge.innerText = "Cooldown";
      statusBadge.style.background = "#fff5f5";
      statusBadge.style.color = "#c53030";
    }
  }
}

function renderHistory(history) {
  const container = document.getElementById("historyList");
  const totalDonationsEl = document.querySelector(".stat.red h2");
  const livesImpactedEl = document.querySelector(".stat.blue h2");

  if (totalDonationsEl) totalDonationsEl.innerText = history.length;
  if (livesImpactedEl) livesImpactedEl.innerText = history.length; // 1 donation = 1 life saved roughly

  if (!history || history.length === 0) {
    container.innerHTML = '<p class="empty-state">No donation records yet.</p>';
    return;
  }

  container.innerHTML = history.map(item => `
    <div class="history-item">
      <div class="history-info">
        <span class="hospital">${item.hospital_name || 'Emergency Donation'}</span>
        <span class="date">${new Date(item.donation_date).toLocaleDateString()}</span>
      </div>
      <div class="history-status">Completed</div>
    </div>
  `).join("");
}

loadProfile();