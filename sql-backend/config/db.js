import { Pool } from "pg";

const con = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export default con;
