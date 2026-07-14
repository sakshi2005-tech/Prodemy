const API_URL = "http://localhost:5001";
const feed = document.getElementById("feed");
const postBtn = document.getElementById("postBtn");
const postInput = document.getElementById("postInput");
const currentUserId = localStorage.getItem("user_id");
const currentUserName = localStorage.getItem("username");

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  if (currentUserName) {
    postInput.placeholder = `What's on your mind, ${currentUserName}?`;
  }
  loadPosts();
});

// ────────────────────────────────────────────────────────────
// Fetch and Render Posts
// ────────────────────────────────────────────────────────────
async function loadPosts() {
  try {
    const url = currentUserId
      ? `${API_URL}/community/posts?user_id=${currentUserId}`
      : `${API_URL}/community/posts`;

    const res = await fetch(url);
    const posts = await res.json();

    feed.innerHTML = "";

    if (!posts.length) {
      feed.innerHTML = "<p style='text-align:center;color:var(--text-muted);margin-top:40px;'>No posts yet. Be the first to post!</p>";
      return;
    }

    posts.forEach(post => renderPost(post));
  } catch (error) {
    console.error("Error loading posts:", error);
    feed.innerHTML = "<p style='text-align:center;color:var(--text-muted);'>Error loading feed.</p>";
  }
}

function renderPost(post) {
  const postEl = document.createElement("div");
  postEl.className = "post";
  postEl.dataset.id = post._id;

  const initials = post.userInitials || "UU";
  const likeCount = post.like_count ?? post.likes ?? 0;
  const commentCount = post.comment_count ?? (post.comments || []).length;
  const userLiked = post.user_liked || false;

  // Render existing comments
  const commentsHtml = (post.comments || []).map(c => `
    <div class="comment-item" style="margin-top:8px; padding:10px; background:var(--surface-light); border-radius:8px; font-size:14px; line-height:1.4;">
      <strong style="color:var(--text-primary)">${c.userName || "User"}</strong>
      <span style="color:var(--text-muted)"> · </span>
      <span>${c.content}</span>
    </div>
  `).join("");

  // Relative time helper
  const timeAgo = (() => {
    if (!post.created_at) return "Recently";
    const diff = Date.now() - new Date(post.created_at).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return "Just now";
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  })();

  postEl.innerHTML = `
    <div class="post-header">
        <div class="avatar">${initials}</div>
        <div>
            <h4>${post.userName}</h4>
            <span style="font-size:12px; color:var(--text-muted)">${timeAgo}</span>
        </div>
    </div>
    <p style="margin:16px 0; line-height:1.6;">${post.content}</p>

    <div class="post-actions" style="display:flex; gap:16px; margin-bottom:16px;">
        <!-- Like Button -->
        <button class="like-btn"
          data-likes="${likeCount}"
          data-liked="${userLiked}"
          style="display:flex; align-items:center; gap:6px; background:transparent; border:none; cursor:pointer;
                 color:${userLiked ? '#e11d48' : 'var(--text-muted)'}; font-size:14px; font-weight:600; transition:color 0.2s;">
          <i class="${userLiked ? 'bi bi-heart-fill' : 'bi bi-heart'}" style="font-size:17px;"></i>
          <span class="like-count">${likeCount}</span>
        </button>

        <!-- Comment Toggle -->
        <button class="comment-toggle"
          style="display:flex; align-items:center; gap:6px; background:transparent; border:none; cursor:pointer;
                 color:var(--text-muted); font-size:14px; font-weight:600;">
          <i class="bi bi-chat" style="font-size:17px;"></i>
          <span class="comment-count">${commentCount}</span>
        </button>
    </div>

    <!-- Comments Panel (hidden by default) -->
    <div class="comments" style="display:none; border-top:1px solid var(--glass-border); padding-top:14px;">
        <div class="comments-list">${commentsHtml}</div>
        <div style="display:flex; gap:10px; margin-top:12px;">
            <input type="text" class="comment-input"
              placeholder="Write a comment..."
              style="flex:1; padding:10px 14px; border-radius:10px; border:1px solid var(--glass-border);
                     background:var(--surface-light); color:var(--text-primary); font-size:14px; outline:none;">
            <button class="submit-comment-btn"
              style="padding:10px 18px; background:var(--primary); color:white; border:none;
                     border-radius:10px; cursor:pointer; font-size:14px; font-weight:600;">Reply</button>
        </div>
    </div>
  `;

  feed.appendChild(postEl);
}

