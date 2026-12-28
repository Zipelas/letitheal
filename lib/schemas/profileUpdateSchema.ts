import { z } from 'zod';
import registerSchema from '@/lib/schemas/registerSchema';

const profileUpdateSchema = z
  .object({
    firstName: registerSchema.shape.firstName.optional(),
    lastName: registerSchema.shape.lastName.optional(),
    phone: registerSchema.shape.phone,
    address: registerSchema.shape.address.partial().strict().optional(),
    termsAccepted: z.literal(true).optional(),
  })
  .strict();

export default profileUpdateSchema;