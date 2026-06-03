import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const ManageStudents = () => {
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [studentForm, setStudentForm] = useState({
        name: '',
        class: '',
        roll_number: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchClasses();
    }, []);

    useEffect(() => {
        if (selectedClass) {
            fetchStudents();
        }
    }, [selectedClass]);

    const fetchClasses = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/school/classes`);
            setClasses(response.data);
            if (response.data.length > 0) {
                setSelectedClass(response.data[0].class_level);
            }
        } catch (error) {
            toast.error('Failed to fetch classes');
        }
    };

    const fetchStudents = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/students/class/${selectedClass}`);
            setStudents(response.data);
        } catch (error) {
            toast.error('Failed to fetch students');
        }
    };

    const handleStudentChange = (e) => {
        setStudentForm({
            ...studentForm,
            [e.target.name]: e.target.value
        });
    };

    const handleAddStudent = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/api/students`, {
                students: [{
                    ...studentForm,
                    class: parseInt(studentForm.class)
                }]
            });
            toast.success('Student added successfully!');
            setShowAddForm(false);
            setStudentForm({
                name: '',
                class: '',
                roll_number: ''
            });
            fetchStudents();
        } catch (error) {
            toast.error('Failed to add student');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="bg-white shadow-md">
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <button
                        onClick={() => navigate('/admin')}
                        className="text-blue-600 hover:text-blue-800 font-semibold"
                    >
                        ← Back to Dashboard
                    </button>
                    <button
                        onClick={() => setShowAddForm(!showAddForm)}
                        className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition"
                    >
                        + Add New Student
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">Student Management</h1>

                {/* Class Selector */}
                <div className="bg-white rounded-lg shadow p-6 mb-8">
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                        Select Class
                    </label>
                    <select
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {classes.map(cls => (
                            <option key={cls.id} value={cls.class_level}>
                                Class {cls.class_level} ({cls.class_type})
                            </option>
                        ))}
                    </select>
                </div>

                {/* Add Student Form */}
                {showAddForm && (
                    <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                        <h2 className="text-2xl font-bold mb-6">Add New Student</h2>
                        <form onSubmit={handleAddStudent} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                        Student Name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={studentForm.name}
                                        onChange={handleStudentChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                        Class
                                    </label>
                                    <select
                                        name="class"
                                        value={studentForm.class}
                                        onChange={handleStudentChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    >
                                        <option value="">Select Class</option>
                                        {classes.map(cls => (
                                            <option key={cls.id} value={cls.class_level}>
                                                Class {cls.class_level}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                        Roll Number
                                    </label>
                                    <input
                                        type="number"
                                        name="roll_number"
                                        value={studentForm.roll_number}
                                        onChange={handleStudentChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end space-x-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAddForm(false)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {loading ? 'Adding...' : 'Add Student'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Students List */}
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Roll No
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Student Name
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Class
                                    </th>
                                 </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {students.map((student) => (
                                    <tr key={student.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{student.roll_number}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{student.name}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">Class {student.class}</div>
                                        </td>
                                     </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {students.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            No students found for this class. Click "Add New Student" to add students.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManageStudents;