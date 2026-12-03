const path = require('path');
const mysql = require('mysql2/promise');
const env = require('./env');

let mode = 'uninitialized'; // 'mysql' | 'sqlite'
let mysqlPool = null;
let sqliteDb = null;

function normalizeParams(params = []) {
  return params.map((p) => {
    if (p === undefined) return null;
    if (typeof p === 'boolean') return p ? 1 : 0;
    return p;
  });
}

function adaptSqlForSqlite(sql) {
  return sql
    .replace(/NOW\(\)/gi, "datetime('now')")
    .replace(/CURDATE\(\)/gi, "date('now')")
    .replace(/INSERT IGNORE INTO/gi, 'INSERT OR IGNORE INTO');
}

async function initDatabase() {
  // 1. Try MySQL first
  try {
    mysqlPool = mysql.createPool({
      host: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      database: env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 2500
    });
    const conn = await mysqlPool.getConnection();
    await conn.ping();
    conn.release();
    mode = 'mysql';
    console.log(`[DB] Connected to MySQL (${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME})`);
    return { mode };
  } catch (mysqlErr) {
    if (mysqlPool) {
      try { await mysqlPool.end(); } catch (_) {}
      mysqlPool = null;
    }
    if (!env.DB_FALLBACK_SQLITE) {
      throw new Error(`MySQL connection failed and fallback is disabled: ${mysqlErr.message}`);
    }
    console.log(`[DB] MySQL unavailable (${mysqlErr.code || mysqlErr.message}). Using local SQLite fallback for seamless execution.`);
    const { DatabaseSync } = require('node:sqlite');
    const sqlitePath = path.join(__dirname, '../../database/grama_sachivalayam.sqlite');
    sqliteDb = new DatabaseSync(sqlitePath);
    sqliteDb.exec('PRAGMA foreign_keys = OFF;');
    mode = 'sqlite';
    const { initializeSqliteSchema } = require('../models/initSqliteSchema');
    await initializeSqliteSchema(dbApi);
    console.log(`[DB] SQLite initialized at ${sqlitePath}`);
    return { mode };
  }
}

async function query(sql, params = []) {
  if (mode === 'mysql') {
    const [rows] = await mysqlPool.execute(sql, normalizeParams(params));
    return rows;
  }
  if (mode === 'sqlite') {
    const adapted = adaptSqlForSqlite(sql).trim();
    const stmt = sqliteDb.prepare(adapted);
    const norm = normalizeParams(params);
    const upper = adapted.toUpperCase();
    if (upper.startsWith('SELECT') || upper.startsWith('PRAGMA') || upper.startsWith('WITH')) {
      return stmt.all(...norm);
    }
    const info = stmt.run(...norm);
    return {
      insertId: Number(info.lastInsertRowid || 0),
      affectedRows: Number(info.changes || 0)
    };
  }
  throw new Error('Database not initialized yet.');
}

async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return Array.isArray(rows) ? rows[0] || null : null;
}

function getRawSqlite() {
  return sqliteDb;
}

function getMode() {
  return mode;
}

const dbApi = {
  initDatabase,
  query,
  queryOne,
  getMode,
  getRawSqlite
};

module.exports = dbApi;
