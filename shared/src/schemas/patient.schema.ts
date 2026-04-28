import { z } from 'zod';
import { Gender, BloodType, AllergySeverity } from '../types';

export const createPatientSchema = z.object({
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
  
  dateOfBirth: z
    .string()
    .refine((date) => {
      const parsed = new Date(date);
      const today = new Date();
      const minDate = new Date('1900-01-01');
      return !isNaN(parsed.getTime()) && parsed <= today && parsed >= minDate;
    }, 'Date de naissance invalide'),
  
  gender: z.nativeEnum(Gender, {
    errorMap: () => ({ message: 'Le genre doit être M, F ou OTHER' }),
  }),
  
  bloodType: z.nativeEnum(BloodType).optional(),
  
  phone: z
    .string()
    .regex(/^(\+227)?[0-9]{8}$/, 'Numéro de téléphone nigérien invalide')
    .optional(),
  
  email: z
    .string()
    .email('Adresse email invalide')
    .optional(),
  
  address: z.string().max(500, 'L\'adresse ne peut pas dépasser 500 caractères').optional(),
  
  emergencyContact: z.object({
    name: z.string().min(2, 'Nom du contact d\'urgence requis'),
    phone: z.string().regex(/^(\+227)?[0-9]{8}$/, 'Numéro de téléphone invalide'),
    relationship: z.string().min(2, 'Relation requise'),
  }),
  
  allergies: z.array(z.object({
    name: z.string().min(1, 'Nom de l\'allergie requis'),
    severity: z.nativeEnum(AllergySeverity),
    reaction: z.string().optional(),
  })).default([]),
  
  chronicDiseases: z.array(z.string()).default([]),
  
  userId: z.string().uuid().optional(),
});

export const updatePatientSchema = createPatientSchema.partial();

export const searchPatientSchema = z.object({
  query: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  dateOfBirth: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  nfcCardId: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  sortBy: z.enum(['firstName', 'lastName', 'dateOfBirth', 'createdAt']).default('lastName'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export const createAllergySchema = z.object({
  patientId: z.string().uuid(),
  allergen: z.string().min(1, 'Nom de l\'allergie requis'),
  severity: z.nativeEnum(AllergySeverity),
  reaction: z.string().optional(),
});

export const updateAllergySchema = createAllergySchema.partial().omit({ patientId: true });

export const createMedicalHistorySchema = z.object({
  patientId: z.string().uuid(),
  condition: z.string().min(1, 'Condition médicale requise'),
  diagnosisDate: z.string().optional(),
  status: z.enum(['ACTIVE', 'RESOLVED', 'CHRONIC']).default('ACTIVE'),
  notes: z.string().optional(),
});

export const updateMedicalHistorySchema = createMedicalHistorySchema.partial().omit({ patientId: true });

export type CreatePatientDto = z.infer<typeof createPatientSchema>;
export type UpdatePatientDto = z.infer<typeof updatePatientSchema>;
export type SearchPatientDto = z.infer<typeof searchPatientSchema>;
export type CreateAllergyDto = z.infer<typeof createAllergySchema>;
export type UpdateAllergyDto = z.infer<typeof updateAllergySchema>;
export type CreateMedicalHistoryDto = z.infer<typeof createMedicalHistorySchema>;
export type UpdateMedicalHistoryDto = z.infer<typeof updateMedicalHistorySchema>;
