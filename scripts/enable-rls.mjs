import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function hardenDatabaseSecurity() {
  console.log('1) Enabling Row Level Security (RLS) on all public tables...');

  await prisma.$executeRawUnsafe(`
    DO $$
    DECLARE
        tbl text;
    BEGIN
        FOR tbl IN
            SELECT tablename
            FROM pg_tables
            WHERE schemaname = 'public'
              AND tablename NOT LIKE '_prisma%'
        LOOP
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
        END LOOP;
    END $$;
  `);

  console.log('2) Revoking anon/authenticated privileges and hardening default privileges...');

  await prisma.$executeRawUnsafe(`
    DO $$
    DECLARE
        target_role text;
    BEGIN
        FOREACH target_role IN ARRAY ARRAY['anon', 'authenticated']
        LOOP
            IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = target_role) THEN
                EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I;', target_role);
                EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I;', target_role);
                EXECUTE format('REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM %I;', target_role);
                EXECUTE format('ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public REVOKE ALL ON TABLES FROM %I;', current_user, target_role);
                EXECUTE format('ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I;', current_user, target_role);
                EXECUTE format('ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM %I;', current_user, target_role);
            END IF;
        END LOOP;
    END $$;
  `);

  console.log('Security hardening commands executed successfully.');

  // Verify RLS status across all public tables
  const tables = await prisma.$queryRawUnsafe(`
    SELECT tablename, rowsecurity
    FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename NOT LIKE '_prisma%'
    ORDER BY tablename ASC;
  `);

  console.log(`\nVerification of all ${tables.length} public tables:`);
  let allEnabled = true;
  for (const t of tables) {
    console.log(`  [${t.rowsecurity ? 'PROTECTED (RLS ON)' : 'UNRESTRICTED'}] ${t.tablename}`);
    if (!t.rowsecurity) allEnabled = false;
  }

  // Verify zero remaining anon/authenticated table grants
  const exposedGrants = await prisma.$queryRawUnsafe(`
    SELECT grantee, table_name, privilege_type
    FROM information_schema.role_table_grants
    WHERE table_schema = 'public'
      AND grantee IN ('anon', 'authenticated');
  `);

  console.log(`\nRemaining anon/authenticated table grants on public: ${exposedGrants.length}`);

  // Quick sanity check with Prisma (server-side postgres role bypasses RLS)
  const [userCount, itemCount, enrollmentCount, copilotCount] = await Promise.all([
    prisma.user.count(),
    prisma.item.count(),
    prisma.courseEnrollment.count(),
    prisma.aiCopilotConfig.count(),
  ]);
  console.log(
    `\nSanity check via Prisma: Users=${userCount}, Items=${itemCount}, CourseEnrollments=${enrollmentCount}, AiCopilotConfig=${copilotCount}`
  );

  if (!allEnabled || exposedGrants.length > 0) {
    throw new Error(
      `Security verification failed: allEnabled=${allEnabled}, exposedGrants=${exposedGrants.length}`
    );
  }

  console.log('\nALL TABLES SUCCESSFULLY SECURED (RLS ON + ANON/AUTHENTICATED REVOKED)!');
}

hardenDatabaseSecurity()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error('Error hardening database security:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
