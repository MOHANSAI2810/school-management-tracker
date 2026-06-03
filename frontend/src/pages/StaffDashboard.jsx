import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const StaffDashboard = () => {
    const { user, logout } = useAuth();
    const [staffProfile, setStaffProfile] = useState(null);
    const [students, setStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [feedback, setFeedback] = useState({
        subject: '',
        feedback: '',
        marksObtained: '',
        totalMarks: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchStaffProfile();
        if (user.staff?.allocated_class) {
            fetchStudents();
        }
    }, []);

    const fetchStaffProfile = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/staff/profile`);
            setStaffProfile(response.data);
            setFeedback({
                ...feedback,
                subject: response.data.subject
            });
        } catch (error) {
            toast.error('Failed to fetch profile');
        }
    };

    const fetchStudents = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/students/class/${user.staff.allocated_class}`);
            setStudents(response.data);
        } catch (error) {
            toast.error('Failed to fetch students');
        }
    };

    const handleFeedbackChange = (e) => {
        setFeedback({
            ...feedback,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmitFeedback = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Here you would call the feedback API endpoint
            toast.success('Feedback submitted successfully!');
            setSelectedStudent(null);
            setFeedback({
                ...feedback,
                feedback: '',
                marksObtained: '',
                totalMarks: ''
            });
        } catch (error) {
            toast.error('Failed to submit feedback');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        window.location.href = '/login';
    };

    if (!staffProfile) {
        return <div className="flex justify-center items-center h-screen">Loading...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <nav className="bg-white shadow-md">
                <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Staff Dashboard</h1>
                        <p className="text-sm text-gray-600">
                            Welcome, {staffProfile.name} - {staffProfile.subject} Teacher
                        </p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition"
                    >
                        Logout
                    </button>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Students List */}
                    <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-6">
                        <h2 className="text-xl font-bold mb-4">
                            Class {staffProfile.allocated_class} Students
                        </h2>
                        <div className="space-y-3">
                            {students.map((student) => (
                                <div
                                    key={student.id}
                                    onClick={() => setSelectedStudent(student)}
                                    className={`p-4 rounded-lg cursor-pointer transition ${
                                        selectedStudent?.id === student.id
                                            ? 'bg-blue-100 border-2 border-blue-500'
                                            : 'bg-gray-50 hover:bg-gray-100'
                                    }`}
                                >
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <p className="font-semibold text-gray-800">{student.name}</p>
                                            <p className="text-sm text-gray-600">Roll No: {student.roll_number}</p>
                                        </div>
                                        <button className="text-blue-600 text-sm">Give Feedback →</button>
                                    </div>
                                </div>
                            ))}
                            {students.length === 0 && (
                                <p className="text-gray-500 text-center py-4">
                                    No students found for your class
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Feedback Form */}
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h2 className="text-xl font-bold mb-4">
                            {selectedStudent ? `Feedback for ${selectedStudent.name}` : 'Select a Student'}
                        </h2>
                        {selectedStudent ? (
                            <form onSubmit={handleSubmitFeedback} className="space-y-4">
                                <div>
                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                        Subject
                                    </label>
                                    <input
                                        type="text"
                                        value={feedback.subject}
                                        disabled
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                        Feedback / Remarks
                                    </label>
                                    <textarea
                                        name="feedback"
                                        value={feedback.feedback}
                                        onChange={handleFeedbackChange}
                                        rows="4"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    ></textarea>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-gray-700 text-sm font-bold mb-2">
                                            Marks Obtained
                                        </label>
                                        <input
                                            type="number"
                                            name="marksObtained"
                                            value={feedback.marksObtained}
                                            onChange={handleFeedbackChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-gray-700 text-sm font-bold mb-2">
                                            Total Marks
                                        </label>
                                        <input
                                            type="number"
                                            name="totalMarks"
                                            value={feedback.totalMarks}
                                            onChange={handleFeedbackChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {loading ? 'Submitting...' : 'Submit Feedback'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedStudent(null)}
                                    className="w-full border border-gray-300 text-gray-700 font-bold py-2 px-4 rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                            </form>
                        ) : (
                            <div className="text-center text-gray-500 py-8">
                                <p>Select a student from the list to give feedback</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StaffDashboard;