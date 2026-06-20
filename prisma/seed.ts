import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create Admin
  const adminEmail = 'admin@hairport.com';
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: 'Hair Port Admin',
        password: hashedPassword,
        role: 'ADMIN',
      },
    });
    console.log('Created default admin: admin@hairport.com / admin123');
  } else {
    console.log('Admin already exists.');
  }

  // 2. Create Categories & Services
  const categories = [
    {
      name: 'Hair Cutting',
      slug: 'hair-cutting',
      services: [
        { name: "Men's Haircut", description: 'Classic and modern cuts tailored to your face shape.', price: 30, duration: 30 },
        { name: "Women's Haircut", description: 'Premium cut, wash, and blow-dry experience.', price: 50, duration: 60 },
        { name: 'Kids Haircut', description: 'Fun and quick haircuts for the little ones (under 12).', price: 20, duration: 30 },
        { name: 'Beard Styling', description: 'Precision beard trim, shaping, and hot towel treatment.', price: 25, duration: 30 },
        { name: 'Hair Coloring', description: 'Full color, highlights, or balayage with premium organic dyes.', price: 80, duration: 90 },
        { name: 'Hair Treatments', description: 'Deep conditioning, keratin therapy, and scalp rejuvenation.', price: 60, duration: 45 },
      ],
    },
    {
      name: 'Beauty Salon',
      slug: 'beauty-salon',
      services: [
        { name: 'Facial Treatments', description: 'Hydrating, anti-aging, or deep cleansing organic facial.', price: 70, duration: 45 },
        { name: 'Makeup Services', description: 'Professional makeup for events, photoshoots, or parties.', price: 90, duration: 60 },
        { name: 'Bridal Packages', description: 'Ultimate bridal hair, makeup, and skin glow experience.', price: 250, duration: 120 },
        { name: 'Manicure', description: 'Nail shaping, cuticle care, and luxury polish application.', price: 35, duration: 30 },
        { name: 'Pedicure', description: 'Relaxing foot soak, scrub, nail shaping, and massage.', price: 45, duration: 45 },
        { name: 'Skin Care Treatments', description: 'Advanced microdermabrasion or chemical peel treatments.', price: 85, duration: 60 },
      ],
    },
  ];

  for (const cat of categories) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
      },
    });

    console.log(`Upserted category: ${category.name}`);

    for (const serv of cat.services) {
      // Check if service already exists in this category
      const existingService = await prisma.service.findFirst({
        where: {
          name: serv.name,
          categoryId: category.id,
        },
      });

      if (!existingService) {
        await prisma.service.create({
          data: {
            name: serv.name,
            description: serv.description,
            price: serv.price,
            duration: serv.duration,
            categoryId: category.id,
          },
        });
        console.log(`  Created service: ${serv.name}`);
      }
    }
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
