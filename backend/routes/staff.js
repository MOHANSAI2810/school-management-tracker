const { authenticate, authorize } = require('../middleware/auth');

module.exports = (supabase) => {
    const router = require('express').Router();

    // Get all staff for the school
    router.get('/', authenticate, authorize(['admin']), async (req, res) => {
        try {
            const { data: staff, error } = await supabase
                .from('staff')
                .select('*')
                .eq('school_id', req.user.schoolId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            res.json(staff);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Get staff by allocated class
    router.get('/class/:classLevel', authenticate, authorize(['admin']), async (req, res) => {
        try {
            const { classLevel } = req.params;
            const { data: staff, error } = await supabase
                .from('staff')
                .select('*')
                .eq('school_id', req.user.schoolId)
                .eq('allocated_class', classLevel);

            if (error) throw error;
            res.json(staff);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Get staff profile (for staff login)
    router.get('/profile', authenticate, authorize(['staff']), async (req, res) => {
        try {
            const { data: staff, error } = await supabase
                .from('staff')
                .select('*, schools(name)')
                .eq('id', req.user.staffId)
                .single();

            if (error) throw error;
            res.json(staff);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    return router;
};