import { defineConfig } from 'prisma/config';

process.loadEnvFile(new URL('../.env', import.meta.url));
const { POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_PORT, POSTGRES_DB } =
  process.env;

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    url: `postgresql://${POSTGRES_USER}:${encodeURIComponent(POSTGRES_PASSWORD!)}@localhost:${POSTGRES_PORT}/${POSTGRES_DB}`,
  },
});
