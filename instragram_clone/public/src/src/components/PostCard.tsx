import React, { useState } from 'react';
import { Post, Comment } from '../types';
import { toggleLike, addComment } from '../services/mockBackend';
import { Heart, MessageCircle, Send } from 'lucide-react';

interface PostCardProps {
    post: Post;
    currentUserId: string;
}

export const PostCard: React.FC<PostCardProps> = ({ post, currentUserId }) => {
    const [isLiked, setIsLiked] = useState(post.likes.includes(currentUserId));
    const [likesCount, setLikesCount] = useState(post.likes.length);
    const [comments, setComments] = useState<Comment[]>(post.comments);
    const [commentText, setCommentText] = useState('');
    const [isSubmittingComment, setIsSubmittingComment] = useState(false);

    const handleLike = async () => {
        // Optimistic UI update
        const newIsLiked = !isLiked;
        setIsLiked(newIsLiked);
        setLikesCount(prev => newIsLiked ? prev + 1 : prev - 1);

        // API Call
        await toggleLike(post.id, currentUserId);
    };

    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!commentText.trim()) return;

        setIsSubmittingComment(true);
        try {
            const newComment = await addComment(post.id, currentUserId, commentText);
            setComments([...comments, newComment]);
            setCommentText('');
        } catch (err) {
            console.error(err);
        } finally {
            setIsSubmittingComment(false);
        }
    };

    return (
        <div className="bg-white border border-gray-200 rounded-lg mb-6 overflow-hidden shadow-sm">
            {/* Header */}
            <div className="flex items-center p-3">
                <img
                    src={post.userAvatar}
                    alt={post.username}
                    className="w-8 h-8 rounded-full object-cover mr-3 border border-gray-200"
                />
                <span className="font-semibold text-sm cursor-pointer hover:underline" onClick={() => window.location.hash = `#/profile/${post.username}`}>
                    {post.username}
                </span>
            </div>

            {/* Image */}
            <div className="w-full bg-gray-100 flex items-center justify-center">
                <img
                    src={post.imageUrl}
                    alt="Post content"
                    className="w-full h-auto object-cover max-h-[600px]"
                    loading="lazy"
                />
            </div>

            {/* Actions */}
            <div className="p-3">
                <div className="flex items-center space-x-4 mb-2">
                    <button onClick={handleLike} className="focus:outline-none transition-transform active:scale-110">
                        <Heart
                            className={`w-7 h-7 ${isLiked ? 'text-red-500 fill-current' : 'text-gray-700 hover:text-gray-500'}`}
                        />
                    </button>
                    <button className="focus:outline-none transition-transform active:scale-110">
                        <MessageCircle className="w-7 h-7 text-gray-700 hover:text-gray-500" />
                    </button>
                </div>

                <div className="font-semibold text-sm mb-1">
                    {likesCount} likes
                </div>

                {/* Caption */}
                <div className="text-sm mb-2">
                    <span className="font-semibold mr-2 cursor-pointer" onClick={() => window.location.hash = `#/profile/${post.username}`}>{post.username}</span>
                    <span>{post.caption}</span>
                </div>

                {/* Comments */}
                {comments.length > 0 && (
                    <div className="text-sm text-gray-500 mb-1 cursor-pointer">
                        View all {comments.length} comments
                    </div>
                )}
                <div className="space-y-1 mb-2">
                    {comments.slice(-2).map((comment) => (
                        <div key={comment.id} className="text-sm">
                            <span className="font-semibold mr-2">{comment.username}</span>
                            <span>{comment.text}</span>
                        </div>
                    ))}
                </div>

                <div className="text-[10px] text-gray-400 uppercase mb-3">
                    {new Date(post.createdAt).toLocaleDateString()}
                </div>

                {/* Comment Input */}
                <form onSubmit={handleCommentSubmit} className="flex items-center border-t pt-3">
                    <input
                        type="text"
                        placeholder="Add a comment..."
                        className="flex-1 text-sm outline-none"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                    />
                    <button
                        type="submit"
                        disabled={!commentText.trim() || isSubmittingComment}
                        className={`text-blue-500 font-semibold text-sm ml-2 ${!commentText.trim() ? 'opacity-50 cursor-default' : 'hover:text-blue-700'}`}
                    >
                        Post
                    </button>
                </form>
            </div>
        </div>
    );
};
