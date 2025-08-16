import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/EditProfile.css";
import Navbar from "./NavbarSettings";
import Footer from "./Footer";

const EditProfile: React.FC = () => {
    const navigate = useNavigate();
    const [userData, setUserData] = useState({
        id: "",
        email: "",
        gender: "",
        dob: "",
        country: "",
    });
    const [message, setMessage] = useState("");

    const fetchUserProfile = async () => {
        try {
            const response = await axios.get('http://localhost:8080/users/profile', {
                withCredentials: true,
            });
            setUserData(response.data);
        } catch (error) {
            console.error('Error fetching user profile:', error);
        }
    };

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setUserData((prevState) => ({
            ...prevState,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await axios.put('http://localhost:8080/users/profile', userData, {
                withCredentials: true,
            });
            setMessage(response.data.message);
        } catch (error) {
            console.error("Error updating profile:", error);
            setMessage("Failed to update profile.");
        }
    };

    return (
        <>
            <Navbar />
            <div className="edit-profile-page">
                <button
                    className="back-button"
                    onClick={() => navigate("/accountsetting")}
                >
                    Back
                </button>
                <h2>Edit Profile</h2>
                {message && <p className="success-message">{message}</p>}
                <form onSubmit={handleSubmit} className="edit-profile-form">
                    <div className="form-group">
                        <label htmlFor="id">ID Pengguna</label>
                        <input
                            type="text"
                            id="id"
                            name="id"
                            value={userData.id}
                            disabled
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={userData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="gender">Gender</label>
                        <select
                            id="gender"
                            name="gender"
                            value={userData.gender}
                            onChange={handleChange}
                            required
                        >
                            <option value="" disabled>Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="dob">Date of Birth</label>
                        <input
                            type="date"
                            id="dob"
                            name="dob"
                            value={userData.dob}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="country">Country</label>
                        <input
                            type="text"
                            id="country"
                            name="country"
                            value={userData.country}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <button type="submit" className="save-button">
                        Save Profile
                    </button>
                </form>
            </div>
            <Footer />
        </>
    );
};

export default EditProfile;
