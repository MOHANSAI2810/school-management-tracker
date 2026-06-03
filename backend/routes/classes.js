const { authenticate, authorize } = require('../middleware/auth');

module.exports = (supabase) => {
    const router = require('express').Router();

    // Get classes by type (lower/upper)
    router.get('/type/:type', authenticate, authorize(['admin']), async (req, res) => {
        try {
            const { type } = req.params;
            const { data: classes, error } = await supabase
                .from('classes')
                .select('*')
                .eq('school_id', req.user.schoolId)
                .eq('class_type', type)
                .order('class_level', { ascending: true });

            if (error) throw error;
            res.json(classes);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    return router;
};