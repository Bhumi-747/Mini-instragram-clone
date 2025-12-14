import React, { useState } from 'react';
import { Home, PlusSquare, User, LogOut, Instagram } from 'lucide-react';
import { User as UserType } from '../types';
import { createPost, logout } from '../services/mockBackend';

interface LayoutProps {
    children: React.ReactNode;
    currentUser: UserType;
    onLogout: () => void;
    onPostCreated: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentUser, onLogout, onPostCreated }) => {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [imageUrl, setImageUrl] = useState('');
    const [caption, setCaption] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleCreatePost = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!imageUrl) return;

        setIsSubmitting(true);
        try {
            await createPost(currentUser.id, imageUrl, caption);
            onPostCreated();
            setIsCreateModalOpen(false);
            setImageUrl('');
            setCaption('');
            // Navigate to home to see new post
            window.location.hash = '#/';
        } catch (err) {
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col md:flex-row">
            {/* Sidebar - Desktop */}
            <div className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 h-screen sticky top-0 px-4 py-8 z-20">
                <div className="mb-8 px-2">
                    {/* Instagram Logo Text Placeholder */}
                    <h1 className="text-2xl font-bold italic font-serif">InstaClone</h1>
                </div>

                <nav className="flex-1 space-y-2">
                    <NavItem href="#/" icon={<Home size={24} />} label="Home" />
                    <div
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center p-3 rounded-full hover:bg-gray-100 cursor-pointer transition-colors group"
                    >
                        <PlusSquare size={24} className="group-hover:scale-105 transition-transform" />
                        <span className="ml-4 font-medium">Create</span>
                    </div>
                    <NavItem href={`#/profile/${currentUser.username}`} icon={<User size={24} />} label="Profile" />
                </nav>

                <div className="mt-auto">
                    <button
                        onClick={() => { logout(); onLogout(); }}
                        className="flex items-center p-3 w-full rounded-full hover:bg-gray-100 cursor-pointer text-red-500"
                    >
                        <LogOut size={24} />
                        <span className="ml-4 font-medium">Log out</span>
                    </button>
                </div>
            </div>

            {/* Bottom Nav - Mobile */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-4 py-3 flex justify-between items-center">
                <a href="#/" className="p-2"><Home size={24} /></a>
                <button onClick={() => setIsCreateModalOpen(true)} className="p-2"><PlusSquare size={24} /></button>
                <a href={`#/profile/${currentUser.username}`} className="p-2"><User size={24} /></a>
                <button onClick={() => { logout(); onLogout(); }} className="p-2 text-red-500"><LogOut size={24} /></button>
            </div>

            {/* Main Content */}
            <main className="flex-1 bg-gray-50 min-h-screen pb-20 md:pb-0">
                <div className="max-w-2xl mx-auto pt-8 px-4">
                    {children}
                </div>
            </main>

            {/* Create Post Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="border-b p-3 text-center font-bold text-gray-800 relative">
                            Create new post
                            <button
                                onClick={() => setIsCreateModalOpen(false)}
                                className="absolute right-3 top-3 text-blue-500 font-semibold text-sm hover:text-blue-700"
                            >
                                Cancel
                            </button>
                        </div>
                        <form onSubmit={handleCreatePost} className="p-4 flex flex-col h-[500px]">
                            <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg mb-4 relative overflow-hidden group">
                                {imageUrl ? (
                                    <img src={imageUrl} alt="Preview" className="w-full h-full object-contain" />
                                ) : (
                                    <div className="text-center p-8 text-gray-500">
                                        <Instagram className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                        <p>Paste an image URL below</p>
                                    </div>
                                )}
                            </div>

                            <input
                                type="text"
                                placeholder="Image URL (e.g. https://picsum.photos/600)"
                                className="w-full border rounded-md p-2 mb-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                required
                            />

                            <textarea
                                placeholder="Write a caption..."
                                className="w-full border rounded-md p-2 mb-4 text-sm resize-none h-24 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={caption}
                                onChange={(e) => setCaption(e.target.value)}
                            />

                            <button
                                type="submit"
                                disabled={isSubmitting || !imageUrl}
                                className={`w-full bg-blue-500 text-white py-2 rounded-md font-semibold ${isSubmitting ? 'opacity-70' : 'hover:bg-blue-600'}`}
                            >
                                {isSubmitting ? 'Sharing...' : 'Share'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const NavItem: React.FC<{ href: string; icon: React.ReactNode; label: string }> = ({ href, icon, label }) => (
    <a
        href={href}
        className="flex items-center p-3 rounded-full hover:bg-gray-100 cursor-pointer transition-colors group"
    >
        <div className="group-hover:scale-105 transition-transform">{icon}</div>
        <span className="ml-4 font-medium">{label}</span>
    </a>
);
