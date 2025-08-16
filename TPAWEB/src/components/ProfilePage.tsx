import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import BottomBar from './BottomBar';
import RightBar from './RightBar';
import useStore from '../useStore';
import '../styles/ProfilePage.css';

interface Playlist {
    id: number;
    name: string;
    img: string;
}

interface User {
    id: number;
    email: string;
    profileImage: string;
}

interface UserDetails {
    profileImage: string;
    name: string;
    playlistCount: number;
    publicPlaylists: Playlist[];
}

const ProfilePage: React.FC = () => {
    const { isRightBarOpen, isQueueOpen } = useStore();
    const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
    const [followers, setFollowers] = useState<User[]>([]);
    const [following, setFollowing] = useState<User[]>([]);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                const profileResponse = await axios.get('http://localhost:8080/profile', { withCredentials: true });
                setUserDetails(profileResponse.data);

                const followersResponse = await axios.get('http://localhost:8080/followers', { withCredentials: true });
                const transformedFollowers = followersResponse.data.map((follower: any) => ({
                    id: follower.Id,
                    email: follower.Email,
                    profileImage: follower.ProfilePicture || "defaultProfileImage.jpg",
                }));

                if (Array.isArray(transformedFollowers)) {
                    setFollowers(transformedFollowers);
                    console.log("Followers Data:", transformedFollowers);
                } else {
                    console.error("Followers data is not an array:", transformedFollowers);
                }

                const followingResponse = await axios.get('http://localhost:8080/following', { withCredentials: true });
                const transformedFollowing = followingResponse.data.map((following: any) => ({
                    id: following.Id,
                    email: following.Email,
                    profileImage: following.ProfilePicture || "defaultProfileImage.jpg",
                }));

                if (Array.isArray(transformedFollowing)) {
                    setFollowing(transformedFollowing);
                    console.log("Following Data:", transformedFollowing);
                } else {
                    console.error("Following data is not an array:", transformedFollowing);
                }

            } catch (error) {
                console.error('Error fetching profile details:', error);
            }
        };

        fetchUserProfile();
    }, []);

    if (!userDetails) {
        return <div>Loading...</div>;
    }

    const handleProfileImageClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const selectedFile = e.target.files[0];
            const formData = new FormData();
            formData.append('profile_picture', selectedFile);

            try {
                const response = await axios.post('http://localhost:8080/update-profile-picture', formData, {
                    withCredentials: true,
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                });

                if (response.status === 200) {
                    console.log('Profile picture updated successfully');
                    const profileResponse = await axios.get('http://localhost:8080/profile', { withCredentials: true });
                    setUserDetails(profileResponse.data);
                } else {
                    console.error('Failed to update profile picture');
                }
            } catch (error) {
                console.error('Error updating profile picture:', error);
            }
        }
    };

    const getProfileImageSrc = (profileImage: string) => {
        if (!profileImage || profileImage === "testpfp.jpg") {
            return "/testpfp.jpg";
        }
        return `data:image/jpeg;base64,${profileImage}`;
    };

    const getPlaylistImageSrc = (playlistId: number) => {
        return `http://localhost:8080/playlist/image/${playlistId}`;
    };

    return (
        <div className="profile-page">
            <Sidebar />
            <div className={`main-content ${isRightBarOpen || isQueueOpen ? 'main-content-right-open' : ''}`}>
                <div className="top-bar-container">
                    <TopBar isRightBarOpen={isRightBarOpen} isQueueOpen={isQueueOpen} />
                </div>
                <div className="content">
                    <div className="user-details">
                        <div
                            className="profile-image"
                            onClick={handleProfileImageClick}
                        >
                            <img src={getProfileImageSrc(userDetails.profileImage)} alt="Profile" />
                            <input
                                type="file"
                                ref={fileInputRef}
                                style={{ display: 'none' }}
                                onChange={handleFileChange}
                            />
                            <div className="edit-overlay">Edit</div>
                        </div>
                        <div className="profile-info">
                            <h1>{userDetails.name}</h1>
                            <p>{userDetails.playlistCount} Public Playlists • {following.length} Following • {followers.length} Followers</p>
                        </div>
                    </div>

                    <div className="public-playlist-section section">
                        <div className="section-header">
                            <h3>Public Playlists</h3>
                            <button className="show-more-button">Show more</button>
                        </div>
                        <div className="playlist-grid">
                            {userDetails.publicPlaylists.map((playlist: Playlist) => (
                                <Link to={`/playlist/${playlist.id}`} key={playlist.id} className="playlist-item">
                                    <img src={getPlaylistImageSrc(playlist.id)} alt={playlist.name} />
                                    <p className="playlist-title">{playlist.name}</p>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="following-section section">
                        <div className="section-header">
                            <h3>Following</h3>
                            <button className="show-more-button">Show more</button>
                        </div>
                        <div className="profile-grid">
                            {following.map((user) => (
                                <Link to={`/artist/${user.id}`} key={user.id} className="profile-item">
                                    <img src={getProfileImageSrc(user.profileImage)} alt={user.email || user.email} />
                                    <p className="profile-title">{user.email || user.email}</p>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="followers-section section">
                        <div className="section-header">
                            <h3>Followers</h3>
                            <button className="show-more-button">Show more</button>
                        </div>
                        <div className="profile-grid">
                            {followers.map((user) => (
                                <Link to={`/artist/${user.id}`} key={user.id} className="profile-item">
                                    <img src={getProfileImageSrc(user.profileImage)} alt={user.email || user.email} />
                                    <p className="profile-title">{user.email || user.email}</p>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="mutual-following-section section">
                        <div className="section-header">
                            <h3>Mutual Following</h3>
                            <button className="show-more-button">Show more</button>
                        </div>
                        <div className="profile-grid">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <div key={index} className="profile-item">
                                    <img src="/path/to/profile/image.jpg" alt="Profile" />
                                    <p className="profile-title">Profile {index + 1}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="bottom-bar-container">
                    <BottomBar />
                </div>
            </div>
            {isRightBarOpen && <RightBar />}
        </div>
    );
};

export default ProfilePage;
