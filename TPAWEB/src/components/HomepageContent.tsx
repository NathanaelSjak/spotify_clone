import React, { useState, useEffect, useRef } from 'react';
import Footer from './Footer';
import axios from 'axios';
import '../styles/Homepage.css';
import { Link } from 'react-router-dom';
import useStore from '../useStore';

// interface Track {
//     id: number;
//     name: string;
//     img: string;
// }

interface Album {
    id: number;
    name: string;
    img: string;
}


const HomepageContent: React.FC = () => {
    const { recentlyPlayedAlbums, recentlyPlayedTracks } = useStore();
    const [recommendations, setRecommendations] = useState<Album[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const observer = useRef<IntersectionObserver | null>(null);

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const response = await axios.get('http://localhost:8080/albums');
                const albums: Album[] = response.data.map((album: any) => ({
                    id: album.id,
                    name: album.album_name,
                    img: `data:image/jpeg;base64,${album.album_image}`,
                }));
                setRecommendations(albums);
            } catch (error) {
                console.error('Error fetching recommendations:', error);
            }
        };

        fetchRecommendations();
    }, []);

    const loadMoreRecommendations = () => {
        setLoading(true);
        setTimeout(() => {
            setRecommendations(prev => [
                ...prev,
                { id: prev.length + 1, name: `Recommendation ${prev.length + 1}`, img: '/AlbumTemp.png' },
                { id: prev.length + 2, name: `Recommendation ${prev.length + 2}`, img: '/AlbumTemp.png' },
                { id: prev.length + 3, name: `Recommendation ${prev.length + 3}`, img: '/AlbumTemp.png' },
            ]);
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
                loadMoreRecommendations();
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
    }, [recommendations]);

    return (
        <div className="main-content">
            <div className="gallery-section">
                <div className="section-header">
                    <h2>Gallery</h2>
                </div>
                <div className="album-grid gallery-grid">
                    {recentlyPlayedAlbums.slice(0, 8).map(album => (
                        <div key={album.id} className="album-item gallery-item">
                            <img src={album.img} alt={album.name} className="gallery-img" />
                            <div className="track-name">{album.name}</div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="recently-played-section">
                <div className="section-header">
                    <h2>Recently Played</h2>
                    <button className="show-more-button">Show more</button>
                </div>
                <div className="album-grid">
                    {recentlyPlayedTracks.slice(0, 8).map(track => (
                        <div key={track.id} className="album-item">
                            <img src={track.img} alt={track.name} />
                            <div className="track-name">{track.name}</div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="recommendation-section">
                <div className="section-header">
                    <h2>Recommendations</h2>
                </div>
                <div className="album-grid">
                    {recommendations.map(album => (
                        <Link to={`/album/${album.id}`} key={album.id} className="album-item">
                            <img src={album.img} alt={album.name} />
                            <div className="album-name">{album.name}</div>
                        </Link>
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

            <Footer />
        </div>
    );
};

export default HomepageContent;
