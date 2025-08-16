import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import axios from "axios";
import "../styles/ArtistVerificationPage.css";

interface VerificationRequest {
    Id: number;
    Email: string;
    ProfilePicture: string;
    Status: string;
}

const ArtistVerificationPage: React.FC = () => {
    const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>([]);
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchVerificationRequests = async () => {
            try {
                const response = await axios.get("http://localhost:8080/admin/verification-requests", {
                    withCredentials: true,
                });
                console.log("Verification Requests:", response.data.users);
                setVerificationRequests(response.data.users);
            } catch (error) {
                console.error("Error fetching verification requests:", error);
                setMessage("Failed to load verification requests.");
                navigate("/login");
            }
        };

        fetchVerificationRequests();
    }, [navigate]);

    const handleAccept = async (userId: number) => {
        try {
            const response = await axios.post("http://localhost:8080/admin/verification-requests/accept", {
                userId,
            }, {
                withCredentials: true,
            });

            if (response.status === 200) {
                setVerificationRequests(verificationRequests.filter((request) => request.Id !== userId));
                setMessage("User verified successfully.");
            } else {
                setMessage("Failed to verify user.");
            }
        } catch (error) {
            console.error("Error accepting verification request:", error);
            setMessage("Failed to verify user.");
        }
    };

    const handleReject = async (userId: number) => {
        try {
            const response = await axios.post("http://localhost:8080/admin/verification-requests/reject", {
                userId,
            }, {
                withCredentials: true,
            });

            if (response.status === 200) {
                setVerificationRequests(verificationRequests.filter((request) => request.Id !== userId));
                setMessage("User verification request rejected.");
            } else {
                setMessage("Failed to reject user verification request.");
            }
        } catch (error) {
            console.error("Error rejecting verification request:", error);
            setMessage("Failed to reject user verification request.");
        }
    };

    return (
        <div className="artist-verification-page">
            <nav className="navbar">
                <Link to="/homepage">
                    <img src="/NJOTIFY.png" alt="NJotify Logo" className="logo" />
                </Link>
                <div className="navbar-links">
                    <Link to="/homepage" className="nav-link">Home</Link>
                    <Link to="/profile" className="nav-link">Profile</Link>
                </div>
            </nav>
            <div className="verification-requests-container">
                <h1>Artist Verification Requests</h1>
                {message && <p className="message">{message}</p>}
                <ul>
                    {verificationRequests.map((request) => (
                        <li key={request.Id} className="request-item">
                            <Link
                                to={`/profile/${request.Id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="request-username"
                            >
                                {request.Email}
                            </Link>
                            <div className="request-actions">
                                <button onClick={() => handleAccept(request.Id)} className="accept-button">
                                    <FaCheckCircle /> Accept
                                </button>
                                <button onClick={() => handleReject(request.Id)} className="reject-button">
                                    <FaTimesCircle /> Reject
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
