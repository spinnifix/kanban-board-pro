import React, { useState } from 'react';
import { loginUser, registerUser } from '../api/axios';
import { Lock, User, ArrowRight, AlertCircle } from 'lucide-react'; // Added AlertIcon

interface Props {
    onLoginSuccess: (user: any) => void;
}

export const LoginScreen = ({ onLoginSuccess }: Props) => {
    const [isRegistering, setIsRegistering] = useState(false);
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); // Clear previous errors

        try {
            if (isRegistering) {
                await registerUser(username, password, name);
                setIsRegistering(false);
                setError('');
                alert("Account created! Please log in.");
            } else {
                const data = await loginUser(username, password);
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data));
                onLoginSuccess(data);
            }
        } catch (err: any) {
            // Get the specific error from the backend
            const backendError = err.response?.data?.error;

            // Check if it's a login failure
            if (backendError === "User not found" || backendError === "Invalid credentials") {
                setError("Invalid username or password");
            } else if (backendError) {
                setError(backendError); // Show other specific errors (like "Username taken")
            } else {
                setError("Connection to server failed");
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
                <div className="bg-blue-600 p-8 text-center">
                    <h2 className="text-3xl font-bold text-white mb-2">Kanban Pro</h2>
                    <p className="text-blue-100">
                        {isRegistering ? "Create your private workspace" : "Welcome back, Commander"}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {/* Error Message Box */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            <span className="font-medium">{error}</span>
                        </div>
                    )}

                    <div className="space-y-4">
                        {isRegistering && (
                            <div className="relative">
                                <User className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
                                <input 
                                    type="text" 
                                    placeholder="Full Name (e.g. Deepak Raj)" 
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    required
                                />
                            </div>
                        )}

                        <div className="relative">
                            <User className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
                            <input 
                                type="text" 
                                placeholder="Username" 
                                value={username}
                                onChange={(e) => {
                                    setUsername(e.target.value);
                                    setError(''); // Clear error when typing
                                }}
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                required
                            />
                        </div>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
                            <input 
                                type="password" 
                                placeholder="Password" 
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setError(''); // Clear error when typing
                                }}
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                required
                            />
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                        {isRegistering ? "Sign Up" : "Log In"}
                        <ArrowRight className="w-5 h-5" />
                    </button>

                    <p className="text-center text-gray-500 text-sm">
                        {isRegistering ? "Already have an account?" : "No account yet?"}{" "}
                        <button 
                            type="button"
                            onClick={() => {
                                setIsRegistering(!isRegistering);
                                setError('');
                            }}
                            className="text-blue-600 font-semibold hover:underline"
                        >
                            {isRegistering ? "Log In" : "Register"}
                        </button>
                    </p>
                </form>
            </div>
        </div>
    );
};