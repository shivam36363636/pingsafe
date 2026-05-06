import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import supabase from '../config/supabase';
import config from '../config';
import { validate } from '../middleware/validate';
import { googleLoginSchema } from '../schemas';

const router = Router();
const googleClient = new OAuth2Client(config.googleClientId);

/**
 * POST /api/auth/dev-login
 * Bypass login for development
 */
router.post('/dev-login', async (req: Request, res: Response) => {
  try {
    const email = 'dev-user@pingsafe.app';
    const name = 'Dev User';
    
    // Attempt to get or create user in Supabase
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    let finalUser = user;

    if (!user && !error) {
      const { data: newUser } = await supabase
        .from('users')
        .insert({ email, name })
        .select()
        .maybeSingle();
      finalUser = newUser;
    }

    // If Supabase fails or table doesn't exist, use a hardcoded dummy ID
    const userToLogin = finalUser || {
      id: '00000000-0000-0000-0000-000000000000',
      email: email,
      name: name
    };

    const token = jwt.sign(
      { userId: userToLogin.id, email: userToLogin.email },
      config.jwt.secret,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: userToLogin.id,
        name: userToLogin.name,
        email: userToLogin.email,
      },
    });
  } catch (error) {
    console.error('Dev login error:', error);
    const token = jwt.sign(
      { userId: '00000000-0000-0000-0000-000000000000', email: 'dev@pingsafe.app' },
      config.jwt.secret,
      { expiresIn: '7d' }
    );
    res.json({
      token,
      user: { id: '00000000-0000-0000-0000-000000000000', name: 'Dev Guest', email: 'dev@pingsafe.app' }
    });
  }
});

/**
 * POST /api/auth/google
 * Authenticate with Google ID Token
 */
router.post('/google', validate(googleLoginSchema), async (req: Request, res: Response) => {
  try {
    const { idToken } = req.body;

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: config.googleClientId || undefined,
    });
    
    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return res.status(400).json({ error: 'Invalid Google Token' });
    }

    const { email, name, picture } = payload;

    // Check if user exists
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    let finalUser = user;

    if (!user) {
      // Create new user
      const { data: newUser, error } = await supabase
        .from('users')
        .insert({ email, name, picture })
        .select()
        .maybeSingle();

      if (error || !newUser) {
        console.error('Supabase User Creation Error:', JSON.stringify(error, null, 2));
        return res.status(500).json({ error: 'Failed to create account in database' });
      }
      finalUser = newUser;
    }

    if (!finalUser) {
        throw new Error('User not found after creation');
    }

    // Issue JWT
    const token = jwt.sign(
      { userId: finalUser.id, email: finalUser.email },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn as any }
    );

    res.status(200).json({
      token,
      user: {
        id: finalUser.id,
        name: finalUser.name,
        email: finalUser.email,
        picture: finalUser.picture,
      },
    });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(500).json({ error: 'Authentication failed. Please try again.' });
  }
});

/**
 * GET /api/auth/me
 * Get current user info
 */
router.get('/me', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.secret) as { userId: string };
    
    const { data: user } = await supabase
      .from('users')
      .select('id, name, email, phone, picture, created_at')
      .eq('id', decoded.userId)
      .single();

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;
