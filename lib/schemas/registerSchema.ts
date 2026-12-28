import { z } from 'zod';

const registerSchema = z.object({
  email: z
    .string({ required_error: 'E-postadress är obligatorisk' })
    .trim()
    .min(1, 'E-postadress är obligatorisk')
    .toLowerCase()
    .email('Ogiltig e-postadress'),
  password: z
    .string({ required_error: 'Lösenord är obligatorisk' })
    .min(1, 'Lösenord är obligatorisk')
    .min(8, 'Lösenordet måste vara minst 8 tecken'),
  firstName: z
    .string({ required_error: 'Förnamn är obligatorisk' })
    .trim()
    .min(1, 'Förnamn är obligatorisk'),
  lastName: z
    .string({ required_error: 'Efternamn är obligatorisk' })
    .trim()
    .min(1, 'Efternamn är obligatorisk'),
  address: z.object({
    street: z
      .string({ required_error: 'Gatuadress är obligatorisk' })
      .trim()
      .min(1, 'Gatuadress är obligatorisk'),
    postalCode: z
      .string({ required_error: 'Postnummer är obligatoriskt' })
      .trim()
      .min(1, 'Postnummer är obligatoriskt'),
    city: z
      .string({ required_error: 'Stad är obligatorisk' })
      .trim()
      .min(1, 'Stad är obligatorisk'),
  }),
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
  termsAccepted: z.boolean(),
});

export default registerSchema;
