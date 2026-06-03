const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Supabase client
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

// Routes
const authRoutes = require('./routes/auth')(supabase);
const schoolRoutes = require('./routes/school')(supabase);
const classRoutes = require('./routes/classes')(supabase);
const staffRoutes = require('./routes/staff')(supabase);
const studentRoutes = require('./routes/students')(supabase);

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/school', schoolRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/students', studentRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});