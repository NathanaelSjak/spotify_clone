import React, { useEffect, useRef } from 'react';
import useStore from '../useStore';

const PersistentAudioPlayer: React.FC = () => {
    const { currentTrack, isPlaying, togglePlayPause } = useStore();
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.play();
            } else {
                audioRef.current.pause();
            }
        }
    }, [isPlaying, currentTrack]);

    return (
        <audio
            ref={audioRef}
            src={currentTrack?.audioSrc}
            onEnded={() => togglePlayPause()}
            controls
            style={{ display: 'none' }}
        />
    );
};

export default PersistentAudioPlayer;
