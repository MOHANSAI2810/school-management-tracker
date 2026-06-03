const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

module.exports = (supabase) => {
    const router = require('express').Router();

    // Admin Registration
    router.post('/register-admin', async (req, res) => {
        try {
            const { email, password, schoolName, numClasses } = req.body;

            console.log('Registration attempt for:', email);

            // Check if admin already exists
            const { data: existingUser } = await supabase
                .from('users')
                .select('email')
                .eq('email', email)
                .single();

            if (existingUser) {
                return res.status(400).json({ error: 'Admin already exists with this email' });
            }

            // Hash password with salt rounds
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            
            console.log('Password hashed for registration');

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

            if (schoolError) {
                console.error('School creation error:', schoolError);
                throw schoolError;
            }

            console.log('School created:', school.id);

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
                console.error('User creation error:', userError);
                // Rollback school creation
                await supabase.from('schools').delete().eq('id', school.id);
                throw userError;
            }

            console.log('User created:', user.id);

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

            if (classError) {
                console.error('Class creation error:', classError);
                throw classError;
            }

            // Generate token
            const token = jwt.sign(
                { 
                    id: user.id, 
                    email: user.email, 
                    role: user.role, 
                    schoolId: school.id 
                },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            res.status(201).json({
                success: true,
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
            console.error('Registration error:', error);
            res.status(500).json({ error: error.message });
        }
    });

    // Staff Registration (by Admin)
    router.post('/register-staff', async (req, res) => {
        try {
            const { email, password, name, subject, allocatedClass, schoolId } = req.body;

            console.log('Staff registration for:', email);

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
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            // Create staff record
            const { data: staff, error: staffError } = await supabase
                .from('staff')
                .insert([{
                    school_id: schoolId,
                    name,
                    email,
                    subject,
                    allocated_class: parseInt(allocatedClass)
                }])
                .select()
                .single();

            if (staffError) {
                console.error('Staff creation error:', staffError);
                throw staffError;
            }

            console.log('Staff created:', staff.id);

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
                console.error('User creation error:', userError);
                // Rollback staff creation
                await supabase.from('staff').delete().eq('id', staff.id);
                throw userError;
            }

            console.log('Staff user created:', user.id);

            res.status(201).json({
                success: true,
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
            console.error('Staff registration error:', error);
            res.status(500).json({ error: error.message });
        }
    });

    // Login
    router.post('/login', async (req, res) => {
        try {
            const { email, password } = req.body;

            console.log('Login attempt for:', email);

            // First, get the user
            const { data: user, error } = await supabase
                .from('users')
                .select('*')
                .eq('email', email)
                .single();

            if (error || !user) {
                console.log('User not found:', email);
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            console.log('User found, verifying password...');
            console.log('Stored hash length:', user.password_hash?.length);

            // Compare password
            const validPassword = await bcrypt.compare(password, user.password_hash);
            
            console.log('Password valid:', validPassword);

            if (!validPassword) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            // Get school details
            const { data: school } = await supabase
                .from('schools')
                .select('*')
                .eq('id', user.school_id)
                .single();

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

            console.log('Login successful for:', email);

            res.json({
                success: true,
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    schoolId: user.school_id,
                    schoolName: school?.name,
                    staff: staffData
                }
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ error: error.message });
        }
    });

    // Test endpoint to check password (for debugging only - remove in production)
    router.post('/test-password', async (req, res) => {
        try {
            const { email, password } = req.body;
            
            const { data: user } = await supabase
                .from('users')
                .select('*')
                .eq('email', email)
                .single();

            if (!user) {
                return res.json({ error: 'User not found' });
            }

            const valid = await bcrypt.compare(password, user.password_hash);
            
            res.json({
                email: user.email,
                password_valid: valid,
                hash_length: user.password_hash?.length,
                role: user.role
            });
        } catch (error) {
            res.json({ error: error.message });
        }
    });

    return router;
};