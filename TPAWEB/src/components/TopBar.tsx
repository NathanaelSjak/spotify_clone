import React, { useState, useEffect } from "react";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { useUser } from './UserContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import "../styles/TopBar.css";

const TopBar: React.FC<{ isRightBarOpen: boolean; isQueueOpen: boolean }> = ({
    isRightBarOpen,
    isQueueOpen,
}) => {
    const [showDropdown, setShowDropdown] = useState(false);
    const [profileImage, setProfileImage] = useState<string>('');
    const { logout } = useUser();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfilePicture = async () => {
            try {
                const response = await axios.get('http://localhost:8080/profile/picture', { withCredentials: true });
                setProfileImage(response.data.profileImage);
            } catch (error) {
                console.error('Error fetching profile picture:', error);
            }
        };

        fetchProfilePicture();
    }, []);

    const handleBackClick = () => {
        navigate(-1);
    };

    const handleForwardClick = () => {
        navigate(1);
    };

    const handleProfileClick = () => {
        setShowDropdown(!showDropdown);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div
            className={`top-bar ${isRightBarOpen || isQueueOpen ? "top-bar-right-open" : ""}`}
        >
            <div className="nav-buttons">
                <button onClick={handleBackClick}>
                    <IoIosArrowBack />
                </button>
                <button onClick={handleForwardClick}>
                    <IoIosArrowForward />
                </button>
            </div>
            <div className="profile-section">
                <img
                    src={profileImage ? `data:image/jpeg;base64,${profileImage}` : "/testpfp.jpg"}
                    alt="Profile"
                    className="profile-picture"
                    onClick={handleProfileClick}
                />
                {showDropdown && (
                    <div className="dropdown-menu">
                        <Link to="/profile" className="dropdown-link">
                            View Profile
                        </Link>
                        <Link to="/accountsetting" className="dropdown-link" target="_blank" rel="noopener noreferrer">
                            Account Settings
                        </Link>
                        <button onClick={handleLogout}>Logout</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TopBar;
