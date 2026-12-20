import { DatabaseSync } from "node:sqlite";
export function database(path: string) {
  const db = new DatabaseSync(path);
  db.exec(`
 CREATE TABLE IF NOT EXISTS polls(id TEXT PRIMARY KEY,question TEXT,detail TEXT,category TEXT,end INTEGER,state TEXT,response TEXT,author TEXT,tradeoff TEXT,duration INTEGER);
 CREATE TABLE IF NOT EXISTS votes(poll TEXT,member TEXT,choice TEXT,note TEXT,updated INTEGER,PRIMARY KEY(poll,member));
 CREATE TABLE IF NOT EXISTS saves(poll TEXT,member TEXT,PRIMARY KEY(poll,member));
 `);
  return db;
}
