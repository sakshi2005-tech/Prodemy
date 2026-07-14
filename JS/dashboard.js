// Active nav highlight (future ready)
const navLinks = document.querySelectorAll("nav a");

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((l) => l.classList.remove("active"));
    link.classList.add("active");
  });
});

// Ensure we have a valid logged in user ID
const userId = localStorage.getItem('user_id');

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Get the name from localStorage (saved during login)
  const userName = localStorage.getItem('username');

  // 2. Select the h1 element
  const welcomeHeading = document.getElementById('welcomeUser');

  // 3. Update the text if the name exists
  if (userName) {
    welcomeHeading.textContent = `Welcome back, ${userName}! 👋`;
  } else {
    welcomeHeading.textContent = `Welcome back, Explorer! 👋`;
  }

  // 4. Fetch dynamic dashboard stats from Backend
  if (userId) {
    try {
      const response = await fetch(`http://localhost:5001/dashboard/${userId}`);
      if (!response.ok) throw new Error("Failed to fetch dashboard data");

      const data = await response.json();

      // Select stat elements
      const xpEl = document.getElementById('xpCount');
      const taskEl = document.getElementById('taskCount');
      const badgeEl = document.getElementById('badgeCount');
      const streakEl = document.getElementById('streakCount');

      // Add simple count-up animations for effect
      animateValue(xpEl, 0, data.stats.xp || 0, 1500);
      animateValue(taskEl, 0, data.stats.tasks || 0, 1000);
      animateValue(badgeEl, 0, data.stats.badges || 0, 1000);
      animateValue(streakEl, 0, data.stats.streak || 0, 1000);

    } catch (error) {
      console.error("Error loading dashboard stats:", error);
    }
  }
});

/**
 * Super simple smooth counter animation function 
 */
function animateValue(obj, start, end, duration) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    obj.innerHTML = Math.floor(progress * (end - start) + start).toLocaleString();
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}