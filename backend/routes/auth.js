const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

module.exports = (supabase) => {
    const router = require('express').Router();

    // Admin Registration
    router.post('/register-admin', async (req, res) => {
        try {
            const { email, password, schoolName, numClasses } = req.body;

            // Check if admin already exists
            const { data: existingUser } = await supabase
                .from('users')
                .select('email')
                .eq('email', email)
                .single();

            if (existingUser) {
                return res.status(400).json({ error: 'Admin already exists with this email' });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Create school first
            const { data: school, error: schoolError } = await supabase
                .from('schools')
                .insert([{
                    name: schoolName,
                    num_classes: numClasses,
                    admin_email: email
                }])
                .select()
                .single();

            if (schoolError) throw schoolError;

            // Create user
            const { data: user, error: userError } = await supabase
                .from('users')
                .insert([{
                    email,
                    password_hash: hashedPassword,
                    role: 'admin',
                    school_id: school.id
                }])
                .select()
                .single();

            if (userError) {
                // Rollback school creation
                await supabase.from('schools').delete().eq('id', school.id);
                throw userError;
            }

            // Create classes based on numClasses
            const classes = [];
            for (let i = 1; i <= numClasses; i++) {
                const classType = i <= 5 ? 'lower' : 'upper';
                classes.push({
                    school_id: school.id,
                    class_level: i,
                    class_type: classType
                });
            }

            const { error: classError } = await supabase
                .from('classes')
                .insert(classes);

            if (classError) throw classError;

            // Generate token
            const token = jwt.sign(
                { id: user.id, email: user.email, role: user.role, schoolId: school.id },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            res.status(201).json({
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    schoolId: school.id
                },
                school: {
                    id: school.id,
                    name: school.name,
                    numClasses: school.num_classes
                }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: error.message });
        }
    });

    // Staff Registration (by Admin)
    router.post('/register-staff', async (req, res) => {
        try {
            const { email, password, name, subject, allocatedClass, schoolId } = req.body;

            // Check if staff already exists
            const { data: existingStaff } = await supabase
                .from('staff')
                .select('email')
                .eq('email', email)
                .single();

            if (existingStaff) {
                return res.status(400).json({ error: 'Staff already exists with this email' });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Create staff record
            const { data: staff, error: staffError } = await supabase
                .from('staff')
                .insert([{
                    school_id: schoolId,
                    name,
                    email,
                    subject,
                    allocated_class: allocatedClass
                }])
                .select()
                .single();

            if (staffError) throw staffError;

            // Create user account
            const { data: user, error: userError } = await supabase
                .from('users')
                .insert([{
                    email,
                    password_hash: hashedPassword,
                    role: 'staff',
                    school_id: schoolId,
                    staff_id: staff.id
                }])
                .select()
                .single();

            if (userError) {
                // Rollback staff creation
                await supabase.from('staff').delete().eq('id', staff.id);
                throw userError;
            }

            res.status(201).json({
                message: 'Staff registered successfully',
                staff: {
                    id: staff.id,
                    name: staff.name,
                    email: staff.email,
                    subject: staff.subject,
                    allocatedClass: staff.allocated_class
                }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: error.message });
        }
    });

    // Login
    router.post('/login', async (req, res) => {
        try {
            const { email, password } = req.body;

            const { data: user, error } = await supabase
                .from('users')
                .select('*, schools!inner(*)')
                .eq('email', email)
                .single();

            if (error || !user) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const validPassword = await bcrypt.compare(password, user.password_hash);
            if (!validPassword) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            // Get staff details if role is staff
            let staffData = null;
            if (user.role === 'staff' && user.staff_id) {
                const { data: staff } = await supabase
                    .from('staff')
                    .select('*')
                    .eq('id', user.staff_id)
                    .single();
                staffData = staff;
            }

            const token = jwt.sign(
                { 
                    id: user.id, 
                    email: user.email, 
                    role: user.role, 
                    schoolId: user.school_id,
                    staffId: user.staff_id 
                },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            res.json({
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    schoolId: user.school_id,
                    schoolName: user.schools?.name,
                    staff: staffData
                }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: error.message });
        }
    });

    return router;
};