import React, { useEffect, useRef } from 'react';
import { FaBackward, FaPlay, FaPause, FaForward } from 'react-icons/fa';
import { MdQueueMusic } from 'react-icons/md';
import { BsFillArrowRightSquareFill } from 'react-icons/bs';
import useStore from '../useStore';
import '../styles/BottomBar.css';

const BottomBar: React.FC = () => {
    const { currentTrack, isPlaying, togglePlayPause, setIsPlaying, toggleRightBar, toggleQueue, nextTrack, previousTrack } = useStore();
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const progressBarRef = useRef<HTMLInputElement | null>(null);
    const volumeBarRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.play();
            } else {
                audioRef.current.pause();
            }
        }
    }, [isPlaying, currentTrack]);

    useEffect(() => {
        const updateProgress = () => {
            if (audioRef.current && progressBarRef.current) {
                const currentTime = audioRef.current.currentTime;
                const duration = audioRef.current.duration;
                progressBarRef.current.value = (currentTime / duration * 100).toString();
            }
        };

        const audio = audioRef.current;
        if (audio) {
            audio.addEventListener('timeupdate', updateProgress);
        }

        return () => {
            if (audio) {
                audio.removeEventListener('timeupdate', updateProgress);
            }
        };
    }, [currentTrack]);

    const handlePlayPause = () => {
        togglePlayPause();
        if (audioRef.current) {
            setIsPlaying(!isPlaying);
        }
    };

    const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (audioRef.current) {
            const value = parseFloat(e.target.value);
            audioRef.current.currentTime = (value / 100) * audioRef.current.duration;
        }
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (audioRef.current) {
            audioRef.current.volume = parseFloat(e.target.value);
        }
    };

    return (
        <div className="bottom-bar">
            <div className="bottom-bar-left">
                <img src={currentTrack?.img ? `data:image/jpeg;base64,${currentTrack.img}` : "/path/to/album/image.jpg"} alt="Album" className="bottom-album-image" />
                <div className="bottom-song-info">
                    <div className="bottom-song-title">{currentTrack?.name || 'Song Title'}</div>
                    <div className="bottom-song-artist">{currentTrack?.artist || 'Artist Name'}</div>
                </div>
            </div>
            <div className="bottom-bar-center">
                <button className="bottom-control-button" onClick={previousTrack}>
                    <FaBackward />
                </button>
                <button className="bottom-control-button" onClick={handlePlayPause}>
                    {isPlaying ? <FaPause /> : <FaPlay />}
                </button>
                <button className="bottom-control-button" onClick={nextTrack}>
                    <FaForward />
                </button>
                <input
                    type="range"
                    className="bottom-progress-bar"
                    ref={progressBarRef}
                    onChange={handleProgressChange}
                    defaultValue="0"
                />
            </div>
            <div className="bottom-bar-right">
                <button className="bottom-control-button" onClick={toggleQueue}>
                    <MdQueueMusic />
                </button>
                <input
                    type="range"
                    className="bottom-volume-slider"
                    ref={volumeBarRef}
                    onChange={handleVolumeChange}
                    defaultValue="1"
                    step="0.01"
                    min="0"
                    max="1"
                />
                <button className="bottom-control-button" onClick={toggleRightBar}>
                    <BsFillArrowRightSquareFill />
                </button>
            </div>
            <audio ref={audioRef} src={currentTrack?.audioSrc} />
        </div>
    );
};

export default BottomBar;
