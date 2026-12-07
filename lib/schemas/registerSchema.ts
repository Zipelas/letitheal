import { z } from 'zod'; 

const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email('Ogiltig e-postadress'),
  password: z.string().min(8, 'Lösenordet måste vara minst 8 tecken'),
  firstName: z.string().trim().optional(),
  lastName: z.string().trim().optional(),
  street: z.string().trim().optional(),
  postalCode: z.string().trim().optional(),
  city: z.string().trim().optional(),
  phone: z
    .string()
    .trim()
    .optional()
    .superRefine((val, ctx) => {
      if (val && val.length > 0) {
        const digits = val.replace(/\D/g, '');
        if (digits.length < 7) {
          ctx.addIssue({
            code: 'custom',
            message: 'Telefonnumret måste innehålla minst 7 siffror',
          });
        }
        if (digits.length > 12) {
          ctx.addIssue({
            code: 'custom',
            message: 'Telefonnumret får innehålla högst 12 siffror',
          });
        }
        if (!/^\+?[\d\s\-()]+$/.test(val)) {
          ctx.addIssue({
            code: 'custom',
            message: 'Ogiltigt telefonnummerformat',
          });
        }
        if (val.includes('+') && !val.startsWith('+')) {
          ctx.addIssue({
            code: 'custom',
            message: 'Plustecken får bara stå först i numret',
          });
        }
      }
    }),
  termsAccepted: z.coerce.boolean(),
});

export default registerSchema;