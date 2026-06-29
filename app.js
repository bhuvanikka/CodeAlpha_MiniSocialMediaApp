let currentUsername = null; 
let activeChatUser = null;
let allUsers = ['vasi_j', 'yogi_v', 'sharu_v']; 

let posts = [
    {
        id: 1,
        author: 'yogi_v',
        caption: 'Welcome to Pixora! Creative workspace looks completely clean. 🚀',
        image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=500',
        likes: 15,
        likedBy: [],
        comments: [{ user: 'vasi_j', text: 'Stunning theme!' }]
    },
    {
        id: 2,
        author: 'sharu_v',
        caption: 'Morning layouts with Pixora network setup. Perfect! ☕💻',
        image: '',
        likes: 9,
        likedBy: [],
        comments: []
    }
];

let messages = {
    'vasi_j-yogi_v': [{ sender: 'yogi_v', text: 'Hi Vasi, did you check the updated Pixora app?' }],
    'vasi_j-sharu_v': [{ sender: 'sharu_v', text: 'Hey, connect with me on Pixora feed!' }],
};

function toggleAuthMode(mode) {
    const loginSection = document.getElementById('auth-login-section');
    const signupSection = document.getElementById('auth-signup-section');
    document.getElementById('login-error').style.display = 'none';
    document.getElementById('signup-error').style.display = 'none';
    document.getElementById('signup-success').style.display = 'none';
    
    if (mode === 'signup') {
        loginSection.style.display = 'none';
        signupSection.style.display = 'block';
    } else {
        loginSection.style.display = 'block';
        signupSection.style.display = 'none';
    }
}

function handleSignUp() {
    const signupInput = document.getElementById('signup-username').value.trim().toLowerCase();
    const errorTxt = document.getElementById('signup-error');
    const successTxt = document.getElementById('signup-success');

    if (!signupInput) {
        errorTxt.innerText = "Username cannot be empty!";
        errorTxt.style.display = 'block';
        return;
    }

    if (allUsers.includes(signupInput)) {
        errorTxt.innerText = "Username already exists!";
        errorTxt.style.display = 'block';
        successTxt.style.display = 'none';
    } else {
        allUsers.push(signupInput);
        errorTxt.style.display = 'none';
        successTxt.style.display = 'block';
        document.getElementById('signup-username').value = '';
        setTimeout(() => {
            toggleAuthMode('login');
            document.getElementById('login-username').value = signupInput;
        }, 1500);
    }
}

function handleLogin() {
    const usernameInput = document.getElementById('login-username').value.trim().toLowerCase();
    const errorTxt = document.getElementById('login-error');

    if (allUsers.includes(usernameInput)) {
        errorTxt.style.display = 'none';
        currentUsername = usernameInput;
        document.getElementById('login-container').style.display = 'none';
        document.getElementById('main-app').style.display = 'flex';
        document.getElementById('current-user-display').innerText = `@${currentUsername}`;
        renderPosts();
        renderChatList();
    } else {
        errorTxt.style.display = 'block';
    }
}

function handleLogout() {
    currentUsername = null;
    activeChatUser = null;
    document.getElementById('login-username').value = '';
    document.getElementById('login-container').style.display = 'flex';
    document.getElementById('main-app').style.display = 'none';
    toggleAuthMode('login');
    switchTab('feed');
}

function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    document.querySelectorAll('.sidebar nav a').forEach(nav => nav.classList.remove('active'));
    document.getElementById(`nav-${tabName}`).classList.add('active');
}

