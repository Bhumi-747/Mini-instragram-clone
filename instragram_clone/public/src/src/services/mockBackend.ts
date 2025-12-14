import { User, Post, Comment, AuthResponse } from '../types';

// Initial Seed Data to make the app feel alive
const SEED_USERS: User[] = [
    {
        id: 'user_1',
        username: 'photolover',
        fullName: 'Jane Doe',
        avatar: 'https://picsum.photos/seed/user1/150/150',
        followers: ['user_2'],
        following: ['user_2'],
        password: 'password'
    },
    {
        id: 'user_2',
        username: 'travel_mike',
        fullName: 'Mike Traveler',
        avatar: 'https://picsum.photos/seed/user2/150/150',
        followers: ['user_1'],
        following: ['user_1'],
        password: 'password'
    }
];

const SEED_POSTS: Post[] = [
    {
        id: 'post_1',
        userId: 'user_1',
        username: 'photolover',
        userAvatar: 'https://picsum.photos/seed/user1/150/150',
        imageUrl: 'https://picsum.photos/seed/view1/600/600',
        caption: 'Beautiful morning view! ☀️ #morning #vibes',
        likes: ['user_2'],
        comments: [
            { id: 'c1', userId: 'user_2', username: 'travel_mike', text: 'Stunning shot!', createdAt: Date.now() - 100000 }
        ],
        createdAt: Date.now() - 1000000
    },
    {
        id: 'post_2',
        userId: 'user_2',
        username: 'travel_mike',
        userAvatar: 'https://picsum.photos/seed/user2/150/150',
        imageUrl: 'https://picsum.photos/seed/travel/600/800',
        caption: 'Ready for the next adventure ✈️',
        likes: [],
        comments: [],
        createdAt: Date.now() - 500000
    }
];

const STORAGE_KEYS = {
    USERS: 'instaclone_users',
    POSTS: 'instaclone_posts',
    CURRENT_USER: 'instaclone_current_user'
};

// Helper to initialize storage
const initStorage = () => {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.POSTS)) {
        localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(SEED_POSTS));
    }
};

// Call init immediately
initStorage();

// --- SIMULATED BACKEND METHODS ---

export const getSession = (): User | null => {
    const userStr = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return userStr ? JSON.parse(userStr) : null;
};

export const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
};

export const login = async (username: string, password: string): Promise<AuthResponse> => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network latency

    const users: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
        throw new Error('Invalid credentials');
    }

    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    return { user, token: 'fake-jwt-token' };
};

export const signup = async (username: string, fullName: string, password: string): Promise<AuthResponse> => {
    await new Promise(resolve => setTimeout(resolve, 500));

    const users: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');

    if (users.find(u => u.username === username)) {
        throw new Error('Username already taken');
    }

    const newUser: User = {
        id: `user_${Date.now()}`,
        username,
        fullName,
        password,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random`,
        followers: [],
        following: []
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(newUser));

    return { user: newUser, token: 'fake-jwt-token' };
};

export const getFeed = async (currentUserId: string): Promise<Post[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));

    const users: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const posts: Post[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS) || '[]');
    const currentUser = users.find(u => u.id === currentUserId);

    if (!currentUser) return [];

    // Feed Logic: Show posts from users I follow AND my own posts
    const allowedUserIds = [...currentUser.following, currentUserId];
    const feedPosts = posts
        .filter(p => allowedUserIds.includes(p.userId))
        .sort((a, b) => b.createdAt - a.createdAt);

    return feedPosts;
};

export const getUserProfile = async (username: string): Promise<{ user: User, posts: Post[] }> => {
    await new Promise(resolve => setTimeout(resolve, 300));

    const users: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const allPosts: Post[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS) || '[]');

    const user = users.find(u => u.username === username);
    if (!user) throw new Error('User not found');

    const userPosts = allPosts
        .filter(p => p.userId === user.id)
        .sort((a, b) => b.createdAt - a.createdAt);

    return { user, posts: userPosts };
};

export const createPost = async (userId: string, imageUrl: string, caption: string): Promise<Post> => {
    await new Promise(resolve => setTimeout(resolve, 600));

    const users: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const user = users.find(u => u.id === userId);
    if (!user) throw new Error('User not found');

    const posts: Post[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS) || '[]');

    const newPost: Post = {
        id: `post_${Date.now()}`,
        userId: user.id,
        username: user.username,
        userAvatar: user.avatar,
        imageUrl,
        caption,
        likes: [],
        comments: [],
        createdAt: Date.now()
    };

    posts.unshift(newPost); // Add to beginning
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));

    return newPost;
};

export const toggleLike = async (postId: string, userId: string): Promise<void> => {
    const posts: Post[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS) || '[]');
    const postIndex = posts.findIndex(p => p.id === postId);

    if (postIndex === -1) return;

    const post = posts[postIndex];
    if (post.likes.includes(userId)) {
        post.likes = post.likes.filter(id => id !== userId);
    } else {
        post.likes.push(userId);
    }

    posts[postIndex] = post;
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
};

export const addComment = async (postId: string, userId: string, text: string): Promise<Comment> => {
    const posts: Post[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS) || '[]');
    const users: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const postIndex = posts.findIndex(p => p.id === postId);
    const user = users.find(u => u.id === userId);

    if (postIndex === -1 || !user) throw new Error('Error adding comment');

    const newComment: Comment = {
        id: `c_${Date.now()}`,
        userId,
        username: user.username,
        text,
        createdAt: Date.now()
    };

    posts[postIndex].comments.push(newComment);
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    return newComment;
};

export const followUser = async (currentUserId: string, targetUserId: string): Promise<void> => {
    const users: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');

    const currentUserIdx = users.findIndex(u => u.id === currentUserId);
    const targetUserIdx = users.findIndex(u => u.id === targetUserId);

    if (currentUserIdx === -1 || targetUserIdx === -1) return;

    // Toggle Following
    if (users[currentUserIdx].following.includes(targetUserId)) {
        // Unfollow
        users[currentUserIdx].following = users[currentUserIdx].following.filter(id => id !== targetUserId);
        users[targetUserIdx].followers = users[targetUserIdx].followers.filter(id => id !== currentUserId);
    } else {
        // Follow
        users[currentUserIdx].following.push(targetUserId);
        users[targetUserIdx].followers.push(currentUserId);
    }

    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    // Update current session if needed
    if (currentUserId === JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || '{}').id) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(users[currentUserIdx]));
    }
};
