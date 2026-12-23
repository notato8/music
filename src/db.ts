import Dexie, { type EntityTable } from 'dexie';

export interface Track {
  id: string;
  title: string;
  artist: string;
  artwork: File | null;
  file: File;
}

const db = new Dexie("Music") as Dexie & {
  tracks: EntityTable<Track, 'id'>;
};

db.version(1).stores({
  tracks: '++id, title',
});

export { db };
