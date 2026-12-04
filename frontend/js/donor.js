function goRegister() {
  window.location.href = "register.html";
}
function goBack() {
  window.location.href = "index.html";
}

function toggleSearch() {
  document.getElementById("searchForm").style.display = "block";
  document.getElementById("toggleSearchBtn").style.display = "none";
}

async function executeSearch() {
  const blood = document.getElementById("searchBlood").value;
  const location = document.getElementById("searchLocation").value;

  try {
    const res = await fetch(`/donor/search?blood=${encodeURIComponent(blood)}&location=${encodeURIComponent(location)}`);
    const data = await res.json();
    
    document.getElementById("searchResults").style.display = "block";
    const container = document.getElementById("resultsContainer");
    container.innerHTML = "";

    if (data.length === 0) {
      container.innerHTML = "<p>No donors found for this matching criteria.</p>";
      return;
    }

    const donorCount = data.length;
    container.innerHTML = `
      <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); border: 1px solid #eee; text-align: center;">
        <h4 style="margin: 0 0 10px 0; color: #d32f2f;">🩸 ${blood} Donors Available</h4>
        <p style="margin: 10px 0; font-size: 1.1em;">We found <strong>${donorCount}</strong> potential donor(s) in this locality.</p>
        <p style="margin: 10px 0; font-size: 0.9em; color: #555;">For privacy purposes, donor details are kept confidential.</p>
        <div style="margin-top: 15px; padding: 10px; background: #fff5f5; border-radius: 5px;">
          <p style="margin: 0; color: #c53030; font-weight: bold;">Please contact the hospital immediately:</p>
          <h2 style="margin: 5px 0 0 0; color: #e53e3e;">Emergency Contact: 108</h2>
        </div>
      </div>
    `;
  } catch (error) {
    console.error("Search failed:", error);
    alert("Search failed due to server error.");
  }
}
