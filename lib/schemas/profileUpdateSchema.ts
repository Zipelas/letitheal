import registerSchema from '@/lib/schemas/registerSchema';

const profileUpdateSchema = {
  firstName: registerSchema.shape.firstName.optional(),
  lastName: registerSchema.shape.lastName.optional(),
  phone: registerSchema.shape.phone,
  address: registerSchema.shape.address.partial().strict().optional(),
};

export default profileUpdateSchema;