function becomeDonor() {
  alert("Redirecting to Donor Registration...");
}

function goToRegister() {
  window.location.href = "register.html";
}

function requestBlood() {
  alert("Redirecting to Blood Request Page...");
}

function goRequest() {
  window.location.href = "request.html";
}

// Add subtle interaction (optional)
document.querySelectorAll(".card").forEach(card => {
  card.addEventListener("mouseenter", () => {
    card.style.boxShadow = "0 10px 25px rgba(0,0,0,0.1)";
  });

  card.addEventListener("mouseleave", () => {
    card.style.boxShadow = "none";
  });
});

document.querySelectorAll(".btn").forEach(btn => {
  btn.addEventListener("click", () => {
    alert("Redirecting...");
  });
});

document.querySelectorAll(".dashboard-card").forEach(card => {
  card.addEventListener("mouseenter", () => {
    card.style.transform = "translateY(-6px)";
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "translateY(0)";
  });
});

document.querySelectorAll(".footer a").forEach(link => {
  link.addEventListener("mouseenter", () => {
    link.style.transform = "translateX(3px)";
  });

  link.addEventListener("mouseleave", () => {
    link.style.transform = "translateX(0)";
  });
});

// Scroll Animation Observer
document.addEventListener("DOMContentLoaded", () => {
  const observerOptions = {
    threshold: 0.15, // Trigger when 15% of the element is visible
    rootMargin: "0px 0px -50px 0px" // Slight offset before triggering
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // Animate only once
      }
    });
  }, observerOptions);

  document.querySelectorAll('.fade-in-section').forEach((el) => {
    observer.observe(el);
  });
});
