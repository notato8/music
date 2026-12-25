export interface Track {
  id: string;
  title: string;
  artist: string;
  artwork: File | null;
  file: File;
}