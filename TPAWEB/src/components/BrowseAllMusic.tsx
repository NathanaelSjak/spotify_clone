import React, { useRef, useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import BottomBar from './BottomBar';
import RightBar from './RightBar';
import Queue from './Queue';
import useStore from '../useStore';
import '../styles/Homepage.css';

interface Album {
    id: number;
    album_name: string;
    album_image: string;
}

const BrowseAllMusic: React.FC = () => {
    const { isRightBarOpen, isQueueOpen } = useStore();
    const [albums, setAlbums] = useState<Album[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const observer = useRef<IntersectionObserver | null>(null);

    useEffect(() => {
        const fetchAlbums = async () => {
            try {
                const response = await axios.get('http://localhost:8080/albums');
                setAlbums(response.data);
            } catch (error) {
                console.error('Error fetching albums:', error);
            }
        };

        fetchAlbums();
    }, []);

    const loadMoreAlbums = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
        }, 1000);
    };

    useEffect(() => {
        const currentObserver = observer.current;
        if (currentObserver) {
            currentObserver.disconnect();
        }

        const callback = function (entries: IntersectionObserverEntry[]) {
            if (entries[0].isIntersecting) {
                loadMoreAlbums();
            }
        };

        observer.current = new IntersectionObserver(callback);
        if (observer.current && document.querySelector('.bottom-sentinel')) {
            observer.current.observe(document.querySelector('.bottom-sentinel')!);
        }

        return () => {
            if (currentObserver) {
                currentObserver.disconnect();
            }
        };
    }, [albums]);

    return (
        <div className="homepage">
            <Sidebar />
            <div className={`main-content ${isRightBarOpen || isQueueOpen ? 'main-content-right-open' : ''}`}>
                <div className="top-bar-container">
                    <TopBar isRightBarOpen={false} isQueueOpen={false} />
                </div>
                <div className="content">
                    <div className="browse-section">
                        <h2>All Music</h2>
                        <div className="album-grid">
                            {albums.map((album) => (
                                <div key={album.id} className="album-item">
                                    <img src={`data:image/jpeg;base64,${album.album_image}`} alt={album.album_name} />
                                    <div className="album-name">{album.album_name}</div>
                                </div>
                            ))}
                            {loading && (
                                <>
                                    <div className="album-skeleton"></div>
                                    <div className="album-skeleton"></div>
                                    <div className="album-skeleton"></div>
                                </>
                            )}
                        </div>
                        <div className="bottom-sentinel"></div>
                    </div>
                </div>
                <div className="bottom-bar-container">
                    <BottomBar />
                </div>
            </div>
            {isRightBarOpen && <RightBar />}
            {isQueueOpen && <Queue />}
        </div>
    );
};

export default BrowseAllMusic;