function renderPosts() {
    const container = document.getElementById('posts-container');
    container.innerHTML = '';
    posts.forEach(post => {
        const hasLiked = post.likedBy.includes(currentUsername);
        const imageHtml = post.image ? `<img src="${post.image}" class="post-img" alt="post">` : '';
        let commentsHtml = '';
        post.comments.forEach(c => {
            commentsHtml += `<div class="comment"><span>@${c.user}:</span>${c.text}</div>`;
        });

        const postCard = document.createElement('div');
        postCard.className = 'post-card';
        postCard.innerHTML = `
            <div class="post-header">
                <div class="avatar">${post.author[0].toUpperCase()}</div>
                <div>@${post.author}</div>
            </div>
            <p>${post.caption}</p>
            ${imageHtml}
            <div class="post-actions" onclick="toggleLike(${post.id})">
                <i class="fas fa-heart ${hasLiked ? 'liked' : ''}"></i>
                <span style="font-size:0.9rem; font-weight:600; color:var(--text-muted);">${post.likes} likes</span>
            </div>
            <div class="comments-section">
                <div class="comments-list">${commentsHtml}</div>
                <div class="comment-input-area">
                    <input type="text" id="comment-in-${post.id}" placeholder="Write a comment...">
                    <button class="btn-primary" style="padding:0.4rem 1rem; font-size:0.85rem;" onclick="addComment(${post.id})">Reply</button>
                </div>
            </div>
        `;
        container.appendChild(postCard);
    });
}

function toggleLike(postId) {
    const post = posts.find(p => p.id === postId);
    if (post.likedBy.includes(currentUsername)) {
        post.likedBy = post.likedBy.filter(u => u !== currentUsername);
        post.likes--;
    } else {
        post.likedBy.push(currentUsername);
        post.likes++;
    }
    renderPosts();
}

function addComment(postId) {
    const input = document.getElementById(`comment-in-${postId}`);
    if (!input.value.trim()) return;
    const post = posts.find(p => p.id === postId);
    post.comments.push({ user: currentUsername, text: input.value });
    input.value = '';
    renderPosts();
}

function openPostModal() { document.getElementById('postModal').style.display = 'flex'; }
function closePostModal() { document.getElementById('postModal').style.display = 'none'; }

function submitPost() {
    const caption = document.getElementById('post-caption').value;
    const imgUrl = document.getElementById('post-img-url').value;
    if (!caption.trim()) return;
    posts.unshift({
        id: Date.now(),
        author: currentUsername,
        caption: caption,
        image: imgUrl,
        likes: 0,
        likedBy: [],
        comments: []
    });
    document.getElementById('post-caption').value = '';
    document.getElementById('post-img-url').value = '';
    closePostModal();
    renderPosts();
}

// Chat functions
function renderChatList() {
    const chatList = document.getElementById('chat-list');
    chatList.innerHTML = '';
    const targets = allUsers.filter(u => u !== currentUsername);
    targets.forEach(user => {
        const item = document.createElement('div');
        item.className = 'chat-item';
        item.innerText = `@${user}`;
        item.onclick = () => openChatWith(user);
        chatList.appendChild(item);
    });
}

function openChatWith(user) {
    activeChatUser = user;
    document.getElementById('chat-header').innerText = `Chatting with @${user}`;
    renderMessages();
}

function getChatKey(u1, u2) { return [u1, u2].sort().join('-'); }

function renderMessages() {
    if (!activeChatUser) return;
    const chatBox = document.getElementById('chat-messages');
    chatBox.innerHTML = '';
    const key = getChatKey(currentUsername, activeChatUser);
    const chatHistory = messages[key] || [];
    chatHistory.forEach(msg => {
        const msgDiv = document.createElement('div');
        msgDiv.className = `msg ${msg.sender === currentUsername ? 'sent' : 'received'}`;
        msgDiv.innerText = msg.text;
        chatBox.appendChild(msgDiv);
    });
    chatBox.scrollTop = chatBox.scrollHeight;
}

function sendMessage() {
    const input = document.getElementById('msg-input');
    if (!input.value.trim() || !activeChatUser) return;
    const key = getChatKey(currentUsername, activeChatUser);
    if (!messages[key]) messages[key] = [];
    messages[key].push({ sender: currentUsername, text: input.value });
    input.value = '';
    renderMessages();
}