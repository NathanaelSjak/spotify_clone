import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import BottomBar from "./BottomBar";
import RightBar from "./RightBar";
import Footer from "./Footer";
import useStore from "../useStore";
import "../styles/YourPostPage.css";

interface Album {
    id: number;
    name: string;
    type: string;
    year: number;
    img: string;
}

const YourPostPage: React.FC = () => {
    const { isRightBarOpen, isQueueOpen } = useStore();
    const [userDetails, setUserDetails] = useState<{ profileImage: string; bannerImage: string; name: string } | null>(null);
    const [discography, setDiscography] = useState<Album[]>([]);

    useEffect(() => {
        const fetchUserDetails = async () => {
            try {
                const response = await axios.get("http://localhost:8080/yourpost", { withCredentials: true });
                setUserDetails({
                    profileImage: `data:image/jpeg;base64,${response.data.profileImage || 'defaultProfileImageBase64'}`,
                    bannerImage: `data:image/jpeg;base64,${response.data.bannerImage || 'defaultBannerImageBase64'}`,
                    name: response.data.name,
                });
                setDiscography(response.data.albums);
            } catch (error) {
                console.error("Error fetching user details:", error);
            }
        };

        fetchUserDetails();
    }, []);

    if (!userDetails) {
        return <div>Loading...</div>;
    }

    return (
        <div className="your-post-page">
            <Sidebar />
            <div
                className={`main-content ${isRightBarOpen || isQueueOpen
                    ? "main-content-right-open"
                    : ""
                    }`}
            >
                <div className="top-bar-container">
                    <TopBar
                        isRightBarOpen={isRightBarOpen}
                        isQueueOpen={isQueueOpen}
                    />
                </div>
                <div
                    className="sigma-image"
                    style={{
                        backgroundImage: `url(${userDetails.bannerImage})`,
                    }}
                >
                    <h1>{userDetails.name}</h1>
                </div>
                <div className="content">
                    <div className="discography-section">
                        <h2>Discography</h2>
                        <div className="album-grid">
                            <Link to="/createalbum" className="create-album">
                                <div className="create-album-content">
                                    <span>+</span>
                                </div>
                            </Link>
                            {discography.map((album) => (
                                <Link
                                    to={`/album/${album.id}`}
                                    key={album.id}
                                    className="album-item"
                                >
                                    <img
                                        src={`data:image/jpeg;base64,${album.img}`}
                                        alt={album.name}
                                        className="album-image"
                                    />
                                    <p className="album-name">{album.name}</p>
                                    <p className="album-details">
                                        {album.type} - {album.year}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
            <div className="bottom-bar-container">
                <BottomBar />
            </div>
            {isRightBarOpen && <RightBar />}
        </div>
    );
};

export default YourPostPage;
