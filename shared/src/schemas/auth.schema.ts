import { z } from 'zod';
import { UserRole } from '../types';

export const loginSchema = z.object({
  email: z
    .string()
    .email('Adresse email invalide')
    .min(1, 'L\'email est requis'),
  
  password: z
    .string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .max(128, 'Le mot de passe ne peut pas dépasser 128 caractères'),
  
  mfaCode: z
    .string()
    .length(6, 'Le code MFA doit contenir 6 chiffres')
    .regex(/^\d{6}$/, 'Le code MFA doit contenir uniquement des chiffres')
    .optional(),
  
  rememberMe: z.boolean().default(false),
});

export const registerSchema = z.object({
  email: z
    .string()
    .email('Adresse email invalide')
    .min(1, 'L\'email est requis'),
  
  password: z
    .string()
    .min(14, 'Le mot de passe doit contenir au moins 14 caractères')
    .max(128, 'Le mot de passe ne peut pas dépasser 128 caractères')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
      'Le mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial'),
  
  confirmPassword: z.string(),
  
  firstName: z
    .string()
    .min(2, 'Le prénom doit contenir au moins 2 caractères')
    .max(50, 'Le prénom ne peut pas dépasser 50 caractères')
    .regex(/^[a-zA-ZÀ-ÿ\s-']+$/, 'Le prénom contient des caractères invalides'),
  
  lastName: z
    .string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(50, 'Le nom ne peut pas dépasser 50 caractères')
    .regex(/^[a-zA-ZÀ-ÿ\s-']+$/, 'Le nom contient des caractères invalides'),
  
  phone: z
    .string()
    .regex(/^(\+227)?[0-9]{8}$/, 'Numéro de téléphone nigérien invalide')
    .optional(),
  
  role: z.nativeEnum(UserRole).default(UserRole.PATIENT),
  
  acceptTerms: z
    .boolean()
    .refine(val => val === true, 'Vous devez accepter les conditions d\'utilisation'),
  
  acceptPrivacyPolicy: z
    .boolean()
    .refine(val => val === true, 'Vous devez accepter la politique de confidentialité'),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .email('Adresse email invalide')
    .min(1, 'L\'email est requis'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Le token de réinitialisation est requis'),
  
  password: z
    .string()
    .min(14, 'Le mot de passe doit contenir au moins 14 caractères')
    .max(128, 'Le mot de passe ne peut pas dépasser 128 caractères')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
      'Le mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial'),
  
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Le mot de passe actuel est requis'),
  
  newPassword: z
    .string()
    .min(14, 'Le mot de passe doit contenir au moins 14 caractères')
    .max(128, 'Le mot de passe ne peut pas dépasser 128 caractères')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
      'Le mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial'),
  
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
});

export const enableMfaSchema = z.object({
  secret: z.string().min(1, 'Le secret MFA est requis'),
  token: z
    .string()
    .length(6, 'Le code MFA doit contenir 6 chiffres')
    .regex(/^\d{6}$/, 'Le code MFA doit contenir uniquement des chiffres'),
});

export const verifyMfaSchema = z.object({
  token: z
    .string()
    .length(6, 'Le code MFA doit contenir 6 chiffres')
    .regex(/^\d{6}$/, 'Le code MFA doit contenir uniquement des chiffres'),
});

export const updateProfileSchema = z.object({
  firstName: z
    .string()
    .min(2, 'Le prénom doit contenir au moins 2 caractères')
    .max(50, 'Le prénom ne peut pas dépasser 50 caractères')
    .regex(/^[a-zA-ZÀ-ÿ\s-']+$/, 'Le prénom contient des caractères invalides')
    .optional(),
  
  lastName: z
    .string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(50, 'Le nom ne peut pas dépasser 50 caractères')
    .regex(/^[a-zA-ZÀ-ÿ\s-']+$/, 'Le nom contient des caractères invalides')
    .optional(),
  
  phone: z
    .string()
    .regex(/^(\+227)?[0-9]{8}$/, 'Numéro de téléphone nigérien invalide')
    .optional(),
});

export type LoginDto = z.infer<typeof loginSchema>;
export type RegisterDto = z.infer<typeof registerSchema>;
export type ForgotPasswordDto = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordDto = z.infer<typeof changePasswordSchema>;
export type EnableMfaDto = z.infer<typeof enableMfaSchema>;
export type VerifyMfaDto = z.infer<typeof verifyMfaSchema>;
export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
