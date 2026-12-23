import { z } from 'zod';

export const VisitorRegistrationSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name is too long'),
  email: z.string().email('Invalid email address').max(255, 'Email is too long'),
  company: z.string().min(1, 'Company is required').max(100, 'Company is too long'),
  designation: z.string().min(1, 'Designation is required').max(100, 'Designation is too long'),
  purpose: z.enum([
    'recruitment',
    'technical-evaluation',
    'engineering-collaboration',
    'freelance',
    'general-networking',
    'other',
  ]),
  linkedin: z
    .string()
    .url('Invalid LinkedIn URL')
    .max(255, 'LinkedIn URL is too long')
    .optional()
    .nullable(),
  message: z.string().max(1000, 'Message is too long').optional().nullable(),
});

export const OTPVerifySchema = z.object({
  email: z.string().email('Invalid email address'),
  code: z.string().length(6, 'Verification code must be 6 digits').regex(/^\d{6}$/, 'Verification code must be 6 digits'),
});

export const OTPResendSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export type VisitorRegistrationInput = z.infer<typeof VisitorRegistrationSchema>;
export type OTPVerifyInput = z.infer<typeof OTPVerifySchema>;
export type OTPResendInput = z.infer<typeof OTPResendSchema>;

export const PURPOSE_LABELS: Record<string, string> = {
  recruitment: 'Recruitment / Job opportunity',
  'technical-evaluation': 'Technical evaluation',
  'engineering-collaboration': 'Engineering collaboration',
  freelance: 'Freelance / Contract opportunity',
  'general-networking': 'General networking',
  other: 'Other',
};
