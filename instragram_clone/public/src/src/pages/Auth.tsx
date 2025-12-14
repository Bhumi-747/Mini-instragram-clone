import React, { useState } from 'react';
import { login, signup } from '../services/mockBackend';
import { User } from '../types';

interface AuthProps {
    onLogin: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                const { user } = await login(username, password);
                onLogin(user);
            } else {
                const { user } = await signup(username, fullName, password);
                onLogin(user);
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-xs w-full space-y-4">
                <div className="bg-white border border-gray-300 p-8 flex flex-col items-center">
                    <h1 className="text-3xl font-serif italic mb-8">InstaClone</h1>

                    <form className="w-full space-y-3" onSubmit={handleSubmit}>
                        {!isLogin && (
                            <input
                                type="text"
                                required
                                className="appearance-none rounded-sm relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:border-gray-400 focus:z-10 sm:text-xs bg-gray-50"
                                placeholder="Full Name"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                            />
                        )}
                        <input
                            type="text"
                            required
                            className="appearance-none rounded-sm relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:border-gray-400 focus:z-10 sm:text-xs bg-gray-50"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                        <input
                            type="password"
                            required
                            className="appearance-none rounded-sm relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:border-gray-400 focus:z-10 sm:text-xs bg-gray-50"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        {error && <p className="text-red-500 text-xs text-center">{error}</p>}

                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative w-full flex justify-center py-1.5 px-4 border border-transparent text-sm font-medium rounded-sm text-white bg-blue-500 hover:bg-blue-600 focus:outline-none disabled:opacity-50"
                        >
                            {loading ? 'Processing...' : (isLogin ? 'Log In' : 'Sign up')}
                        </button>
                    </form>

                    <div className="flex items-center my-4 w-full">
                        <div className="h-px bg-gray-300 flex-1"></div>
                        <span className="px-4 text-xs text-gray-500 font-semibold">OR</span>
                        <div className="h-px bg-gray-300 flex-1"></div>
                    </div>

                    <button className="text-[#385185] text-sm font-semibold flex items-center">
                        Log in with Facebook
                    </button>
                </div>

                <div className="bg-white border border-gray-300 p-4 text-center">
                    <p className="text-sm">
                        {isLogin ? "Don't have an account? " : "Have an account? "}
                        <button
                            onClick={() => { setIsLogin(!isLogin); setError(''); }}
                            className="font-semibold text-blue-500"
                        >
                            {isLogin ? 'Sign up' : 'Log in'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};
