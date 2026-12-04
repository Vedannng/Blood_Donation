document.getElementById("loginForm").addEventListener("submit", async function(e) {
  e.preventDefault();

  const username = document.querySelector("input[type='text']").value;
  const password = document.querySelector("input[type='password']").value;

  try {
    // 🔥 SEND LOGIN DATA TO BACKEND
    const res = await fetch("/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (data.success) {
      alert("Login Successful!");

      // ✅ REDIRECT TO DASHBOARD (next step)
      localStorage.setItem("hospitalLoggedIn", "true");
      window.location.href = "hospital-dashboard.html";

    } else {
      alert("Invalid credentials!");
    }

  } catch (error) {
    console.error("Error:", error);
    alert("Server error. Check backend.");
  }
});