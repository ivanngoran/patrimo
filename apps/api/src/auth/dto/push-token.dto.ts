import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const PushTokenSchema = z.object({
    token: z.string().min(1),
});

export class PushTokenDto extends createZodDto(PushTokenSchema) { }
