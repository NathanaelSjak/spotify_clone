// useStore.tsx
import create from 'zustand';

interface TrackDetails {
  id: number;
  name: string;
  artist: string;
  artist_id: number;
  album: string;
  duration: string;
  img: string;
  listens: number;
  audioSrc: string;
  albumId: number;
  description: string;
}

interface Album {
  id: number;
  name: string;
  img: string;
}

interface StoreState {
  isRightBarOpen: boolean;
  isQueueOpen: boolean;
  currentTrack: TrackDetails | null;
  isPlaying: boolean;
  queue: TrackDetails[];
  recentlyPlayedAlbums: Album[];
  recentlyPlayedTracks: TrackDetails[];
  playbackPosition: number;
  toggleRightBar: () => void;
  setCurrentTrack: (track: TrackDetails) => void;
  togglePlayPause: () => void;
  toggleQueue: () => void;
  setIsPlaying: (isPlaying: boolean) => void;
  nextTrack: () => void;
  previousTrack: () => void;
  setPlaybackPosition: (position: number) => void;
  addRecentlyPlayedAlbum: (album: Album) => void;
  setQueue: (queue: TrackDetails[]) => void;
  removeTrackFromQueue: (trackId: number) => void;
  clearQueue: () => void;
  addTrackToQueue: (track: TrackDetails) => void;
  addRecentlyPlayedTrack: (track: TrackDetails) => void;
}

const useStore = create<StoreState>((set) => ({
  isRightBarOpen: false,
  isQueueOpen: false,
  currentTrack: null,
  isPlaying: false,
  queue: [],
  recentlyPlayedAlbums: [],
  recentlyPlayedTracks: [],
  playbackPosition: 0,
  toggleRightBar: () => set((state) => ({ isRightBarOpen: !state.isRightBarOpen })),
  setCurrentTrack: (track) => set({ currentTrack: track }),
  setQueue: (queue) => set({ queue }),
  addTrackToQueue: (track) => set((state) => ({ queue: [...state.queue, track] })),
  removeTrackFromQueue: (trackId) =>
    set((state) => ({
      queue: state.queue.filter((track) => track.id !== trackId),
    })),
  clearQueue: () => set({ queue: [] }),
  togglePlayPause: () => set((state) => ({ isPlaying: !state.isPlaying })),
  toggleQueue: () => set((state) => ({ isQueueOpen: !state.isQueueOpen })),
  setIsPlaying: (isPlaying: boolean) => set({ isPlaying }),
  setPlaybackPosition: (position) => set({ playbackPosition: position }),
  nextTrack: () =>
    set((state) => {
      const currentIndex = state.queue.findIndex((track) => track.id === state.currentTrack?.id);
      if (currentIndex >= 0 && currentIndex < state.queue.length - 1) {
        return { currentTrack: state.queue[currentIndex + 1] };
      }
      return state;
    }),
  previousTrack: () =>
    set((state) => {
      const currentIndex = state.queue.findIndex((track) => track.id === state.currentTrack?.id);
      if (currentIndex > 0) {
        return { currentTrack: state.queue[currentIndex - 1] };
      }
      return state;
    }),
  addRecentlyPlayedAlbum: (album) =>
    set((state) => {
      const isAlbumAlreadyAdded = state.recentlyPlayedAlbums.some((a) => a.id === album.id);
      if (!isAlbumAlreadyAdded) {
        return {
          recentlyPlayedAlbums: [album, ...state.recentlyPlayedAlbums].slice(0, 5),
        };
      }
      return state;
    }),
    addRecentlyPlayedTrack: (track) => set((state) => {
        const uniqueTracks = state.recentlyPlayedTracks.filter((t) => t.id !== track.id);
        return {
            recentlyPlayedTracks: [track, ...uniqueTracks].slice(0, 8)
        };
    }),
}));

export default useStore;
