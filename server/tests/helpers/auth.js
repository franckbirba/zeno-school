/**
 * Auth helpers for tests — generates JWT tokens for different roles.
 */
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

const JWT_SECRET = 'test-jwt-secret-for-api-testing';

/**
 * Generate a valid JWT token for testing.
 * @param {object} overrides - Override default token payload fields
 * @returns {string} JWT token
 */
export function generateTestToken(overrides = {}) {
  const payload = {
    id: overrides.id || new mongoose.Types.ObjectId().toString(),
    email: overrides.email || 'admin@epitech.africa',
    role: overrides.role || 'admin',
    type: overrides.type || 'user',
    teams: overrides.teams || [],
    ...overrides,
  };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
}

/** Pre-built tokens for common roles */
export const tokens = {
  admin: () => generateTestToken({ role: 'admin' }),
  director: () => generateTestToken({ role: 'director', email: 'director@epitech.africa' }),
  pedagogy: () => generateTestToken({ role: 'pedagogy', email: 'pedagogy@epitech.africa', teams: ['pedagogy'] }),
  staff: () => generateTestToken({ role: 'staff', email: 'staff@epitech.africa', teams: ['pedagogy'] }),
  admissions: () => generateTestToken({ role: 'admissions', email: 'admissions@epitech.africa', teams: ['admission'] }),
  daf: () => generateTestToken({ role: 'daf', email: 'daf@epitech.africa', teams: ['finance'] }),
  student: (id) => generateTestToken({ id, role: 'student', type: 'student', email: 'student@epitech.africa' }),
  candidate: (id) => generateTestToken({ id, role: 'candidate', type: 'candidate', email: 'candidate@test.com' }),
  parent: (id) => generateTestToken({ id, role: 'parent', type: 'parent', email: 'parent@test.com' }),
  partner: (id) => generateTestToken({ id, role: 'partner', type: 'partner', email: 'partner@company.com' }),
  alumni: (id) => generateTestToken({ id, role: 'alumni', type: 'alumni', email: 'alumni@test.com' }),
};

/**
 * Sets the Authorization header on a supertest request.
 * @param {object} request - supertest request
 * @param {string} token - JWT token
 * @returns {object} request with auth header
 */
export function authHeader(request, token) {
  return request.set('Authorization', `Bearer ${token}`);
}
