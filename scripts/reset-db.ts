import 'dotenv/config'
import { Pool } from 'pg'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

async function reset() {
  console.log('🗑️  Dropping all tables...')
  
  try {
    await pool.query('DROP TABLE IF EXISTS order_items CASCADE')
    await pool.query('DROP TABLE IF EXISTS orders CASCADE')
    await pool.query('DROP TABLE IF EXISTS payments CASCADE')
    await pool.query('DROP TABLE IF EXISTS documents CASCADE')
    await pool.query('DROP TABLE IF EXISTS notifications CASCADE')
    await pool.query('DROP TABLE IF EXISTS customers CASCADE')
    await pool.query('DROP TABLE IF EXISTS products CASCADE')
    await pool.query('DROP TABLE IF EXISTS material_sizes CASCADE')
    await pool.query('DROP TABLE IF EXISTS finishing_options CASCADE')
    await pool.query('DROP TABLE IF EXISTS print_materials CASCADE')
    await pool.query('DROP TABLE IF EXISTS pricing_rules CASCADE')
    await pool.query('DROP TABLE IF EXISTS business_settings CASCADE')
    await pool.query('DROP TABLE IF EXISTS staff_members CASCADE')
    await pool.query('DROP TABLE IF EXISTS roles CASCADE')
    await pool.query('DROP TABLE IF EXISTS order_status_history CASCADE')
    await pool.query('DROP TABLE IF EXISTS invoices CASCADE')
    await pool.query('DROP TABLE IF EXISTS coupons CASCADE')
    await pool.query('DROP TABLE IF EXISTS support_tickets CASCADE')
    await pool.query('DROP TABLE IF EXISTS analytics_events CASCADE')
    await pool.query('DROP TABLE IF EXISTS activity_logs CASCADE')
    await pool.query('DROP TABLE IF EXISTS audit_logs CASCADE')
    await pool.query('DROP TABLE IF EXISTS invitations CASCADE')
    await pool.query('DROP TABLE IF EXISTS business_members CASCADE')
    await pool.query('DROP TABLE IF EXISTS businesses CASCADE')
    await pool.query('DROP TABLE IF EXISTS subscription_plans CASCADE')
    await pool.query('DROP TABLE IF EXISTS session CASCADE')
    await pool.query('DROP TABLE IF EXISTS verification CASCADE')
    await pool.query('DROP TABLE IF EXISTS account CASCADE')
    await pool.query('DROP TABLE IF EXISTS "user" CASCADE')
    
    console.log('✅ All tables dropped')
    
    await pool.end()
    
    console.log('\n📝 Now run: pnpm drizzle-kit push')
    console.log('   Then run: pnpm seed')
  } catch (error) {
    console.error('❌ Error:', error)
    await pool.end()
    process.exit(1)
  }
}

reset()
