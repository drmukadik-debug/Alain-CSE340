
import pool from '../database/pool.js'
import bcrypt from 'bcrypt'

const createUser = async (name, email, passwordHash) => {
  const defaultRole = 'user'
  const nameParts = name.trim().split(' ')
  const firstName = nameParts.shift()
  const lastName = nameParts.join(' ') || firstName

  const sql = `
    INSERT INTO account (first_name, last_name, email, password, role_id)
    VALUES ($1, $2, $3, $4, (SELECT role_id FROM roles WHERE role_name = $5))
    RETURNING account_id
  `

  const queryParams = [
    firstName,
    lastName,
    email,
    passwordHash,
    defaultRole,
  ]

  const result = await pool.query(sql, queryParams)

  if (result.rows.length === 0) {
    throw new Error('Failed to create user')
  }

  return result.rows[0].account_id
}

// Find a user by email
const findUserByEmail = async (email) => {
  const sql = `
    SELECT
      account_id,
      first_name,
      last_name,
      email,
      password AS password_hash,
      role_id
    FROM account
    WHERE email = $1
  `

  const queryParams = [email]
  const result = await pool.query(sql, queryParams)

  if (result.rows.length === 0) {
    return null
  }

  return result.rows[0]
}

// Verify password using bcrypt
const verifyPassword = async (password, passwordHash) => {
  return bcrypt.compare(password, passwordHash)
}

// Authenticate user
const authenticateUser = async (email, password) => {
  const user = await findUserByEmail(email)

  if (!user) {
    return null
  }

  const passwordMatch = await verifyPassword(
    password,
    user.password_hash,
  )

  if (!passwordMatch) {
    return null
  }

  // Remove password hash before returning user
  const { password_hash, ...userWithoutPassword } = user

  return userWithoutPassword
}

export { createUser, authenticateUser }
