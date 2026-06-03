import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const ManageClasses = () => {
    const navigate = useNavigate();
    const [lowerClasses, setLowerClasses] = useState([]);
    const [upperClasses, setUpperClasses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const [lowerRes, upperRes] = await Promise.all([
                axios.get(`${import.meta.env.VITE_API_URL}/api/classes/type/lower`),
                axios.get(`${import.meta.env.VITE_API_URL}/api/classes/type/upper`)
            ]);
            setLowerClasses(lowerRes.data);
            setUpperClasses(upperRes.data);
        } catch (error) {
            toast.error('Failed to fetch classes');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-screen">Loading...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="bg-white shadow-md">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <button
                        onClick={() => navigate('/admin')}
                        className="text-blue-600 hover:text-blue-800 font-semibold"
                    >
                        ← Back to Dashboard
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">Class Management</h1>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Lower Classes (1-5) */}
                    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                        <div className="bg-blue-500 text-white px-6 py-4">
                            <h2 className="text-2xl font-bold">Lower Classes</h2>
                            <p className="text-blue-100">Classes 1 - 5</p>
                        </div>
                        <div className="p-6">
                            {lowerClasses.length > 0 ? (
                                <div className="space-y-3">
                                    {lowerClasses.map((cls) => (
                                        <div key={cls.id} className="bg-gray-50 rounded-lg p-4">
                                            <h3 className="text-lg font-semibold text-gray-800">
                                                Class {cls.class_level}
                                            </h3>
                                            <p className="text-gray-600">Type: {cls.class_type}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500">No lower classes configured</p>
                            )}
                        </div>
                    </div>

                    {/* Upper Classes (6+) */}
                    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                        <div className="bg-purple-500 text-white px-6 py-4">
                            <h2 className="text-2xl font-bold">Upper Classes</h2>
                            <p className="text-purple-100">Classes 6 and above</p>
                        </div>
                        <div className="p-6">
                            {upperClasses.length > 0 ? (
                                <div className="space-y-3">
                                    {upperClasses.map((cls) => (
                                        <div key={cls.id} className="bg-gray-50 rounded-lg p-4">
                                            <h3 className="text-lg font-semibold text-gray-800">
                                                Class {cls.class_level}
                                            </h3>
                                            <p className="text-gray-600">Type: {cls.class_type}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500">No upper classes configured</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageClasses;