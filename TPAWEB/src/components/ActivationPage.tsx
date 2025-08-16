import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/ArtistVerificationPage.css";

const ArtistVerificationPage: React.FC = () => {
    const [verificationRequests, setVerificationRequests] = useState([
        { id: 1, username: "Artist1" },
        { id: 2, username: "Artist2" },
        { id: 3, username: "Artist3" },
    ]);

    const handleAccept = (userId: number) => {
        setVerificationRequests(
            verificationRequests.filter((request) => request.id !== userId)
        );
    };

    const handleReject = (userId: number) => {
        setVerificationRequests(
            verificationRequests.filter((request) => request.id !== userId)
        );
    };

    return (
        <div className="artist-verification-page">
            <nav className="navbar">
                <Link to="/homepage">
                    <img
                        src="/NJOTIFY.png"
                        alt="NJotify Logo"
                        className="logo"
                    />
                </Link>
            </nav>
            <div className="verification-requests-container">
                <h1>Artist Verification Requests</h1>
                <ul>
                    {verificationRequests.map((request) => (
                        <li key={request.id} className="request-item">
                            <Link
                                to={`/profile/${request.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {request.username}
                            </Link>
                            <div className="request-actions">
                                <button
                                    onClick={() => handleAccept(request.id)}
                                    className="accept-button"
                                >
                                    Accept
                                </button>
                                <button
                                    onClick={() => handleReject(request.id)}
                                    className="reject-button"
                                >
                                    Reject
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
            <footer className="footer">
                <div className="footer-links">
                    <a href="/legal">Legal</a>
                    <a href="/privacy">Privacy Center</a>
                    <a href="/cookies">Cookies</a>
                    <a href="/about">About</a>
                </div>
                <p>&copy; 2024 NJotify AB</p>
            </footer>
        </div>
    );
};

export default ArtistVerificationPage;
