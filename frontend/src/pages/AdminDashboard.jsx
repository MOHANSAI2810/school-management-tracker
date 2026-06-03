import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [schoolData, setSchoolData] = useState(null);
    const [stats, setStats] = useState({
        totalStaff: 0,
        totalStudents: 0,
        totalClasses: 0
    });

    useEffect(() => {
        fetchSchoolData();
        fetchStats();
    }, []);

    const fetchSchoolData = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/school`);
            setSchoolData(response.data);
        } catch (error) {
            toast.error('Failed to fetch school data');
        }
    };

    const fetchStats = async () => {
        try {
            const [staffRes, studentsRes, classesRes] = await Promise.all([
                axios.get(`${import.meta.env.VITE_API_URL}/api/staff`),
                axios.get(`${import.meta.env.VITE_API_URL}/api/students`),
                axios.get(`${import.meta.env.VITE_API_URL}/api/school/classes`)
            ]);
            setStats({
                totalStaff: staffRes.data.length || 0,
                totalStudents: studentsRes.data.length || 0,
                totalClasses: classesRes.data.length || 0
            });
        } catch (error) {
            console.error('Failed to fetch stats', error);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <nav className="bg-white shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <h1 className="text-xl font-bold text-gray-800">
                                {schoolData?.name || 'School Management'}
                            </h1>
                            <span className="ml-4 text-sm text-gray-500">
                                Admin Dashboard
                            </span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="text-gray-600">{user?.email}</span>
                            <button
                                onClick={handleLogout}
                                className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-gray-500 text-sm font-medium">Total Classes</h3>
                        <p className="text-3xl font-bold text-blue-600 mt-2">{stats.totalClasses}</p>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-gray-500 text-sm font-medium">Total Staff</h3>
                        <p className="text-3xl font-bold text-green-600 mt-2">{stats.totalStaff}</p>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-gray-500 text-sm font-medium">Total Students</h3>
                        <p className="text-3xl font-bold text-purple-600 mt-2">{stats.totalStudents}</p>
                    </div>
                </div>

                {/* Navigation Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Link to="/admin/classes" className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 hover:shadow-xl transition transform hover:scale-105">
                        <div className="text-white">
                            <h3 className="text-xl font-bold mb-2">Manage Classes</h3>
                            <p className="text-blue-100">View lower and upper classes</p>
                        </div>
                    </Link>
                    
                    <Link to="/admin/staff" className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg shadow-lg p-6 hover:shadow-xl transition transform hover:scale-105">
                        <div className="text-white">
                            <h3 className="text-xl font-bold mb-2">Manage Staff</h3>
                            <p className="text-green-100">Add staff, assign subjects and classes</p>
                        </div>
                    </Link>
                    
                    <Link to="/admin/students" className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 hover:shadow-xl transition transform hover:scale-105">
                        <div className="text-white">
                            <h3 className="text-xl font-bold mb-2">Manage Students</h3>
                            <p className="text-purple-100">Add students via Excel or manually</p>
                        </div>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;