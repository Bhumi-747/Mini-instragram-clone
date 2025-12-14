import React, { useEffect, useState } from 'react';
import { User, Post } from '../types';
import { getUserProfile, followUser } from '../services/mockBackend';
import { Grid, Bookmark, Tag } from 'lucide-react';

interface ProfileProps {
    currentUser: User;
    username: string; // From URL params
}

export const Profile: React.FC<ProfileProps> = ({ currentUser, username }) => {
    const [profileUser, setProfileUser] = useState<User | null>(null);
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFollowing, setIsFollowing] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError('');
            try {
                const { user, posts } = await getUserProfile(username);
                setProfileUser(user);
                setPosts(posts);
                setIsFollowing(user.followers.includes(currentUser.id));
            } catch (err) {
                setError('User not found');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [username, currentUser.id]);

    const handleFollowToggle = async () => {
        if (!profileUser) return;

        // Optimistic Update
        setIsFollowing(!isFollowing);

        // Update local stats display optimistically
        setProfileUser(prev => {
            if (!prev) return null;
            const newFollowers = !isFollowing
                ? [...prev.followers, currentUser.id]
                : prev.followers.filter(id => id !== currentUser.id);
            return { ...prev, followers: newFollowers };
        });

        try {
            await followUser(currentUser.id, profileUser.id);
        } catch (err) {
            // Revert if error
            setIsFollowing(!isFollowing);
        }
    };

    if (loading) return <div className="flex justify-center p-10">Loading...</div>;
    if (error || !profileUser) return <div className="text-center p-10 text-red-500">{error}</div>;

    const isOwnProfile = currentUser.id === profileUser.id;

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <header className="flex flex-col md:flex-row items-center md:items-start md:space-x-12 mb-12 px-4 md:px-0">
                <div className="flex-shrink-0 mb-6 md:mb-0">
                    <img
                        src={profileUser.avatar}
                        alt={profileUser.username}
                        className="w-20 h-20 md:w-36 md:h-36 rounded-full object-cover border border-gray-200"
                    />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex flex-col md:flex-row md:items-center mb-4 space-y-4 md:space-y-0">
                        <h2 className="text-xl md:text-2xl font-light mr-4 text-center md:text-left">{profileUser.username}</h2>

                        <div className="flex justify-center md:justify-start space-x-2">
                            {isOwnProfile ? (
                                <button className="px-4 py-1.5 border border-gray-300 rounded font-semibold text-sm hover:bg-gray-50">
                                    Edit Profile
                                </button>
                            ) : (
                                <button
                                    onClick={handleFollowToggle}
                                    className={`px-6 py-1.5 rounded font-semibold text-sm text-white ${isFollowing ? 'bg-gray-500' : 'bg-blue-500 hover:bg-blue-600'}`}
                                >
                                    {isFollowing ? 'Unfollow' : 'Follow'}
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-center md:justify-start space-x-8 mb-4 border-t md:border-none pt-4 md:pt-0 border-gray-100 w-full">
                        <div className="text-center md:text-left"><span className="font-bold block md:inline">{posts.length}</span> posts</div>
                        <div className="text-center md:text-left"><span className="font-bold block md:inline">{profileUser.followers.length}</span> followers</div>
                        <div className="text-center md:text-left"><span className="font-bold block md:inline">{profileUser.following.length}</span> following</div>
                    </div>

                    <div className="hidden md:block">
                        <h3 className="font-bold text-sm">{profileUser.fullName}</h3>
                        <p className="text-sm">Digital Creator 📸 | Traveler ✈️ | Coffee Lover ☕</p>
                    </div>
                </div>
            </header>

            {/* Mobile Bio */}
            <div className="md:hidden px-4 mb-6">
                <h3 className="font-bold text-sm">{profileUser.fullName}</h3>
                <p className="text-sm">Digital Creator 📸 | Traveler ✈️ | Coffee Lover ☕</p>
            </div>

            {/* Tabs */}
            <div className="border-t border-gray-200 flex justify-center space-x-12 text-xs font-semibold tracking-widest text-gray-500 uppercase">
                <div className="border-t border-black text-black py-4 flex items-center space-x-1 cursor-pointer">
                    <Grid size={12} /> <span>Posts</span>
                </div>
                <div className="py-4 flex items-center space-x-1 cursor-pointer hover:text-gray-400">
                    <Bookmark size={12} /> <span>Saved</span>
                </div>
                <div className="py-4 flex items-center space-x-1 cursor-pointer hover:text-gray-400">
                    <Tag size={12} /> <span>Tagged</span>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-3 gap-1 md:gap-8">
                {posts.map(post => (
                    <div key={post.id} className="relative aspect-square bg-gray-100 group cursor-pointer hover:opacity-90">
                        <img src={post.imageUrl} alt="" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/30 hidden group-hover:flex items-center justify-center space-x-4 text-white font-bold">
                            <div className="flex items-center"><span className="mr-1">❤️</span> {post.likes.length}</div>
                            <div className="flex items-center"><span className="mr-1">💬</span> {post.comments.length}</div>
                        </div>
                    </div>
                ))}
                {posts.length === 0 && (
                    <div className="col-span-3 py-20 text-center text-gray-500">
                        <div className="border-2 border-black rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                            <Grid size={32} className="text-black" />
                        </div>
                        <h3 className="text-2xl font-bold text-black mb-2">No Posts Yet</h3>
                    </div>
                )}
            </div>
        </div>
    );
};
