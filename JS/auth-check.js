/**
 * auth-check.js
 * Included in the <head> of protected pages to prevent flash of content
 * Redirects to the login page if the user is not authenticated.
 */
(function() {
    const userId = localStorage.getItem("user_id");
    
    if (!userId) {
        // Redirect to login page
        window.location.replace("/templates/login.html");
    }
})();
