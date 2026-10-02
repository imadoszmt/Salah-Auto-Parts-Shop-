import { z } from 'zod'

export const cartItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(99),
})

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(1, 'Please enter a phone number')
    .transform((v) => v.replace(/[\s+-]/g, ''))
    .refine((v) => /^\d{6,15}$/.test(v), 'Please enter a valid phone number'),
  address: z.string().trim().min(5, 'Please enter your address').max(300),
  city: z.string().trim().min(1, 'Please enter your city').max(120),
  postalCode: z.string().trim().max(20).optional().or(z.literal('')),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
  items: z.array(cartItemSchema).min(1, 'Your cart is empty').max(50),
  // honeypot - must stay empty
  company: z.string().max(0, 'Spam detected').optional().or(z.literal('')),
})

export type CheckoutInput = z.infer<typeof checkoutSchema>
export type CartItemInput = z.infer<typeof cartItemSchema>
