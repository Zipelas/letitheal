import registerSchema from '@/lib/schemas/registerSchema';
import { z } from 'zod';

const profileUpdateSchema = z
  .object({
    firstName: registerSchema.shape.firstName.optional(),
    lastName: registerSchema.shape.lastName.optional(),
    phone: registerSchema.shape.phone,
    address: registerSchema.shape.address.partial().strict().optional(),
  })
  .strict();

export default profileUpdateSchema;
