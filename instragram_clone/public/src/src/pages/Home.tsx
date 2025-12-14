import React, { useEffect, useState } from 'react';
import { Post, User } from '../types';
import { getFeed } from '../services/mockBackend';
import { PostCard } from '../components/PostCard';

interface HomeProps {
    currentUser: User;
    refreshTrigger: number;
}

export const Home: React.FC<HomeProps> = ({ currentUser, refreshTrigger }) => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFeed = async () => {
            setLoading(true);
            try {
                const feedPosts = await getFeed(currentUser.id);
                setPosts(feedPosts);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchFeed();
    }, [currentUser.id, refreshTrigger]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    return (
        <div className="max-w-[470px] mx-auto">
            {/* Stories Placeholder (Visual Only) */}
            <div className="flex space-x-4 mb-8 overflow-x-auto no-scrollbar pb-2">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="flex flex-col items-center space-y-1 min-w-[64px]">
                        <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 to-purple-600">
                            <div className="w-full h-full rounded-full bg-white p-[2px]">
                                <img
                                    src={`https://i.pravatar.cc/150?img=${i + 10}`}
                                    className="w-full h-full rounded-full object-cover"
                                    alt="story"
                                />
                            </div>
                        </div>
                        <div className="text-xs truncate w-16 text-center">user_{i + 1}</div>
                    </div>
                ))}
            </div>

            {posts.length === 0 ? (
                <div className="text-center py-10">
                    <h2 className="text-xl font-semibold mb-2">Welcome to InstaClone!</h2>
                    <p className="text-gray-500 mb-4">Follow some users or create a post to get started.</p>
                    <p className="text-sm text-gray-400">Try searching for "johndoe" or "travel_mike" in the simulated backend.</p>
                </div>
            ) : (
                posts.map(post => (
                    <PostCard key={post.id} post={post} currentUserId={currentUser.id} />
                ))
            )}
        </div>
    );
};
