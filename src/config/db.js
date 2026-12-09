import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

export const create_connection = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT,
    waitForConnections: true
})


export default create_connection;