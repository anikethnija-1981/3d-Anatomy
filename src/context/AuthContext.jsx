import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const ACCOUNTS_KEY = 'anatomy-pbl-demo-accounts-v1'
const SESSION_KEY = 'anatomy-pbl-demo-session-v1'
const PASSWORD_ITERATIONS = 120000
const ROLES = new Set(['student', 'lecturer'])

function readSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return { user: null, error: '' }
    const user = JSON.parse(raw)
    if (!user || !ROLES.has(user.role) || !user.email || !user.fullName) {
      return { user: null, error: 'The saved demo session is invalid. Please sign in again.' }
    }
    return { user, error: '' }
  } catch {
    return { user: null, error: 'The saved demo session could not be read. Please sign in again.' }
  }
}

function readAccounts() {
  const raw = localStorage.getItem(ACCOUNTS_KEY)
  if (!raw) return []

  let accounts
  try {
    accounts = JSON.parse(raw)
  } catch {
    throw new Error('Saved demo accounts could not be read. Clear this site’s demo account data to continue.')
  }
  if (!Array.isArray(accounts)) {
    throw new Error('Saved demo accounts have an invalid format. Clear this site’s demo account data to continue.')
  }
  return accounts
}

function toHex(bytes) {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function fromHex(value) {
  const bytes = new Uint8Array(value.length / 2)
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16)
  }
  return bytes
}

async function hashPassword(password, salt) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Secure browser cryptography is unavailable. Use localhost or a secure HTTPS connection.')
  }
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: fromHex(salt),
      iterations: PASSWORD_ITERATIONS,
      hash: 'SHA-256',
    },
    key,
    256,
  )
  return toHex(bits)
}

function passwordsMatch(left, right) {
  if (left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }
  return difference === 0
}

function makeSalt() {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('Secure browser randomness is unavailable. Use localhost or a secure HTTPS connection.')
  }
  return toHex(crypto.getRandomValues(new Uint8Array(16)))
}

function normalize(value) {
  return value.trim().toLocaleLowerCase()
}

function requireRole(role) {
  if (!ROLES.has(role)) throw new Error('Choose Student or Lecturer to continue.')
}

function sessionProfile(account) {
  return {
    role: account.role,
    fullName: account.fullName,
    email: account.email,
    identifier: account.identifier,
    department: account.department,
    semester: account.semester || '',
  }
}

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [initialSession] = useState(readSession)
  const [user, setUser] = useState(initialSession.user)
  const [sessionError, setSessionError] = useState(initialSession.error)

  const establishSession = useCallback((account) => {
    const profile = sessionProfile(account)
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(profile))
    setUser(profile)
    setSessionError('')
    return profile
  }, [])

  const register = useCallback(async (details) => {
    const { role, fullName, identifier, email, department, semester, password } = details
    requireRole(role)

    const cleanName = fullName.trim()
    const cleanIdentifier = identifier.trim()
    const cleanEmail = normalize(email)
    const cleanDepartment = department.trim()
    if (!cleanName || !cleanIdentifier || !cleanEmail || !cleanDepartment) {
      throw new Error('Complete all required fields before registering.')
    }
    if (password.length < 8) throw new Error('Use a password with at least 8 characters.')

    const accounts = readAccounts()
    const duplicate = accounts.some((account) => (
      account.role === role
      && (normalize(account.email) === cleanEmail || normalize(account.identifier) === normalize(cleanIdentifier))
    ))
    if (duplicate) {
      throw new Error(`An account with that ${role === 'student' ? 'email or student ID' : 'email or faculty ID'} already exists.`)
    }

    const salt = makeSalt()
    const account = {
      role,
      fullName: cleanName,
      identifier: cleanIdentifier,
      email: cleanEmail,
      department: cleanDepartment,
      semester: role === 'student' ? semester : '',
      salt,
      passwordHash: await hashPassword(password, salt),
    }
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, account]))
    return establishSession(account)
  }, [establishSession])

  const login = useCallback(async ({ role, loginId, password }) => {
    requireRole(role)
    const value = normalize(loginId)
    const accounts = readAccounts()
    const account = accounts.find((item) => (
      item.role === role
      && (normalize(item.email) === value || normalize(item.identifier) === value)
    ))
    if (!account) throw new Error('The sign-in details do not match a registered account for this role.')
    const passwordHash = await hashPassword(password, account.salt)
    if (!passwordsMatch(passwordHash, account.passwordHash)) {
      throw new Error('The sign-in details do not match a registered account for this role.')
    }
    return establishSession(account)
  }, [establishSession])

  const resetPassword = useCallback(async ({ role, email, identifier, password }) => {
    requireRole(role)
    if (password.length < 8) throw new Error('Use a password with at least 8 characters.')
    const cleanEmail = normalize(email)
    const cleanIdentifier = normalize(identifier)
    const accounts = readAccounts()
    const index = accounts.findIndex((account) => (
      account.role === role
      && normalize(account.email) === cleanEmail
      && normalize(account.identifier) === cleanIdentifier
    ))
    if (index < 0) throw new Error('The email and ID do not match a registered account for this role.')

    const salt = makeSalt()
    const updatedAccount = {
      ...accounts[index],
      salt,
      passwordHash: await hashPassword(password, salt),
    }
    const updatedAccounts = [...accounts]
    updatedAccounts[index] = updatedAccount
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updatedAccounts))
    return true
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY)
    setUser(null)
    setSessionError('')
  }, [])

  const value = useMemo(
    () => ({ user, sessionError, register, login, resetPassword, logout }),
    [user, sessionError, register, login, resetPassword, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