// ────────────────────────────────────────────────────────────
// Create New Post
// ────────────────────────────────────────────────────────────
postBtn.addEventListener("click", async () => {
  const text = postInput.value.trim();
  if (!text) return;

  if (!currentUserId) {
    alert("Please log in to post.");
    return;
  }

  postBtn.disabled = true;
  postBtn.textContent = "Posting...";

  try {
    const res = await fetch(`${API_URL}/community/posts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: currentUserId, content: text })
    });

    if (res.ok) {
      postInput.value = "";
      loadPosts();
    }
  } catch (error) {
    console.error("Error creating post:", error);
  } finally {
    postBtn.disabled = false;
    postBtn.textContent = "Post";
  }
});

// ────────────────────────────────────────────────────────────
// Event Delegation for Like, Comment Toggle, Submit Comment
// ────────────────────────────────────────────────────────────
document.addEventListener("click", async function (e) {

  // ── Toggle comment panel ──────────────────────────────────
  if (e.target.closest(".comment-toggle")) {
    const postEl = e.target.closest(".post");
    const commentBox = postEl.querySelector(".comments");
    const isOpen = commentBox.style.display === "block";
    commentBox.style.display = isOpen ? "none" : "block";
    if (!isOpen) postEl.querySelector(".comment-input").focus();
    return;
  }

  // ── Like / Unlike ─────────────────────────────────────────
  if (e.target.closest(".like-btn")) {
    if (!currentUserId) {
      alert("Please log in to like posts.");
      return;
    }

    const btn = e.target.closest(".like-btn");
    const postEl = btn.closest(".post");
    const postId = postEl.dataset.id;

    // Optimistic UI update
    const wasLiked = btn.dataset.liked === "true";
    const currentCount = parseInt(btn.dataset.likes, 10) || 0;
    const newCount = wasLiked ? currentCount - 1 : currentCount + 1;
    const newLiked = !wasLiked;

    // Update button state immediately
    setLikeState(btn, newLiked, newCount);

    try {
      const res = await fetch(`${API_URL}/community/posts/${postId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: currentUserId })
      });

      if (res.ok) {
        const data = await res.json();
        // Confirm with actual server count
        setLikeState(btn, data.liked, data.like_count);
      } else {
        // Revert on failure
        setLikeState(btn, wasLiked, currentCount);
      }
    } catch (err) {
      console.error("Like error:", err);
      setLikeState(btn, wasLiked, currentCount);
    }
    return;
  }

  // ── Submit comment ─────────────────────────────────────────
  if (e.target.closest(".submit-comment-btn")) {
    if (!currentUserId) {
      alert("Please log in to comment.");
      return;
    }

    const postEl = e.target.closest(".post");
    const postId = postEl.dataset.id;
    const inputEl = postEl.querySelector(".comment-input");
    const text = inputEl.value.trim();
    if (!text) return;

    const submitBtn = e.target.closest(".submit-comment-btn");
    submitBtn.disabled = true;
    submitBtn.textContent = "...";

    try {
      const res = await fetch(`${API_URL}/community/posts/${postId}/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: currentUserId, content: text })
      });

      if (res.ok) {
        inputEl.value = "";

        // Append new comment to the list (no full reload)
        const commentsList = postEl.querySelector(".comments-list");
        const newComment = document.createElement("div");
        newComment.className = "comment-item";
        newComment.style.cssText = "margin-top:8px; padding:10px; background:var(--surface-light); border-radius:8px; font-size:14px; line-height:1.4;";
        newComment.innerHTML = `<strong style="color:var(--text-primary)">${currentUserName || "You"}</strong><span style="color:var(--text-muted)"> · </span><span>${text}</span>`;
        commentsList.appendChild(newComment);

        // Increment comment count badge
        const countEl = postEl.querySelector(".comment-count");
        countEl.textContent = parseInt(countEl.textContent, 10) + 1;
      }
    } catch (err) {
      console.error("Comment error:", err);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Reply";
    }
    return;
  }
});

// ────────────────────────────────────────────────────────────
// Helper: update like button state
// ────────────────────────────────────────────────────────────
function setLikeState(btn, liked, count) {
  const icon = btn.querySelector("i");
  const countEl = btn.querySelector(".like-count");

  icon.className = liked ? "bi bi-heart-fill" : "bi bi-heart";
  icon.style.fontSize = "17px";
  countEl.textContent = count;
  btn.style.color = liked ? "#e11d48" : "var(--text-muted)";
  btn.dataset.liked = liked;
  btn.dataset.likes = count;
}
