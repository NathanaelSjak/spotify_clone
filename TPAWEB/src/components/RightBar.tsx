// RightBar.tsx
import React from 'react';
import useStore from '../useStore';
import '../styles/RightBar.css';

const RightBar: React.FC = () => {
    const { toggleRightBar, currentTrack } = useStore();

    if (!currentTrack) return null;

    return (
        <div className="right-bar">
            <div className="right-track-details">
                <button className="right-close-button" onClick={toggleRightBar}>×</button>
                <img src={`data:image/jpeg;base64,${currentTrack.img}`} alt={currentTrack.album} className="right-album-image" />
                <h3>{currentTrack.name}</h3>
                <p>{currentTrack.artist}</p>
                <div className="right-artist-section">
                    <div className="right-artist-box">
                        <img src="/artist.jpeg" alt="Artist" className="right-artist-image" />
                        <div className="right-artist-details">
                            <h5>{currentTrack.artist}</h5>
                            <p className="right-artist-description">
                                {currentTrack.description}
                            </p>
                            <button className="right-follow-button">Follow</button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="right-next-track">
                <h4>Next in queue</h4>
                <div className="right-next-track-details">
                    <img src="/nextalbum.jpeg" alt="Next Album" className="right-next-album-image" />
                    <div>
                        <p>Next Album</p>
                        <p>RADWIMPS</p>
                    </div>
                </div>
                <button className="right-open-queue-button">Open queue</button>
            </div>
        </div>
    );
};

export default RightBar;
