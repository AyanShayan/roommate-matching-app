import { type ArgumentMetadata, BadRequestException, Injectable, ValidationPipe, type ValidationPipeOptions } from '@nestjs/common';

/** Checks a request body. The error names each invalid field, as the contract requires. */
@Injectable()
export class BodyValidationPipe extends ValidationPipe {
  constructor(message = 'Invalid input', options: ValidationPipeOptions = {}) {
    super({
      transform: true,
      whitelist: true,
      ...options,
      exceptionFactory: (errors) => {
        const isUnknown = (error: (typeof errors)[number]) => Boolean(error.constraints?.whitelistValidation);
        const known = errors.filter((error) => !isUnknown(error));
        const fields = [...known, ...errors.filter(isUnknown)].map((error) => error.property);
        return new BadRequestException({ message, fields });
      },
    });
  }

  override async transform(value: unknown, metadata: ArgumentMetadata) {
    if (metadata.type !== 'body') return super.transform(value, metadata);
    const body = value ?? {}; // no body at all: every field is missing
    if (typeof body !== 'object' || Array.isArray(body)) {
      throw new BadRequestException('Body must be an object');
    }
    return super.transform(body, metadata);
  }
}
