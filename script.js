let appData = { users: [], posts: [] };
let currentUserId = 1;

async function fetchData() {
    const res = await fetch('/api/data');
    appData = await res.json();
    updateProfileView();
    renderFeed();
}

function switchUser() {
    currentUserId = parseInt(document.getElementById('userSelect').value);
    updateProfileView();
}

function updateProfileView() {
    const user = appData.users.find(u => u.id === currentUserId);
    if (!user) return;
    
    // Find other users to follow
    let followHtml = `<p><strong>Profile:</strong> @${user.username} \vert{} <strong>Followers:</strong>${user.followers.length}</p>`;
    followHtml += `<strong>Suggestions to Follow:</strong>`;
    appData.users.forEach(u => {
        if (u.id !== currentUserId) {
            const isFollowing = u.followers.includes(currentUserId);
            followHtml += ` <span>@${u.username} <button onclick="followUser(${u.id})">${isFollowing ? 'Following' : 'Follow'}</button></span>`;
        }
    });
    document.getElementById('profileInfo').innerHTML = followHtml;
}

async function followUser(targetUserId) {
    await fetch('/api/follow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentUserId, targetUserId })
    });
    fetchData();
}

async function createPost() {
    const content = document.getElementById('postContent').value;
    if (!content) return;

    await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId, content })
    });

    document.getElementById('postContent').value = '';
    fetchData();
}

async function likePost(postId) {
    await fetch(`/api/posts/${postId}/like`, { method: 'POST' });
    fetchData();
}

async function addComment(postId) {
    const text = document.getElementById(`comment-input-${postId}`).value;
    if (!text) return;
    
    const user = appData.users.find(u => u.id === currentUserId);

    await fetch(`/api/posts/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user.username, text })
    });
    fetchData();
}

function renderFeed() {
    const feed = document.getElementById('feed');
    feed.innerHTML = '';

    appData.posts.forEach(post => {
        let commentsHtml = post.comments.map(c => `<div><b>@${c.username}:</b>${c.text}</div>`).join('');

        const postDiv = document.createElement('div');
        postDiv.className = 'post';
        postDiv.innerHTML = `
            <strong>@${post.username}</strong>
            <p>${post.content}</p>
            <button onclick="likePost(${post.id})">❤️ Like (${post.likes})</button>
            <div class="comments">
                <p><strong>Comments:</strong></p>
                ${commentsHtml}
                <input type="text" id="comment-input-${post.id}" placeholder="Write a comment...">
                <button onclick="addComment(${post.id})">Comment</button>
            </div>
        `;
        feed.appendChild(postDiv);
    });
}

// Initial load
fetchData();