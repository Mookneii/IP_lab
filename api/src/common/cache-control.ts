import { Header } from '@nestjs/common';

// Public data: browser may store it, but must revalidate before reuse.
export const Revalidate = () => Header('Cache-Control', 'no-cache');

// Personal data: never store it.
export const NoStore = () => Header('Cache-Control', 'private, no-store');
