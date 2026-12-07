import { z } from 'zod';

export const buyerQualificationSchema = z
  .object({
    full_name: z.string().trim().min(2, 'Enter your full name'),
    city: z.string().trim().min(2, 'Select a city'),
    budget_min: z.number().min(300000, 'Minimum budget must be at least ₹3L'),
    budget_max: z.number().min(300000, 'Maximum budget must be at least ₹3L'),
    purchase_timeline: z.enum(['immediate', '1_3_months', '3_6_months']),
  })
  .refine((data) => data.budget_max >= data.budget_min, {
    message: 'Max budget must be greater than or equal to min budget',
    path: ['budget_max'],
  });

export const quotationInputSchema = z.object({
  ex_showroom_price: z.number().positive('Ex-showroom price must be positive'),
  insurance_amount: z.number().min(0, 'Insurance cannot be negative'),
  registration_amount: z.number().min(0, 'Registration cannot be negative'),
  discount_amount: z.number().min(0, 'Discount cannot be negative'),
  notes: z.string().max(400).default(''),
  valid_days: z.number().int().min(1).max(30).default(7),
});

export const dealerOnboardingSchema = z.object({
  dealership_name: z.string().trim().min(3, 'Dealership name is required'),
  brand: z.string().trim().min(2, 'Authorised brand is required'),
  city: z.string().trim().min(2, 'City is required'),
  address: z.string().trim().min(5, 'Showroom address is required'),
  contact_phone: z.string().trim().min(8, 'Contact phone is required'),
  gst_number: z.string().trim().optional(),
  agreement_accepted: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the referral fee agreement' }),
  }),
});

export const createGroupSchema = z.object({
  variant_id: z.string().min(1, 'Select a variant'),
  city: z.string().trim().min(2, 'City is required'),
  title: z.string().trim().min(4, 'Group title is required'),
  target_members: z.number().int().min(2).max(200).default(20),
  min_members: z.number().int().min(2).max(200).default(20),
  join_days: z.number().int().min(1).max(60).default(14),
});

export const createCarSchema = z.object({
  brand: z.string().trim().min(2),
  model: z.string().trim().min(1),
  body_type: z.enum(['SUV', 'Sedan', 'Hatchback', 'EV', 'MPV']),
  fuel_types: z.array(z.string()).min(1),
  image_url: z.string().url().optional().or(z.literal('')),
  description: z.string().trim().min(4),
});

export const createVariantSchema = z.object({
  car_id: z.string().min(1),
  name: z.string().trim().min(2),
  fuel_type: z.string().trim().min(2),
  transmission: z.string().trim().min(2),
  base_ex_showroom: z.number().positive(),
});
