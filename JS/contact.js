document.addEventListener("DOMContentLoaded", () => {
    const contactForm = document.getElementById("contactForm");

    if (contactForm) {
        contactForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const name = document.getElementById("contactName").value;
            const email = document.getElementById("contactEmail").value;
            const message = document.getElementById("contactMessage").value;

            const submitBtn = contactForm.querySelector('input[type="submit"]');
            const originalBtnValue = submitBtn.value;

            try {
                // Visual feedback
                submitBtn.value = "Sending...";
                submitBtn.disabled = true;

                const response = await fetch("http://localhost:5001/contact", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ name, email, message }),
                });

                const data = await response.json();

                if (response.ok) {
                    alert(data.message || "Message sent successfully!");
                    contactForm.reset();
                } else {
                    alert(data.message || "Failed to send message. Please try again.");
                }
            } catch (error) {
                console.error("Error sending contact message:", error);
                alert("Server error. Please try again later.");
            } finally {
                submitBtn.value = originalBtnValue;
                submitBtn.disabled = false;
            }
        });
    }
});
