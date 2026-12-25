import Dexie, { type EntityTable } from 'dexie';
import type { Track } from './Track';

const db = new Dexie("Music") as Dexie & {
  tracks: EntityTable<Track, 'id'>;
};

export default db;
