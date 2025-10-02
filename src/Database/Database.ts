import Database from "better-sqlite3";
import type { Database as DatabaseType } from "better-sqlite3";

export type ColumnType =
  | "TEXT"
  | "INTEGER"
  | "REAL"
  | "BLOB"
  | "INTEGER PRIMARY KEY AUTOINCREMENT";

export interface Schema {
  [key: string]: ColumnType;
}

export class DB<T extends object> {
  private db: DatabaseType;

  constructor(
    private tableName: string,
    private schema: Schema,
    private primaryKey: keyof T,
    dbPath = "./database.db"
  ) {
    this.db = new Database(dbPath);
    this.createTable();
  }

  private createTable(): void {
    const columns = Object.entries(this.schema)
      .map(([key, type]) => `${key} ${type}`)
      .join(", ");

    this.db
      .prepare(
        `CREATE TABLE IF NOT EXISTS ${this.tableName} (
          ${columns}
        )`
      )
      .run();
  }

  insert(data: Partial<T>): number {
    const keys = Object.keys(data);
    const placeholders = keys.map(() => "?").join(", ");
    const stmt = this.db.prepare(
      `INSERT INTO ${this.tableName} (${keys.join(", ")})
       VALUES (${placeholders})`
    );
    const result = stmt.run(Object.values(data));
    return result.lastInsertRowid as number;
  }

  update(data: Partial<T>, where: Partial<T>): number {
    if (!Object.keys(data).length) throw new Error("No update fields provided");
    const setClause = Object.keys(data)
      .map((k) => `${k} = ?`)
      .join(", ");
    const whereClause = Object.keys(where)
      .map((k) => `${k} = ?`)
      .join(" AND ");
    const stmt = this.db.prepare(
      `UPDATE ${this.tableName} SET ${setClause} WHERE ${whereClause}`
    );
    return stmt.run([...Object.values(data), ...Object.values(where)]).changes;
  }

  delete(where: Partial<T>): number {
    const whereClause = Object.keys(where)
      .map((k) => `${k} = ?`)
      .join(" AND ");
    const stmt = this.db.prepare(
      `DELETE FROM ${this.tableName} WHERE ${whereClause}`
    );
    return stmt.run(Object.values(where)).changes;
  }

  find(where?: Partial<T>): T[] {
    let query = `SELECT * FROM ${this.tableName}`;
    const values: any[] = [];
    if (where && Object.keys(where).length) {
      const whereClause = Object.keys(where)
        .map((k) => `${k} = ?`)
        .join(" AND ");
      query += ` WHERE ${whereClause}`;
      values.push(...Object.values(where));
    }
    return this.db.prepare(query).all(values) as T[];
  }

  findOne(where: Partial<T>): T | null {
    const whereClause = Object.keys(where)
      .map((k) => `${k} = ?`)
      .join(" AND ");
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE ${whereClause} LIMIT 1`
    );
    return (stmt.get(Object.values(where)) as T) ?? null;
  }

  count(where?: Partial<T>): number {
    let query = `SELECT COUNT(*) as count FROM ${this.tableName}`;
    const values: any[] = [];
    if (where && Object.keys(where).length) {
      const whereClause = Object.keys(where)
        .map((k) => `${k} = ?`)
        .join(" AND ");
      query += ` WHERE ${whereClause}`;
      values.push(...Object.values(where));
    }
    const result = this.db.prepare(query).get(values) as { count: number };
    return result.count;
  }

  get(id: T[keyof T]): T | null {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE ${String(
        this.primaryKey
      )} = ? LIMIT 1`
    );
    return (stmt.get(id) as T) ?? null;
  }

  set(id: T[keyof T], data: Partial<T>): void {
    const existing = this.get(id);
    if (existing) {
      this.update(data, { [this.primaryKey]: id } as Partial<T>);
    } else {
      this.insert({ ...data, [this.primaryKey]: id } as Partial<T>);
    }
  }

  getAll(): T[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName}`);
    return stmt.all() as T[];
  }

  allRaw<R = any>(sql: string, params: any[] = []): R[] {
    return this.db.prepare(sql).all(...params);
  }

  getRaw<R = any>(sql: string, params: any[] = []): R | null {
    return (this.db.prepare(sql).get(...params) as R) ?? null;
  }

  runRaw(sql: string, params: any[] = []): void {
    this.db.prepare(sql).run(...params);
  }
}
