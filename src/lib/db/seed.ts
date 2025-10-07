import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { usersTable } from './schema';
import * as dotenv from 'dotenv';

dotenv.config();

const seedData = async () => {
  const client = postgres(process.env.DATABASE_URL!);
  const db = drizzle(client);

  console.log('🌱 Seeding database...');

  try {
    // Insert sample users
    await db.insert(usersTable).values([
      {
        name: 'John Doe',
        email: 'john@example.com',
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
      },
      {
        name: 'Bob Johnson',
        email: 'bob@example.com',
      },
    ]);

    console.log('✅ Database seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await client.end();
  }
};

seedData();