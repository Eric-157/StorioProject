import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'storio.db');
const db = new DatabaseSync(dbPath);

const schema = fs.readFileSync(
    path.join(__dirname, 'schema.sql'),
    'utf8'
);

db.exec(schema);

export function rows(sql, params = []) {
    const statement = db.prepare(sql);
    return statement.all(...params);
}

export function run(sql, params = []) {
    const statement = db.prepare(sql);
    return statement.run(...params);
}

export { db };