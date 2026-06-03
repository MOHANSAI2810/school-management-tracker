const { authenticate, authorize } = require('../middleware/auth');

module.exports = (supabase) => {
    const router = require('express').Router();

    // Get school details
    router.get('/', authenticate, async (req, res) => {
        try {
            const { data: school, error } = await supabase
                .from('schools')
                .select('*')
                .eq('id', req.user.schoolId)
                .single();

            if (error) throw error;
            res.json(school);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Get all classes for the school
    router.get('/classes', authenticate, async (req, res) => {
        try {
            const { data: classes, error } = await supabase
                .from('classes')
                .select('*')
                .eq('school_id', req.user.schoolId)
                .order('class_level', { ascending: true });

            if (error) throw error;
            res.json(classes);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    return router;
};