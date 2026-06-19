import { Request, Response } from 'express';
import crypto from 'crypto';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import User from '../models/User';
import Organization from '../models/Organization';
import { AuthRequest } from '../middleware/auth';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, generateRandomToken } from '../services/tokenService';
import { sendEmail, emailTemplates } from '../services/emailService';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, organizationName } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ success: false, message: 'Email already registered' });
      return;
    }

    const slug = organizationName.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now();
    const org = await Organization.create({ name: organizationName, slug, createdBy: new (require('mongoose').Types.ObjectId)() });

    const verificationToken = generateRandomToken();
    const user = await User.create({
      name, email, password,
      organization: org._id,
      role: 'org_admin',
      emailVerificationToken: verificationToken,
    });

    org.createdBy = user._id;
    await org.save();

    const template = emailTemplates.verification(name, verificationToken);
    await sendEmail(email, template.subject, template.html).catch(() => {});

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());
    await User.findByIdAndUpdate(user._id, { $push: { refreshTokens: refreshToken } });

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: { accessToken, refreshToken, user: { id: user._id, name, email, role: user.role } },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Registration failed', error: (err as Error).message });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, twoFactorCode } = req.body;

    const user = await User.findOne({ email }).select('+password +twoFactorSecret +refreshTokens').populate('organization');
    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ success: false, message: 'Account is deactivated' });
      return;
    }

    if (user.twoFactorEnabled) {
      if (!twoFactorCode) {
        res.status(200).json({ success: true, requiresTwoFactor: true });
        return;
      }
      const verified = speakeasy.totp.verify({
        secret: user.twoFactorSecret as string,
        encoding: 'base32',
        token: twoFactorCode,
      });
      if (!verified) {
        res.status(401).json({ success: false, message: 'Invalid 2FA code' });
        return;
      }
    }

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    // Single atomic update — avoids double save() which re-triggers bcrypt pre-save hook
    await User.findByIdAndUpdate(user._id, {
      lastLogin: new Date(),
      $push: { refreshTokens: refreshToken },
    });

    res.json({
      success: true,
      data: {
        accessToken, refreshToken,
        user: {
          id: user._id, name: user.name, email: user.email,
          role: user.role, avatar: user.avatar,
          organization: user.organization, twoFactorEnabled: user.twoFactorEnabled,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Login failed', error: (err as Error).message });
  }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) { res.status(401).json({ success: false, message: 'Refresh token required' }); return; }

    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.userId).select('+refreshTokens');
    if (!user || !user.refreshTokens.includes(refreshToken)) {
      res.status(401).json({ success: false, message: 'Invalid refresh token' });
      return;
    }

    const newAccessToken = generateAccessToken(user._id.toString());
    const newRefreshToken = generateRefreshToken(user._id.toString());

    await User.findByIdAndUpdate(user._id, {
      $pull: { refreshTokens: refreshToken },
    });
    await User.findByIdAndUpdate(user._id, {
      $push: { refreshTokens: newRefreshToken },
    });

    res.json({ success: true, data: { accessToken: newAccessToken, refreshToken: newRefreshToken } });
  } catch {
    res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
};

export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;
    if (req.user && refreshToken) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { refreshTokens: refreshToken } });
    }
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Logout failed' });
  }
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) { res.json({ success: true, message: 'If email exists, reset link sent' }); return; }

    const token = generateRandomToken();
    user.passwordResetToken = crypto.createHash('sha256').update(token).digest('hex');
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const template = emailTemplates.passwordReset(user.name, token);
    await sendEmail(email, template.subject, template.html);
    res.json({ success: true, message: 'Password reset email sent' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to send reset email' });
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token, password } = req.body;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({ passwordResetToken: hashedToken, passwordResetExpires: { $gt: Date.now() } });
    if (!user) { res.status(400).json({ success: false, message: 'Invalid or expired reset token' }); return; }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    res.json({ success: true, message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Password reset failed' });
  }
};

export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token } = req.body;
    const user = await User.findOne({ emailVerificationToken: token });
    if (!user) { res.status(400).json({ success: false, message: 'Invalid verification token' }); return; }
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    await user.save();
    res.json({ success: true, message: 'Email verified successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Email verification failed' });
  }
};

export const setup2FA = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const secret = speakeasy.generateSecret({ name: `SmartCRM AI (${req.user!.email})` });
    const qrCode = await QRCode.toDataURL(secret.otpauth_url as string);
    await User.findByIdAndUpdate(req.user!._id, { twoFactorSecret: secret.base32 });
    res.json({ success: true, data: { secret: secret.base32, qrCode } });
  } catch (err) {
    res.status(500).json({ success: false, message: '2FA setup failed' });
  }
};

export const verify2FA = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { token } = req.body;
    const user = await User.findById(req.user!._id).select('+twoFactorSecret');
    const verified = speakeasy.totp.verify({ secret: user!.twoFactorSecret!, encoding: 'base32', token });
    if (!verified) { res.status(400).json({ success: false, message: 'Invalid 2FA token' }); return; }
    await User.findByIdAndUpdate(req.user!._id, { twoFactorEnabled: true });
    res.json({ success: true, message: '2FA enabled successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: '2FA verification failed' });
  }
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  res.json({ success: true, data: req.user });
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.findByIdAndUpdate(req.user!._id, { name, phone, avatar }, { new: true });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Profile update failed' });
  }
};
