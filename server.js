const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));

// In-Memory Database
let users = [
    { id: 1, username: 'alice', followers: [2] },
    { id: 2, username: 'bob', followers: [1] }
];

let posts = [
    { id: 1, userId: 1, username: 'alice', content: 'Hello World! My first post.', likes: 2, comments: [{ username: 'bob', text: 'Welcome Alice!' }] },
    { id: 2, userId: 2, username: 'bob', content: 'Learning full stack development today.', likes: 1, comments: [] }
];

// 1. Get all data (Users & Posts)
app.get('/api/data', (req, res) => {
    res.json({ users, posts });
});

// 2. Create a Post
app.post('/api/posts', (req, res) => {
    const { userId, content } = req.body;
    const user = users.find(u => u.id === parseInt(userId));
    if (!user) return res.status(404).json({ error: 'User not found' });

    const newPost = {
        id: posts.length + 1,
        userId: user.id,
        username: user.username,
        content,
        likes: 0,
        comments: []
    };
    posts.unshift(newPost);
    res.json(newPost);
});

// 3. Like a Post
app.post('/api/posts/:id/like', (req, res) => {
    const post = posts.find(p => p.id === parseInt(req.params.id));
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.likes += 1;
    res.json(post);
});

// 4. Add Comment to a Post
app.post('/api/posts/:id/comment', (req, res) => {
    const { username, text } = req.body;
    const post = posts.find(p => p.id === parseInt(req.params.id));
    if (!post) return res.status(404).json({ error: 'Post not found' });
    
    post.comments.push({ username, text });
    res.json(post);
});

// 5. Follow a User
app.post('/api/follow', (req, res) => {
    const { currentUserId, targetUserId } = req.body;
    const currentUser = users.find(u => u.id === parseInt(currentUserId));
    const targetUser = users.find(u => u.id === parseInt(targetUserId));

    if (!currentUser || !targetUser) return res.status(404).json({ error: 'User not found' });

    if (!targetUser.followers.includes(currentUser.id)) {
        targetUser.followers.push(currentUser.id);
    }
    res.json({ success: true, targetUser });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});