import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "./NavbarSettings";
import Footer from "./Footer";
import "../styles/GetVerified.css";

interface User {
    Email: string;
    Role: string;
    VerifiedArtist: number;
    VerificationSubmitted: boolean;
}

const GetVerified: React.FC = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [artistDesc, setArtistDesc] = useState("");
    const [banner, setBanner] = useState<File | null>(null);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await axios.get("http://localhost:8080/user", {
                    withCredentials: true,
                });
                setUser(response.data.user);
            } catch (error) {
                console.error("Error fetching user data:", error);
                navigate('/login');
            }
        };

        fetchUser();
    }, [navigate]);

    const handleArtistDescChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setArtistDesc(e.target.value);
    };

    const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setBanner(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!banner || !artistDesc) {
            setMessage("Please complete all fields.");
            return;
        }

        const formData = new FormData();
        formData.append("banner", banner);
        formData.append("artistDesc", artistDesc);

        try {
            const response = await axios.post("http://localhost:8080/user/verify", formData, {
                withCredentials: true,
            });

            if (response.status === 200) {
                setUser((prevUser: any) => ({ ...prevUser, VerificationSubmitted: true }));
                setMessage("Verification request submitted successfully!");
            } else {
                setMessage(response.data.error);
                console.log(response.data);
            }
        } catch (error) {
            setMessage("An error occurred. Please try again.");
            console.error("Error submitting verification request:", error);
        }
    };

    if (!user) {
        return <div>Loading...</div>;
    }

    if (user.VerifiedArtist === 1) {
        return (
            <>
                <Navbar />
                <div className="get-verified-page">
                    <button className="back-button" onClick={() => navigate("/accountsetting")}>Back</button>
                    <h2>Get Verified</h2>
                    <p>You are already a verified artist.</p>
                </div>
                <Footer />
            </>
        );
    }

    if (user.VerificationSubmitted) {
        return (
            <>
                <Navbar />
                <div className="get-verified-page">
                    <button className="back-button" onClick={() => navigate("/accountsetting")}>Back</button>
                    <h2>Get Verified</h2>
                    <p>Your verification request is under review. Please wait for admin approval.</p>
                </div>
                <Footer />
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className="get-verified-page">
                <h2>Get Verified</h2>
                <form onSubmit={handleSubmit} className="get-verified-form">
                    <div className="current-role">
                        <label>Current Role:</label>
                        <span>{user.Role}</span>
                    </div>
                    <div className="form-group">
                        <label htmlFor="banner">Upload Banner Image</label>
                        <input type="file" id="banner" name="banner" onChange={handleBannerChange} />
                    </div>
                    <div className="form-group">
                        <label htmlFor="artistDesc">About You</label>
                        <textarea id="artistDesc" name="artistDesc" value={artistDesc} onChange={handleArtistDescChange} required />
                    </div>
                    {message && <p className="message">{message}</p>}
                    <div className="button-group">
                        <button type="button" className="cancel-button" onClick={() => navigate("/accountsetting")}>Back</button>
                        <button type="submit" className="verify-button">Get Verified</button>
                    </div>
                </form>
            </div>
            <Footer />
        </>
    );
};

export default GetVerified;
