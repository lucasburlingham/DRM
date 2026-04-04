import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPhone = process.env.SEED_ADMIN_PHONE;

  if (!adminEmail && !adminPhone) {
    console.log('No SEED_ADMIN_EMAIL or SEED_ADMIN_PHONE set — skipping seed.');
    return;
  }

  const existing = await db.user.findFirst({
    where: {
      OR: [
        ...(adminEmail ? [{ email: adminEmail }] : []),
        ...(adminPhone ? [{ phone: adminPhone }] : []),
      ],
    },
  });

  if (existing) {
    console.log('Admin user already exists:', existing.email || existing.phone);
    return;
  }

  const user = await db.user.create({
    data: {
      email: adminEmail ?? null,
      phone: adminPhone ?? null,
      role: 'ADMIN',
      active: true,
    },
  });

  console.log('Created admin user:', user.email || user.phone, '(id:', user.id + ')');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
