const tabButtons = document.querySelectorAll(".tab-btn");
const container = document.querySelector(".roadmap-container");
const API_URL = "http://localhost:5001";

async function loadRoadmaps() {
  try {
    const res = await fetch(`${API_URL}/roadmaps`);
    if (!res.ok) throw new Error("Failed to load roadmaps");

    const roadmaps = await res.json();
    container.innerHTML = ""; // Clear static data

    roadmaps.forEach(r => {
      const card = document.createElement("div");
      card.className = "roadmap-card";
      card.dataset.status = r.status || "all";

      // Count completed topics
      const topicsHtml = r.topics.map(t =>
        `<li>${t.done ? '✔' : '○'} ${t.name}</li>`
      ).join('');

      card.innerHTML = `
        <span class="badge ${r.badge_class || 'web'}">${r.tag} • ${r.duration}</span>
        <h3>${r.title}</h3>
        <p>${r.description}</p>

        <ul>
          ${topicsHtml}
        </ul>

        <div class="progress">
          <div class="progress-bar" style="width:${r.progress}%"></div>
        </div>

        <div class="card-footer">
          <span>Progress ${r.progress}%</span>
          <button>${r.progress > 0 ? 'Continue' : 'Start'} Learning</button>
        </div>
      `;

      container.appendChild(card);
    });

    // Re-apply filter logic to newly created cards
    applyFilterLogic();

  } catch (err) {
    console.error("Error:", err);
    container.innerHTML = "<p>Could not load roadmaps at this time.</p>";
  }
}

function applyFilterLogic() {
  const cards = document.querySelectorAll(".roadmap-card");

  tabButtons.forEach((btn) => {
    // Remove old listeners to prevent duplicates
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);

    newBtn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      newBtn.classList.add("active");

      const tab = newBtn.dataset.tab;

      cards.forEach((card) => {
        if (tab === "all") {
          card.style.display = "flex";
        } else if (tab === "my" && card.dataset.status === "my") {
          card.style.display = "flex";
        } else if (tab === "completed" && card.dataset.status === "completed") {
          card.style.display = "flex";
        } else {
          card.style.display = "none";
        }
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", loadRoadmaps);
