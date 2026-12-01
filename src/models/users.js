
import pool from '../database/pool.js'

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

export { createUser }
