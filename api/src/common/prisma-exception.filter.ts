
import {
  ArgumentsHost,
  Catch,
  HttpException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '../generated/prisma/client.js';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const http = toHttpException(exception);
    super.catch(http ?? exception, host);
  }
}

export function toHttpException(
  e: Prisma.PrismaClientKnownRequestError,
): HttpException | undefined {
  switch (e.code) {
    case 'P2002':
      return new ConflictException('A record with this value already exists');

    case 'P2025':
      return new NotFoundException('Record not found');

    case 'P2003':
      return new ConflictException('Related record constraint failed');

    default:
      return undefined;
  }
}
