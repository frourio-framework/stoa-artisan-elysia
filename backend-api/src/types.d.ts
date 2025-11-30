// Global type shims for modules not yet available in this Bun/Elysia port.

declare module '@prisma/client' {
  export class PrismaClient {
    $connect(): Promise<void>;
    $disconnect(): Promise<void>;
    $transaction<T>(fn: (tx: PrismaClient) => Promise<T>): Promise<T>;
    $executeRawUnsafe<T = any>(query: string): Promise<T>;
    $queryRaw<T = any>(...args: any[]): Promise<T>;
    user: any;
  }

  export const Prisma: any;
  export default PrismaClient;
}

declare module '@fullstack/shared-types' {
  export interface ProblemDetails {
    type: string;
    title: string;
    status: number;
    detail?: string;
    instance?: string;
    [key: string]: any;
  }
}

declare module '$/database/drizzle/schema' {
  export const schema: any;
}
