export interface User {
    id: string;
    username: string;
    fullName: string;
    avatar: string;
    followers: string[]; // array of userIds
    following: string[]; // array of userIds
    password?: string; // In a real app, this is hashed. Stored here for mock simulation.
}

export interface Comment {
    id: string;
    userId: string;
    username: string;
    text: string;
    createdAt: number;
}

export interface Post {
    id: string;
    userId: string;
    username: string;
    userAvatar: string;
    imageUrl: string;
    caption: string;
    likes: string[]; // array of userIds
    comments: Comment[];
    createdAt: number;
}

export interface AuthResponse {
    user: User;
    token: string;
}
