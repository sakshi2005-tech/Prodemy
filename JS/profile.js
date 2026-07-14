document.addEventListener('DOMContentLoaded', () => {
  const API_URL = "http://localhost:5001";
  const userId = localStorage.getItem("user_id");

  // 1. Setup Elements
  const displayName = document.getElementById("display-name");
  const displayEmail = document.getElementById("display-email");
  const profileAvatar = document.getElementById("profile-avatar-img");

  const profileNameInput = document.getElementById("profile-name");
  const profileEmailInput = document.getElementById("profile-email");
  const profileBioInput = document.getElementById("profile-bio");
  const profileLocationInput = document.getElementById("profile-location");
  const profileHandleInput = document.getElementById("profile-handle");
  const profilePoints = document.getElementById("profile-points");

  // 2. Fetch User Profile
  async function loadProfile() {
    if (!userId) {
      window.location.href = "/Home Page/home.html";
      return;
    }

    try {
      const res = await fetch(`${API_URL}/profile/${userId}`);
      if (!res.ok) throw new Error("Failed to load profile");

      const data = await res.json();

      // Update UI 
      if (displayName) displayName.textContent = data.username || "Guest";
      if (displayEmail) displayEmail.textContent = data.email || "No Email";
      if (profileAvatar) profileAvatar.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.username || 'guest'}`;
      if (profilePoints) profilePoints.textContent = (data.points || 0).toLocaleString();

      // Update Form Inputs
      if (profileNameInput) profileNameInput.value = data.username || "";
      if (profileEmailInput) profileEmailInput.value = data.email || "";
      if (profileBioInput) profileBioInput.value = data.bio || "";
      if (profileLocationInput) profileLocationInput.value = data.location || "";
      if (profileHandleInput) profileHandleInput.value = data.handle || "";

    } catch (error) {
      console.error(error);
      alert("Error loading profile");
    }
  }

  // Initial Load
  loadProfile();

  // 3. Handle Save Changes
  const saveBtn = document.getElementById("saveBtn");
  if (saveBtn) {
    saveBtn.addEventListener("click", async (e) => {
      e.preventDefault(); // Prevent full form submission reload

      const updatedName = profileNameInput ? profileNameInput.value.trim() : "";
      const updatedBio = profileBioInput ? profileBioInput.value.trim() : "";
      const updatedLocation = profileLocationInput ? profileLocationInput.value.trim() : "";
      const updatedHandle = profileHandleInput ? profileHandleInput.value.trim() : "";

      try {
        const res = await fetch(`${API_URL}/profile/${userId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: updatedName,
            bio: updatedBio,
            location: updatedLocation,
            handle: updatedHandle
          })
        });

        if (res.ok) {
          alert("Profile Updated Successfully 🎉");
          // update localstorage username if it changed
          if (updatedName) localStorage.setItem("username", updatedName);
          loadProfile(); // refresh the UI with new data
        } else {
          alert("Failed to update profile.");
        }
      } catch (error) {
        console.error(error);
        alert("Error saving profile");
      }
    });
  }

  // Note: The logout button (#profile-logout-btn) is typically handled globally
  // in header-loader.js if they share IDs. But since this button is specific
  // to the profile page sidebar, we will add an explicit event listener here:
  const profileLogoutBtn = document.getElementById("profile-logout-btn");
  if (profileLogoutBtn) {
    profileLogoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("user_id");
      localStorage.removeItem("username");
      localStorage.removeItem("email");
      alert("Logged out successfully!");
      window.location.href = "/Home Page/home.html";
    });
  }
});
