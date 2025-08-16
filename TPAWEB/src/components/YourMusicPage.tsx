// import React, { useState, useEffect } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import Sidebar from './Sidebar';
// import TopBar from './TopBar';
// import BottomBar from './BottomBar';
// import RightBar from './RightBar';
// import useStore from '../useStore';
// import '../styles/YourMusicPage.css';
// import Footer from './Footer';

// interface Album {
//     id: number;
//     name: string;
//     type: string;
//     image: string;
// }

// interface ArtistProfile {
//     bannerImage: string;
//     name: string;
//     discography: Album[];
// }

// const YourMusicPage: React.FC = () => {
//     const { isRightBarOpen, isQueueOpen } = useStore();
//     const [artistProfile, setArtistProfile] = useState<ArtistProfile | null>(null);
//     const navigate = useNavigate();

//     useEffect(() => {
//         const fetchArtistProfile = async () => {
//             try {
//                 const response = await axios.get('http://localhost:8080/artist/profile', { withCredentials: true });
//                 setArtistProfile(response.data);
//             } catch (error) {
//                 console.error('Error fetching artist profile:', error);
//             }
//         };

//         fetchArtistProfile();
//     }, []);

//     if (!artistProfile) {
//         return <div>Loading...</div>;
//     }

//     const handleCreateAlbumClick = () => {
//         navigate('/createalbum');
//     };

//     return (
//         <div className="artist-profile-page">
//             <Sidebar />
//             <div className={`main-content ${isRightBarOpen || isQueueOpen ? 'main-content-right-open' : ''}`}>
//                 <div className="top-bar-container">
//                     <TopBar isRightBarOpen={isRightBarOpen} isQueueOpen={isQueueOpen} />
//                 </div>
//                 <div className="banner-container">
//                     <img src={`data:image/jpeg;base64,${artistProfile.bannerImage}`} alt="Banner" className="banner-image" />
//                     <h1 className="artist-name">Hi, {artistProfile.name}</h1>
//                 </div>
//                 <div className="discography-section">
//                     <h2>Discography</h2>
//                     <div className="album-grid">
//                         {artistProfile.discography.map((album) => (
//                             <Link to={`/album/${album.id}`} key={album.id} className="album-item">
//                                 <img src={`data:image/jpeg;base64,${album.image}`} alt={album.name} />
//                                 <div className="album-info">
//                                     <p className="album-name">{album.name}</p>
//                                     <p className="album-type">{album.type}</p>
//                                 </div>
//                             </Link>
//                         ))}
//                         <div className="album-item create-album" onClick={handleCreateAlbumClick}>
//                             <div className="create-album-icon">+</div>
//                         </div>
//                     </div>
//                 </div>
//                 <Footer />
//             </div>
//             <div className="bottom-bar-container">
//                 <BottomBar />
//             </div>
//             {isRightBarOpen && <RightBar />}
//         </div>
//     );
// };

// export default YourMusicPage;
