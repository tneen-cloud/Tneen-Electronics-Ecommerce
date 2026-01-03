import { NextApiRequest, NextApiResponse } from 'next';
import { createUser, getUserByEmail, generateToken } from '../../../lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Handle Google OAuth callback
    const { code, email, name } = req.query;

    if (req.method === 'POST') {
      // Handle Google sign-in from client
      const { email: userEmail, name: userName, idToken } = req.body;
      
      if (!userEmail) {
        return res.status(400).json({ error: 'Email is required' });
      }

      // Check if user exists
      let user = await getUserByEmail(userEmail);
      
      if (!user) {
        // Create new user
        try {
          await createUser(userEmail, Math.random().toString(36), userName || 'Google User', 'customer');
          user = await getUserByEmail(userEmail);
        } catch (error: any) {
          if (error.message.includes('already exists')) {
            user = await getUserByEmail(userEmail);
          } else {
            throw error;
          }
        }
      }

      if (!user) {
        return res.status(500).json({ error: 'Failed to create or retrieve user' });
      }

      // Generate token with user data (without password_hash)
      const token = generateToken({
        id: user.id,
        email: user.email,
        name: user.name || '',
        role: user.role,
      });
      
      return res.status(200).json({
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    }

    // GET request - show info message
    return res.status(200).json({ 
      message: 'Google OAuth integration. Use Firebase Auth on client side and call POST /api/auth/google with user data.',
      note: 'For full OAuth, set up Google OAuth credentials in Google Cloud Console'
    });
  } catch (error: any) {
    console.error('Google auth error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

