import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const LoginDebug = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [debugInfo, setDebugInfo] = useState(null);

    const testLogin = async () => {
        try {
            const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
                email,
                password
            });
            setDebugInfo({
                success: true,
                data: response.data
            });
            toast.success('Login successful!');
        } catch (error) {
            setDebugInfo({
                success: false,
                error: error.response?.data?.error || error.message,
                status: error.response?.status
            });
            toast.error('Login failed');
        }
    };

    const testPassword = async () => {
        try {
            const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/test-password`, {
                email,
                password
            });
            setDebugInfo({
                test: true,
                data: response.data
            });
        } catch (error) {
            setDebugInfo({
                error: error.message
            });
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8">
            <div className="bg-white rounded-lg shadow-xl p-8 max-w-2xl w-full">
                <h1 className="text-2xl font-bold mb-6">Login Debug Tool</h1>
                
                <div className="space-y-4 mb-6">
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Email
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                            placeholder="Enter email"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                            placeholder="Enter password"
                        />
                    </div>
                    
                    <div className="flex space-x-4">
                        <button
                            onClick={testLogin}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                        >
                            Test Login
                        </button>
                        <button
                            onClick={testPassword}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                        >
                            Test Password Hash
                        </button>
                    </div>
                </div>

                {debugInfo && (
                    <div className="mt-6">
                        <h2 className="text-xl font-bold mb-4">Debug Info:</h2>
                        <pre className="bg-gray-100 p-4 rounded-lg overflow-auto text-sm">
                            {JSON.stringify(debugInfo, null, 2)}
                        </pre>
                    </div>
                )}

                <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                    <h3 className="font-bold mb-2">Troubleshooting Steps:</h3>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>Check if backend server is running on port 5000</li>
                        <li>Verify Supabase connection in backend .env file</li>
                        <li>Check if user exists in Supabase users table</li>
                        <li>Verify password hash is stored in database</li>
                        <li>Check JWT_SECRET in backend .env file</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default LoginDebug;