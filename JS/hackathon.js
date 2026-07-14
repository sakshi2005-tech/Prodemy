// // Filter buttons
// const buttons = document.querySelectorAll(".filter-btn");
// const cards = document.querySelectorAll(".card");

// buttons.forEach((btn) => {
//   btn.addEventListener("click", () => {
//     buttons.forEach((b) => b.classList.remove("active"));
//     btn.classList.add("active");

//     const type = btn.dataset.type;

//     cards.forEach((card) => {
//       if (type === "all" || card.dataset.type === type) {
//         card.style.display = "flex";
//       } else {
//         card.style.display = "none";
//       }
//     });
//   });
// });

// // Search
// const searchInput = document.getElementById("searchInput");

// searchInput.addEventListener("keyup", () => {
//   const value = searchInput.value.toLowerCase();

//   cards.forEach((card) => {
//     const text = card.innerText.toLowerCase();
//     card.style.display = text.includes(value) ? "flex" : "none";
//   });
// });
const API_URL = "http://192.168.29.116:5001";

async function loadHackathons() {
  const res = await fetch(`${API_URL}/hackathons`);
  const data = await res.json();

  const container = document.getElementById("cards");
  container.innerHTML = "";

  data.forEach(h => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.type = h.type || "hackathons";

    card.innerHTML = `
      <span class="tag ${h.type || 'hackathon'}">${(h.type || "HACKATHON").toUpperCase()}</span>

      <h3>${h.name || "Untitled Event"}</h3>

      <p class="description-text" title="${h.description || h.tagline || ''}">${truncateText(h.description || h.tagline || "", 80)}</p>

      <div class="details">
        <span><i class="bi bi-calendar"></i> ${h.deadline || "Ongoing"}</span>
        <span><i class="bi bi-geo-alt"></i> ${h.location || "Online"}</span>
        <span><i class="bi bi-people"></i> ${h.participants || "0"} participants</span>
      </div>

      <div class="card-footer" style="margin-top:auto;">
        <span class="deadline">${h.prize || ""}</span>
        <a href="${h.register_url}" target="_blank">
          <button style="white-space:nowrap;">View Details</button>
        </a>
      </div>
    `;

    container.appendChild(card);
  });
}

function truncateText(text, maxLength) {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
}

document.addEventListener("DOMContentLoaded", loadHackathons);
