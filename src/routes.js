
import express from 'express';

import { showHomePage } from './controllers/index.js';

import {
    showOrganizationsPage,
    showOrganizationDetailsPage,
    showNewOrganizationForm,
    processNewOrganizationForm,
    showEditOrganizationForm,
    processEditOrganizationForm
} from './controllers/organizations.js';

import {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    showEditProjectForm,
    processEditProjectForm,
    projectValidation
} from './controllers/projects.js';

import {
    showCategoriesPage,
    showCategoryDetailsPage,
    showNewCategoryForm,
    processNewCategoryForm,
    showEditCategoryForm,
    processEditCategoryForm,
    showAssignCategoriesForm,
    processAssignCategoriesForm,
    categoryValidation
} from './controllers/categories.js';

import {
    showUserRegistrationForm,
    processUserRegistrationForm,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    requireRole,
    showDashboard,
    buildUsers
} from './controllers/users.js';

import { testErrorPage } from './controllers/errors.js';

import { organizationValidation } from './validators/organization-validation.js';

const router = express.Router();

// ==========================================
// 1. MAIN ROUTES
// ==========================================

router.get('/', showHomePage);

// ==========================================
// 2. ORGANIZATIONS
// ==========================================

// Public viewing
router.get('/organizations', showOrganizationsPage);
router.get('/organization/:id', showOrganizationDetailsPage);

// Admin only
router.get(
    '/new-organization',
    requireRole('admin'),
    showNewOrganizationForm
);

router.post(
    '/new-organization',
    requireRole('admin'),
    organizationValidation,
    processNewOrganizationForm
);

router.get(
    '/edit-organization/:id',
    requireRole('admin'),
    showEditOrganizationForm
);

router.post(
    '/edit-organization/:id',
    requireRole('admin'),
    organizationValidation,
    processEditOrganizationForm
);

// ==========================================
// 3. CATEGORIES
// ==========================================

// Public viewing
router.get('/categories', showCategoriesPage);
router.get('/category/:id', showCategoryDetailsPage);

// Admin only
router.get(
    '/new-category',
    requireRole('admin'),
    showNewCategoryForm
);

router.post(
    '/new-category',
    requireRole('admin'),
    categoryValidation,
    processNewCategoryForm
);

router.get(
    '/edit-category/:id',
    requireRole('admin'),
    showEditCategoryForm
);

router.post(
    '/edit-category/:id',
    requireRole('admin'),
    categoryValidation,
    processEditCategoryForm
);

// ==========================================
// 4. ASSIGN CATEGORIES TO PROJECTS
// ==========================================

// Admin only
router.get(
    '/assign-categories/:projectId',
    requireRole('admin'),
    showAssignCategoriesForm
);

router.post(
    '/assign-categories/:projectId',
    requireRole('admin'),
    processAssignCategoriesForm
);

// ==========================================
// 5. PROJECTS
// ==========================================

// Public viewing
router.get('/projects', showProjectsPage);
router.get('/project/:id', showProjectDetailsPage);

// Admin only
router.get(
    '/new-project',
    requireRole('admin'),
    showNewProjectForm
);

router.post(
    '/new-project',
    requireRole('admin'),
    projectValidation,
    processNewProjectForm
);

router.get(
    '/edit-project/:id',
    requireRole('admin'),
    showEditProjectForm
);

router.post(
    '/edit-project/:id',
    requireRole('admin'),
    projectValidation,
    processEditProjectForm
);

// ==========================================
// 6. USER REGISTRATION
// ==========================================

router.get('/register', showUserRegistrationForm);
router.post('/register', processUserRegistrationForm);

// ==========================================
// 7. USER LOGIN AND LOGOUT
// ==========================================

router.get('/login', showLoginForm);
router.post('/login', processLoginForm);
router.get('/logout', processLogout);

// ==========================================
// 8. PROTECTED DASHBOARD
// ==========================================

router.get(
    '/dashboard',
    requireLogin,
    showDashboard
);

// ==========================================
// 9. USER MANAGEMENT - ADMIN ONLY
// ==========================================

router.get(
    '/users',
    requireRole('admin'),
    buildUsers
);

// ==========================================
// 10. ERROR HANDLING
// ==========================================

router.get('/test-error', testErrorPage);

// ==========================================
// EXPORT ROUTER
// ==========================================

export default router;
