const API_URL = "http://localhost:5001";
const searchInput = document.getElementById("searchUser");
const sortBtn = document.getElementById("sortBtn");
const tbody = document.querySelector("#leaderboardTable tbody");
const topThreeSection = document.querySelector(".top-three");

let leaderboardData = [];
let sortDesc = true;

document.addEventListener("DOMContentLoaded", loadLeaderboard);

async function loadLeaderboard() {
  try {
    const res = await fetch(`${API_URL}/leaderboard`);
    leaderboardData = await res.json();
    renderLeaderboard(leaderboardData);
  } catch (error) {
    console.error("Error loading leaderboard:", error);
  }
}

function renderLeaderboard(data) {
  // 1. Render Top 3 
  topThreeSection.innerHTML = "";

  if (data.length > 0) renderTopCard(data[0], 1, "first");
  if (data.length > 1) renderTopCard(data[1], 2, "second");
  if (data.length > 2) renderTopCard(data[2], 3, "third");

  // 2. Render Table (Rank 4+)
  tbody.innerHTML = "";
  const remainingData = data.slice(3);

  remainingData.forEach((user, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 4}</td>
      <td>${user.username || "Unknown"}</td>
      <td>${user.points || 0}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderTopCard(user, rank, cssClass) {
  const div = document.createElement("div");
  div.className = `top-card ${cssClass}`;
  div.innerHTML = `
    <span class="rank">${rank}</span>
    <h3>${user.username || "Unknown"}</h3>
    <p>${(user.points || 0).toLocaleString()} XP</p>
  `;
  topThreeSection.appendChild(div);
}

// Search Function
searchInput.addEventListener("keyup", () => {
  const value = searchInput.value.toLowerCase();
  const rows = document.querySelectorAll("#leaderboardTable tbody tr");

  rows.forEach((row) => {
    const name = row.children[1].textContent.toLowerCase();
    row.style.display = name.includes(value) ? "" : "none";
  });
});

// Sort Function (Table only for simplicity)
sortBtn.addEventListener("click", () => {
  const rows = Array.from(tbody.querySelectorAll("tr"));

  rows.sort((a, b) => {
    const xpA = parseInt(a.children[2].textContent);
    const xpB = parseInt(b.children[2].textContent);
    return sortDesc ? xpA - xpB : xpB - xpA;
  });

  sortDesc = !sortDesc;
  sortBtn.textContent = sortDesc ? "Sort by XP ⬇" : "Sort by XP ⬆";

  rows.forEach((row) => tbody.appendChild(row));
});
