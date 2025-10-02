"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DB = void 0;
const tslib_1 = require("tslib");
const better_sqlite3_1 = tslib_1.__importDefault(require("better-sqlite3"));
class DB {
    tableName;
    schema;
    primaryKey;
    db;
    constructor(tableName, schema, primaryKey, dbPath = "./database.db") {
        this.tableName = tableName;
        this.schema = schema;
        this.primaryKey = primaryKey;
        this.db = new better_sqlite3_1.default(dbPath);
        this.createTable();
    }
    createTable() {
        const columns = Object.entries(this.schema)
            .map(([key, type]) => `${key} ${type}`)
            .join(", ");
        this.db
            .prepare(`CREATE TABLE IF NOT EXISTS ${this.tableName} (
          ${columns}
        )`)
            .run();
    }
    insert(data) {
        const keys = Object.keys(data);
        const placeholders = keys.map(() => "?").join(", ");
        const stmt = this.db.prepare(`INSERT INTO ${this.tableName} (${keys.join(", ")})
       VALUES (${placeholders})`);
        const result = stmt.run(Object.values(data));
        return result.lastInsertRowid;
    }
    update(data, where) {
        if (!Object.keys(data).length)
            throw new Error("No update fields provided");
        const setClause = Object.keys(data)
            .map((k) => `${k} = ?`)
            .join(", ");
        const whereClause = Object.keys(where)
            .map((k) => `${k} = ?`)
            .join(" AND ");
        const stmt = this.db.prepare(`UPDATE ${this.tableName} SET ${setClause} WHERE ${whereClause}`);
        return stmt.run([...Object.values(data), ...Object.values(where)]).changes;
    }
    delete(where) {
        const whereClause = Object.keys(where)
            .map((k) => `${k} = ?`)
            .join(" AND ");
        const stmt = this.db.prepare(`DELETE FROM ${this.tableName} WHERE ${whereClause}`);
        return stmt.run(Object.values(where)).changes;
    }
    find(where) {
        let query = `SELECT * FROM ${this.tableName}`;
        const values = [];
        if (where && Object.keys(where).length) {
            const whereClause = Object.keys(where)
                .map((k) => `${k} = ?`)
                .join(" AND ");
            query += ` WHERE ${whereClause}`;
            values.push(...Object.values(where));
        }
        return this.db.prepare(query).all(values);
    }
    findOne(where) {
        const whereClause = Object.keys(where)
            .map((k) => `${k} = ?`)
            .join(" AND ");
        const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE ${whereClause} LIMIT 1`);
        return stmt.get(Object.values(where)) ?? null;
    }
    count(where) {
        let query = `SELECT COUNT(*) as count FROM ${this.tableName}`;
        const values = [];
        if (where && Object.keys(where).length) {
            const whereClause = Object.keys(where)
                .map((k) => `${k} = ?`)
                .join(" AND ");
            query += ` WHERE ${whereClause}`;
            values.push(...Object.values(where));
        }
        const result = this.db.prepare(query).get(values);
        return result.count;
    }
    get(id) {
        const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE ${String(this.primaryKey)} = ? LIMIT 1`);
        return stmt.get(id) ?? null;
    }
    set(id, data) {
        const existing = this.get(id);
        if (existing) {
            this.update(data, { [this.primaryKey]: id });
        }
        else {
            this.insert({ ...data, [this.primaryKey]: id });
        }
    }
    getAll() {
        const stmt = this.db.prepare(`SELECT * FROM ${this.tableName}`);
        return stmt.all();
    }
    allRaw(sql, params = []) {
        return this.db.prepare(sql).all(...params);
    }
    getRaw(sql, params = []) {
        return this.db.prepare(sql).get(...params) ?? null;
    }
    runRaw(sql, params = []) {
        this.db.prepare(sql).run(...params);
    }
}
exports.DB = DB;
