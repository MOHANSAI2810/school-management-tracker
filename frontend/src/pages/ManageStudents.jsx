import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';

const ManageStudents = () => {
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [showExcelUpload, setShowExcelUpload] = useState(false);
    const [excelData, setExcelData] = useState([]);
    const [studentForm, setStudentForm] = useState({
        name: '',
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
                    name: studentForm.name,
                    class: parseInt(selectedClass),
                    roll_number: parseInt(studentForm.roll_number)
                }]
            });
            toast.success('Student added successfully!');
            setShowAddForm(false);
            setStudentForm({
                name: '',
                roll_number: ''
            });
            fetchStudents();
        } catch (error) {
            toast.error('Failed to add student');
        } finally {
            setLoading(false);
        }
    };

    const handleExcelUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const bstr = evt.target.result;
            const wb = XLSX.read(bstr, { type: 'binary' });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const data = XLSX.utils.sheet_to_json(ws);
            
            // Transform Excel data to student format
            const studentsData = data.map((row, index) => ({
                name: row.Name || row.name || row.STUDENT_NAME || '',
                roll_number: parseInt(row.RollNo || row.roll_no || row.ROLL_NO || index + 1),
                class: parseInt(selectedClass)
            })).filter(student => student.name); // Only keep entries with names
            
            setExcelData(studentsData);
            setShowExcelUpload(false);
            toast.success(`Successfully loaded ${studentsData.length} students from Excel`);
        };
        reader.readAsBinaryString(file);
    };

    const confirmExcelUpload = async () => {
        if (excelData.length === 0) {
            toast.error('No data to upload');
            return;
        }

        setLoading(true);
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/api/students`, {
                students: excelData
            });
            toast.success(`Successfully added ${excelData.length} students!`);
            setExcelData([]);
            fetchStudents();
        } catch (error) {
            toast.error('Failed to add students from Excel');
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
                    <div className="space-x-2">
                        <button
                            onClick={() => {
                                setShowAddForm(!showAddForm);
                                setShowExcelUpload(false);
                                setExcelData([]);
                            }}
                            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition"
                        >
                            + Add Manually
                        </button>
                        <button
                            onClick={() => {
                                setShowExcelUpload(!showExcelUpload);
                                setShowAddForm(false);
                                setExcelData([]);
                            }}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
                        >
                            📊 Upload Excel
                        </button>
                    </div>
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

                {/* Excel Upload Preview */}
                {excelData.length > 0 && (
                    <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                        <h2 className="text-2xl font-bold mb-4">Preview Excel Data</h2>
                        <div className="overflow-x-auto mb-4">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Roll No</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {excelData.map((student, idx) => (
                                        <tr key={idx}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{student.roll_number}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{student.name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Class {student.class}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex justify-end space-x-4">
                            <button
                                onClick={() => setExcelData([])}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmExcelUpload}
                                disabled={loading}
                                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                            >
                                {loading ? 'Adding...' : `Confirm Add ${excelData.length} Students`}
                            </button>
                        </div>
                    </div>
                )}

                {/* Excel Upload Form */}
                {showExcelUpload && excelData.length === 0 && (
                    <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                        <h2 className="text-2xl font-bold mb-4">Upload Excel File</h2>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                            <input
                                type="file"
                                accept=".xlsx, .xls, .csv"
                                onChange={handleExcelUpload}
                                className="hidden"
                                id="excelUpload"
                            />
                            <label
                                htmlFor="excelUpload"
                                className="cursor-pointer inline-block"
                            >
                                <div className="text-blue-600 hover:text-blue-800">
                                    <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                    </svg>
                                    <p className="mt-2">Click to upload Excel file</p>
                                </div>
                            </label>
                            <p className="text-sm text-gray-500 mt-4">
                                Excel should have columns: Name, RollNo (optional)
                            </p>
                        </div>
                        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                            <h3 className="font-semibold text-blue-900 mb-2">Sample Excel Format:</h3>
                            <table className="min-w-full text-sm">
                                <thead>
                                    <tr>
                                        <th className="text-left p-2 bg-blue-100">Name</th>
                                        <th className="text-left p-2 bg-blue-100">RollNo</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr><td className="p-2">John Doe</td><td className="p-2">1</td></tr>
                                    <tr><td className="p-2">Jane Smith</td><td className="p-2">2</td></tr>
                                    <tr><td className="p-2">Mike Johnson</td><td className="p-2">3</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Manual Add Form */}
                {showAddForm && (
                    <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                        <h2 className="text-2xl font-bold mb-6">Add New Student</h2>
                        <form onSubmit={handleAddStudent} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                                {students.length > 0 ? (
                                    students.map((student) => (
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
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="px-6 py-8 text-center text-gray-500">
                                            No students found for this class. Add students using manual entry or Excel upload.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageStudents;