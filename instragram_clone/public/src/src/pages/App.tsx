import React, { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Auth } from './Auth';
import { Home } from './Home';
import { Profile } from './Profile';
import { Layout } from '../components/Layout';
import { getSession } from '../services/mockBackend';
import { User } from '../types';
import { useParams } from 'react-router-dom';

function AppContent() {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshTrigger, setRefreshTrigger] = useState(0); // Used to reload feed

    useEffect(() => {
        const user = getSession();
        setCurrentUser(user);
        setLoading(false);
    }, []);

    const handleLogout = () => {
        setCurrentUser(null);
    };

    const handlePostCreated = () => {
        setRefreshTrigger(prev => prev + 1);
    };

    if (loading) return null;

    return (
        <Routes>
            <Route path="/login" element={
                currentUser ? <Navigate to="/" /> : <Auth onLogin={setCurrentUser} />
            } />

            <Route path="/" element={
                currentUser ? (
                    <Layout currentUser={currentUser} onLogout={handleLogout} onPostCreated={handlePostCreated}>
                        <Home currentUser={currentUser} refreshTrigger={refreshTrigger} />
                    </Layout>
                ) : (
                    <Navigate to="/login" />
                )
            } />

            <Route path="/profile/:username" element={
                currentUser ? (
                    <Layout currentUser={currentUser} onLogout={handleLogout} onPostCreated={handlePostCreated}>
                        <ProfileWrapper currentUser={currentUser} />
                    </Layout>
                ) : (
                    <Navigate to="/login" />
                )
            } />

            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
}

// Wrapper to extract params
const ProfileWrapper: React.FC<{ currentUser: User }> = ({ currentUser }) => {
    const { username } = useParams<{ username: string }>();
    return <Profile currentUser={currentUser} username={username || currentUser.username} />;
};

export default function App() {
    return (
        <HashRouter>
            <AppContent />
        </HashRouter>
    );
}