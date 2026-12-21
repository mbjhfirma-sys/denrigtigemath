const { neon } = require('@neondatabase/serverless');

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing');
  const sql = neon(process.env.DATABASE_URL);
  const rows = await sql`SELECT current_database() AS database_name, current_setting('server_version') AS server_version`;
  if (rows.length !== 1 || rows[0].database_name !== 'neondb') throw new Error('Unexpected Neon database');
  console.log(`Neon connected: ${rows[0].database_name} (PostgreSQL ${rows[0].server_version})`);
}

main().catch(error => {
  console.error(`Neon connection failed: ${error.message.replace(/postgres(?:ql)?:\/\/\S+/gi, '[redacted database URL]')}`);
  process.exitCode = 1;
});
