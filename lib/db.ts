import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { ensureAppTables } from './app-migration';
const create=()=>{const connectionString=process.env.DATABASE_URL;if(!connectionString)throw new Error('Database unavailable');const pool=new Pool({connectionString,max:6,connectionTimeoutMillis:4000,statement_timeout:6000,query_timeout:8000,idleTimeoutMillis:20000});pool.on('error',()=>{});return {pool,db:drizzle(pool)};};
const state=globalThis as typeof globalThis & {sla7liDb?:ReturnType<typeof create>};
export async function openDb(){const {pool,db}=state.sla7liDb??=create();await ensureAppTables(pool);return db;}
