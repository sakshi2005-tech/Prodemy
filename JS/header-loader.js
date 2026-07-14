/**
 * Header Loader for Prodemy
 * Manages dynamic header insertion and authentication states.
 */

document.addEventListener("DOMContentLoaded", () => {
    const headerPlaceholder = document.getElementById("header-placeholder");

    if (headerPlaceholder) {
        // Inject Header CSS
        const style = document.createElement('style');
        style.textContent = `
            .hamburger {
                display: none; /* Hidden by default on desktop */
            }

            /* Maintain horizontal layout for desktop when div wrappers are used */
            .nav-links .logged-in-only, 
            .nav-links .logged-out-only {
                display: flex;
                gap: 30px;
                align-items: center;
            }

            @media (max-width: 768px) {
                .hamburger {
                    display: block !important;
                    cursor: pointer;
                    font-size: 28px;
                    color: #2A52BE;
                }
                .nav-links {
                    display: none; /* Hidden by default on mobile */
                }
                .nav-links.active {
                    display: flex !important;
                    flex-direction: column;
                    position: absolute;
                    top: 80px;
                    left: 0;
                    width: 100%;
                    background: #f5f5f7;
                    padding: 20px;
                    border-bottom: 2px solid #2A52BE;
                    z-index: 1000;
                }
                .nav-links.active .logged-in-only, 
                .nav-links.active .logged-out-only {
                    display: flex !important;
                    flex-direction: column;
                    gap: 15px;
                }
            }
        `;
        document.head.appendChild(style);

        // Fetch the header component
        fetch('/components/header.html')
            .then(response => response.text())
            .then(html => {
                headerPlaceholder.innerHTML = html;
                initializeHeader();
            })
            .catch(error => console.error('Error loading header:', error));
    }
});

function initializeHeader() {
    const userId = localStorage.getItem("user_id");
    const loggedInElements = document.querySelectorAll(".logged-in-only");
    const loggedOutElements = document.querySelectorAll(".logged-out-only");
    const logoutBtn = document.getElementById("global-logout-btn");
    const hamburger = document.getElementById("global-hamburger");
    const navLinks = document.getElementById("nav-links");

    // Toggle Visibility based on Auth State
    if (userId) {
        loggedInElements.forEach(el => el.style.display = "block");
        loggedOutElements.forEach(el => el.style.display = "none");
    } else {
        loggedInElements.forEach(el => el.style.display = "none");
        loggedOutElements.forEach(el => el.style.display = "block");
    }

    // Logout Logic
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            localStorage.removeItem("user_id");
            localStorage.removeItem("username");
            alert("Logged out successfully!");
            window.location.href = "/Home Page/home.html";
        });
    }

    // Mobile Menu Logic
    if (hamburger && navLinks) {
        hamburger.addEventListener("click", () => {
            navLinks.classList.toggle("active");

            // Toggle ICON
            const icon = hamburger.querySelector("i");
            if (icon.classList.contains("bi-list")) {
                icon.classList.remove("bi-list");
                icon.classList.add("bi-x");
            } else {
                icon.classList.remove("bi-x");
                icon.classList.add("bi-list");
            }
        });
    }
}
