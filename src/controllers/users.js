
import bcrypt from 'bcrypt'

import {
    createUser,
    authenticateUser,
    getAllUsers,
} from '../models/users.js'

// ==========================================
// 1. REGISTRATION
// ==========================================

// Show registration form
const showUserRegistrationForm = (req, res) => {
    res.render('register', {
        title: 'Register',
    })
}

// Process registration form
const processUserRegistrationForm = async (req, res) => {
    const { name, email, password } = req.body

    try {
        const salt = await bcrypt.genSalt(10)
        const passwordHash = await bcrypt.hash(password, salt)

        await createUser(name, email, passwordHash)

        req.flash(
            'success',
            'Registration successful! Please log in.',
        )

        res.redirect('/')
    } catch (error) {
        console.error('Error registering user:', error)

        req.flash(
            'error',
            'An error occurred during registration. Please try again.',
        )

        res.redirect('/register')
    }
}

// ==========================================
// 2. LOGIN
// ==========================================

// Show login form
const showLoginForm = (req, res) => {
    res.render('login', {
        title: 'Login',
    })
}

// Process login form
const processLoginForm = async (req, res) => {
    const { email, password } = req.body

    try {
        const user = await authenticateUser(email, password)

        if (user) {
            req.session.user = user

            req.flash('success', 'Login successful!')

            if (res.locals.NODE_ENV === 'development') {
                console.log('User logged in:', user)
            }

            return res.redirect('/dashboard')
        }

        req.flash('error', 'Invalid email or password.')
        return res.redirect('/login')
    } catch (error) {
        console.error('Error during login:', error)

        req.flash(
            'error',
            'An error occurred during login. Please try again.',
        )

        return res.redirect('/login')
    }
}

// ==========================================
// 3. LOGOUT
// ==========================================

// Process logout
const processLogout = (req, res) => {
    delete req.session.user

    req.flash('success', 'Logout successful!')

    res.redirect('/login')
}

// ==========================================
// 4. AUTHENTICATION MIDDLEWARE
// ==========================================

// Protect routes - user must be logged in
const requireLogin = (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.flash(
            'error',
            'You must be logged in to access that page.',
        )

        return res.redirect('/login')
    }

    next()
}

// ==========================================
// 5. DASHBOARD
// ==========================================

// Show protected dashboard
const showDashboard = (req, res) => {
    const user = req.session.user

    const name = `${user.first_name} ${user.last_name}`

    res.render('dashboard', {
        title: 'Dashboard',
        name,
        email: user.email,
    })
}

// ==========================================
// 6. ROLE AUTHORIZATION
// ==========================================

// Middleware factory to check user roles
const requireRole = (role) => {
    return (req, res, next) => {
        // Check if user is logged in
        if (!req.session || !req.session.user) {
            req.flash(
                'error',
                'You must be logged in to access this page.',
            )

            return res.redirect('/login')
        }

        // Check user's role
        if (req.session.user.role_name !== role) {
            req.flash(
                'error',
                'You do not have permission to access this page.',
            )

            return res.redirect('/dashboard')
        }

        next()
    }
}

// ==========================================
// 7. ADMIN USER MANAGEMENT
// ==========================================

// Build users management page
const buildUsers = async (req, res) => {
    try {
        const users = await getAllUsers()

        res.render('users', {
            title: 'Manage Users',
            users,
        })
    } catch (error) {
        console.error('Error getting users:', error)

        req.flash(
            'error',
            'Unable to retrieve users.',
        )

        res.redirect('/dashboard')
    }
}

// ==========================================
// 8. EXPORT CONTROLLERS AND MIDDLEWARE
// ==========================================

export {
    showUserRegistrationForm,
    processUserRegistrationForm,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    showDashboard,
    requireRole,
    buildUsers,
}
