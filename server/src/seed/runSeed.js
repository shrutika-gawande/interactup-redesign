import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedIfEmpty } from './seedData.js';

await connectDB();
await seedIfEmpty();
console.log('Seed completed.');
await disconnectDB();
