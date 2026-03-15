import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../../config/database.config';
import { seedInitialData } from './initial-data.seed';

async function runSeed() {
  console.log('🌱 Seeding database...');
  
  const dataSource = new DataSource(dataSourceOptions);
  
  try {
    await dataSource.initialize();
    console.log('📦 Database connected successfully');
    
    await seedInitialData(dataSource);
    console.log('✅ Seed completed successfully');
    
    await dataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

runSeed();