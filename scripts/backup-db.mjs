import { backup, DatabaseSync } from 'node:sqlite';
import { mkdirSync, chmodSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const source=resolve(process.env.DATABASE_PATH || './data/app.sqlite');
const destination=resolve(process.argv[2] || `./backups/app-${new Date().toISOString().replace(/[:.]/g,'-')}.sqlite`);
if(source===destination) throw Error('Lokasi backup harus berbeda dari database aktif');
mkdirSync(dirname(destination),{recursive:true,mode:0o700});
const db=new DatabaseSync(source,{readOnly:true});
try { await backup(db,destination);chmodSync(destination,0o600); }
finally { db.close(); }
console.log(`Backup selesai: ${destination}`);
