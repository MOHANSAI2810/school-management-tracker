const { authenticate, authorize } = require('../middleware/auth');

module.exports = (supabase) => {
    const router = require('express').Router();

    // Add students
    router.post('/', authenticate, authorize(['admin']), async (req, res) => {
        try {
            const { students } = req.body;
            const studentsWithSchool = students.map(student => ({
                ...student,
                school_id: req.user.schoolId
            }));

            const { data, error } = await supabase
                .from('students')
                .insert(studentsWithSchool)
                .select();

            if (error) throw error;
            res.status(201).json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Get students by class
    router.get('/class/:classLevel', authenticate, async (req, res) => {
        try {
            const { classLevel } = req.params;
            const { data: students, error } = await supabase
                .from('students')
                .select('*')
                .eq('school_id', req.user.schoolId)
                .eq('class', classLevel)
                .order('roll_number', { ascending: true });

            if (error) throw error;
            res.json(students);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Get all students
    router.get('/', authenticate, authorize(['admin']), async (req, res) => {
        try {
            const { data: students, error } = await supabase
                .from('students')
                .select('*')
                .eq('school_id', req.user.schoolId)
                .order('class', { ascending: true })
                .order('roll_number', { ascending: true });

            if (error) throw error;
            res.json(students);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    return router;
};