// Filter functionality for sorting/searching by locality
function filterList(listId, inputId) {
  const filter = document.getElementById(inputId).value.toLowerCase();
  const li = document.getElementById(listId).getElementsByTagName("li");
  for (let i = 0; i < li.length; i++) {
    const textValue = li[i].textContent || li[i].innerText;
    if (textValue.toLowerCase().indexOf(filter) > -1) {
      li[i].style.display = "";
    } else {
      li[i].style.display = "none";
    }
  }
}

async function loadData() {
  try {
    // Fetch Donors
    const donorsRes = await fetch("/hospital/donors");
    const donors = await donorsRes.json();
    
    const donorsList = document.getElementById("donorsList");
    donorsList.innerHTML = "";
    if (donors.length === 0) donorsList.innerHTML = "<p style='padding:20px; text-align:center;'>No donors found.</p>";
    donors.forEach(d => {
      donorsList.innerHTML += `
        <li class="data-item">
          <div class="data-info">
            <h4>${d.name}</h4>
            <p>${d.location} • ${d.phone}</p>
          </div>
          <div style="display: flex; gap: 10px; align-items: center;">
            <div class="badge badge-donor">${d.blood_group}</div>
            <button class="action-btn" style="background:#2b6cb0" onclick="viewMedicalHistory('${d.id}', '${d.name.replace(/'/g, "\\'")}')">Med History</button>
          </div>
        </li>
      `;
    });

    // Fetch Requests
    const reqsRes = await fetch("/hospital/requests");
    const requests = await reqsRes.json();
    
    const reqsList = document.getElementById("requestsList");
    reqsList.innerHTML = "";
    if (requests.length === 0) reqsList.innerHTML = "<p style='padding:20px; text-align:center;'>No emergency requests.</p>";
    requests.forEach(r => {
      const isAccepted = r.accepted_count > 0;
      const bgStyle = isAccepted ? 'background-color: #f0fff4; border-left: 4px solid #48bb78;' : '';
      const readyBadge = isAccepted ? `<span style="color: #38a169; font-size: 0.8rem; font-weight: bold; margin-left:10px;">✅ Donor Ready</span>` : '';

      reqsList.innerHTML += `
        <li class="data-item" style="${bgStyle}">
          <div class="data-info">
            <h4>${r.patient_name} <span style="font-weight:normal; color:#a0aec0">at ${r.hospital}</span> ${readyBadge}</h4>
            <p>Contact: ${r.contact} • Location: ${r.location || 'Not Provided'}</p>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px; align-items: flex-end;">
            <div class="badge badge-emergency">${r.blood_group} Needed</div>
            <button class="action-btn" onclick="openMatchModal('${r.id}', '${r.patient_name}', '${r.blood_group}', '${r.location}')">Find Match</button>
            <button class="action-btn" style="background:#4a5568" onclick="viewResponses('${r.id}')">Responses</button>
          </div>
        </li>
      `;
    });

  } catch (error) {
    console.error("Dashboard error:", error);
  }
}

// MATCHMAKING MODAL LOGIC
function closeModal() {
  document.getElementById("matchModal").style.display = "none";
}

async function openMatchModal(reqId, patientName, bloodGroup, reqLoc) {
  document.getElementById("matchModal").style.display = "flex";
  const context = `Matching for ${patientName} (${bloodGroup}) near ${reqLoc || 'Unknown Location'}`;
  document.getElementById("matchContext").innerText = context;
  
  const resultsDiv = document.getElementById("matchResults");
  resultsDiv.innerHTML = "Fetching compatible donors...";

  try {
    const res = await fetch(`/match/${reqId}`);
    const data = await res.json();
    
    // Sort donors: Local matches first, then others
    const sortedDonors = data.matchingDonors.sort((a, b) => {
      const aLocal = reqLoc && a.location.toLowerCase().includes(reqLoc.split(',')[0].toLowerCase());
      const bLocal = reqLoc && b.location.toLowerCase().includes(reqLoc.split(',')[0].toLowerCase());
      if (aLocal && !bLocal) return -1;
      if (!aLocal && bLocal) return 1;
      return 0;
    });
    
    if (sortedDonors.length === 0) {
      resultsDiv.innerHTML = "<p>No compatible donors found for this blood group.</p>";
      return;
    }

    resultsDiv.innerHTML = "";
    sortedDonors.forEach(donor => {
      const isLocal = reqLoc && donor.location.toLowerCase().includes(reqLoc.split(',')[0].toLowerCase());
      const localBadge = isLocal ? '<span style="color:#2f855a; background:#f0fff4; padding:2px 6px; border-radius:4px; font-size:0.7rem; margin-left:5px;">LOCAL</span>' : '';
      const cooldownBadge = donor.inCooldown ? '<span style="color:#c53030; background:#fff5f5; padding:2px 6px; border-radius:4px; font-size:0.7rem; margin-left:5px;">IN COOLDOWN</span>' : '';
      const unavailableBadge = !donor.availability_status ? '<span style="color:#718096; background:#edf2f7; padding:2px 6px; border-radius:4px; font-size:0.7rem; margin-left:5px;">BUSY</span>' : '';

      const canNotify = !donor.inCooldown && donor.availability_status;

      resultsDiv.innerHTML += `
        <div class="match-item" style="${isLocal ? 'border-left: 3px solid #48bb78; padding-left: 10px;' : ''} ${donor.inCooldown ? 'opacity: 0.7;' : ''}">
          <div>
            <strong>${donor.name} ${localBadge}${cooldownBadge}${unavailableBadge}</strong>
            <div style="color: #718096; font-size: 0.9rem;">📍 ${donor.location} | 📞 ${donor.phone}</div>
            ${donor.inCooldown ? `<div style="color: #e53e3e; font-size: 0.8rem; font-weight: 500;">Available after recovery period</div>` : ''}
          </div>
          <button class="notify-btn" 
            style="${!canNotify ? 'background:#cbd5e0; cursor:not-allowed;' : ''}" 
            ${!canNotify ? 'disabled' : ''} 
            onclick="sendNotification('${reqId}', '${donor.id}', this)">
            ${donor.inCooldown ? 'Cooldown' : 'Notify'}
          </button>
        </div>
      `;
    });
  } catch (e) {
    resultsDiv.innerHTML = "<p>Error securely fetching matches.</p>";
  }
}

async function sendNotification(reqId, donorId, btnElement) {
  btnElement.innerText = "Sending...";
  btnElement.disabled = true;

  const url = '/match/notify';
  console.log(`📡 Fetching: ${window.location.origin}${url}`);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ request_id: reqId, donor_id: donorId })
    });
    const data = await res.json();
    
    if(data.success) {
      btnElement.innerText = "Notified!";
      btnElement.style.background = "#a0aec0";
      // We log the tracking link to console so you can test it directly!
      console.log("Donor Action Link Generated: " + data.trackingLink);
    }
  } catch(e) {
    btnElement.innerText = "Failed";
    btnElement.style.background = "#e53e3e";
  }
}

async function viewResponses(reqId) {
  document.getElementById("matchModal").style.display = "flex";
  document.getElementById("matchContext").innerText = "Donor Responses for this Request";
  const resultsDiv = document.getElementById("matchResults");
  resultsDiv.innerHTML = "Fetching...";

  try {
    const res = await fetch(`/match/responses/${reqId}`);
    const data = await res.json();
    
    if (data.length === 0) {
      resultsDiv.innerHTML = "<p>No notifications have been sent yet.</p>";
      return;
    }

    resultsDiv.innerHTML = `<table style="width:100%; text-align:left; border-collapse: collapse;">
      <tr style="border-bottom:2px solid #ddd;"><th>Donor</th><th>Status</th><th>Action</th></tr>
      ${data.map(d => `
        <tr style="border-bottom:1px solid #eee; padding: 10px 0;">
          <td style="padding:10px 0;">
            <strong>${d.name}</strong> (${d.blood_group})<br>
            <small style="color:#718096">${d.phone}</small>
          </td>
          <td><strong style="color: ${d.status==='Accepted'?'green':(d.status==='Declined'?'red':'orange')}">${d.status}</strong></td>
          <td>
            ${d.status === 'Accepted' ? 
              `<button class="notify-btn" onclick="completeRequest('${reqId}', '${d.donor_id?._id || d.donor_id}', '${d.name.replace(/'/g, "\\'")}')">Blood Received</button>` : 
              '---'
            }
          </td>
        </tr>
      `).join('')}
    </table>`;
  } catch(e) {
    resultsDiv.innerHTML = "Error fetching responses.";
  }
}

async function completeRequest(reqId, donorId, donorName) {
  if (!confirm(`Mark this request as fulfilled by ${donorName}? \nThis will record the donation and update the donor's history.`)) return;

  try {
    const res = await fetch(`/hospital/complete/${reqId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ donor_id: donorId })
    });
    
    const data = await res.json();
    if (data.message) {
      alert("Success: Request fulfilled and donation logged.");
      closeModal();
      loadData(); // Refresh the lists
    } else {
      alert("Error: " + (data.error || "Unknown error"));
    }
  } catch (e) {
    console.error(e);
    alert("Server error completing request.");
  }
}

// MEDICAL HISTORY MODAL LOGIC
function closeMedicalHistoryModal() {
  document.getElementById("medicalHistoryModal").style.display = "none";
}

async function viewMedicalHistory(donorId, donorName) {
  document.getElementById("medicalHistoryModal").style.display = "flex";
  document.getElementById("mhContext").innerText = `Confidential File: ${donorName}`;
  const resultsDiv = document.getElementById("mhResults");
  resultsDiv.innerHTML = "Fetching secure records...";

  try {
    const res = await fetch(`/hospital/donors/${donorId}/medical-history`);
    const data = await res.json();
    
    if (!data.donor_id) {
        resultsDiv.innerHTML = "<p style='color:#e53e3e;'>No medical history on record for this donor.</p>";
        return;
    }

    resultsDiv.innerHTML = `
      <div><strong>Height & Weight:</strong> <span style="color:#4a5568">${data.height || 'Unknown'} / ${data.weight || 'Unknown'}</span></div>
      <div style="margin-top: 5px;"><strong>Existing Conditions:</strong> <span style="color:#4a5568">${data.conditions || 'None'}</span></div>
      <div><strong>Medications (Current):</strong> <span style="color:#4a5568">${data.medications || 'None'}</span></div>
      <div><strong>Allergies:</strong> <span style="color:#4a5568">${data.allergies || 'None'}</span></div>
      <div><strong>Last Donation Date:</strong> <span style="color:#4a5568">${data.last_donation_date ? new Date(data.last_donation_date).toLocaleDateString() : 'Unknown'}</span></div>
      <div style="margin-top:10px; padding-top:10px; border-top:1px dashed #cbd5e0;">
        <strong>Admin Notes:</strong> <span style="color:#718096; font-style:italic;">${data.notes || 'None'}</span>
      </div>
    `;
  } catch (e) {
    console.error(e);
    resultsDiv.innerHTML = "<p style='color:#e53e3e;'>Error loading medical history.</p>";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadData();
});

