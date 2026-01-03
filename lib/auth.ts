import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'customer' | 'admin';
}

/**
 * Hash a password
 */
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

/**
 * Verify a password
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

/**
 * Generate JWT token
 */
export function generateToken(user: User): string {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

/**
 * Verify JWT token
 */
export function verifyToken(token: string): User | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as User;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Get user by email
 */
export async function getUserByEmail(email: string): Promise<(User & { password_hash: string }) | null> {
  const results = await query(
    'SELECT id, email, password_hash, name, role FROM users WHERE email = ?',
    [email]
  );
  
  if (Array.isArray(results) && results.length > 0) {
    const user = results[0] as any;
    if (user && user.password_hash) {
      return {
        id: user.id,
        email: user.email,
        name: user.name || '',
        role: user.role || 'customer',
        password_hash: user.password_hash,
      };
    }
  }
  return null;
}

/**
 * Get user by ID
 */
export async function getUserById(id: number): Promise<User | null> {
  const results = await query(
    'SELECT id, email, name, role FROM users WHERE id = ?',
    [id]
  );
  
  if (Array.isArray(results) && results.length > 0) {
    return results[0] as User;
  }
  return null;
}

/**
 * Create a new user
 */
export async function createUser(
  email: string,
  password: string,
  name: string,
  role: 'customer' | 'admin' = 'customer'
): Promise<User> {
  try {
    const passwordHash = await hashPassword(password);
    
    const result = await query(
      'INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
      [email, passwordHash, name, role]
    ) as any;
    
    if (!result || !result.insertId) {
      throw new Error('Failed to create user - no insert ID returned');
    }
    
    return {
      id: result.insertId,
      email,
      name,
      role,
    };
  } catch (error: any) {
    console.error('createUser error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      throw new Error('User with this email already exists');
    }
    throw error;
  }
}

/**
 * Authenticate user
 */
export async function authenticateUser(email: string, password: string): Promise<User | null> {
  try {
    const user = await getUserByEmail(email);
    
    if (!user || !('password_hash' in user)) {
      console.log('User not found or no password hash for:', email);
      return null;
    }
    
    const isValid = await verifyPassword(password, user.password_hash);
    
    if (!isValid) {
      console.log('Invalid password for:', email);
      return null;
    }
    
    return {
      id: user.id,
      email: user.email,
      name: user.name || '',
      role: user.role,
    };
  } catch (error: any) {
    console.error('authenticateUser error:', error);
    return null;
  }
}

