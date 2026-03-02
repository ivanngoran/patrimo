import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const RegisterSchema = z.object({
    tenantName: z.string().min(2).max(100),
    tenantSlug: z
        .string()
        .min(2)
        .max(50)
        .regex(/^[a-z0-9-]+$/, 'Slug doit être en minuscules, chiffres ou tirets'),
    email: z.string().email(),
    password: z.string().min(8).max(72),
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
});

export class RegisterDto extends createZodDto(RegisterSchema) { }
