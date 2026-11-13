import { DEFAULT_DB_PATH, openDb } from './index.js';
import { seedStarterExercises } from './starterExercises.js';

// Adds the starter exercise library; safe to run again (existing names are skipped).
const path = process.env.DB_PATH || DEFAULT_DB_PATH;
const db = openDb(path);
const { added, skipped } = seedStarterExercises(db);
db.$client.close();
console.log(`Starter exercises: ${added} added, ${skipped} already present (${path})`);
