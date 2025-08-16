import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/NotificationSettings.css";
import Navbar from "./NavbarSettings";
import Footer from "./Footer";
import { FaEnvelope, FaBell } from "react-icons/fa";

type NotificationType = {
    email: boolean;
    push: boolean;
};

type Notifications = {
    music: NotificationType;
    podcasts: NotificationType;
    followers: NotificationType;
};

const NotificationSettings: React.FC = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState({
        isLoggedIn: true,
        notifications: {
            music: { email: false, push: true },
            podcasts: { email: false, push: false },
            followers: { email: false, push: false },
        },
    });
    const [message, setMessage] = useState("");

    useEffect(() => {
        setUser({
            isLoggedIn: true,
            notifications: {
                music: { email: false, push: true },
                podcasts: { email: false, push: false },
                followers: { email: false, push: false },
            },
        });
    }, []);

    const handleNotificationChange =
        (category: keyof Notifications, type: keyof NotificationType) =>
            (e: React.ChangeEvent<HTMLInputElement>) => {
                setUser((prevUser) => ({
                    ...prevUser,
                    notifications: {
                        ...prevUser.notifications,
                        [category]: {
                            ...prevUser.notifications[category],
                            [type]: e.target.checked,
                        },
                    },
                }));
            };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Simulate saving preferences
        setMessage("Notification preferences updated successfully!");
    };

    if (!user.isLoggedIn) {
        return <p>You must be logged in to view this page.</p>;
    }

    return (
        <>
            <Navbar />
            <div className="notification-settings-page">
                <button
                    className="back-button"
                    onClick={() => navigate("/accountsetting")}
                >
                    Back
                </button>
                <h2>Notification Settings</h2>
                <p>
                    Pick the notifications you want to get via push or email.
                    These preferences only apply to push and email.
                </p>
                <form
                    onSubmit={handleSubmit}
                    className="notification-settings-form"
                >
                    <div className="notification-category">
                        <label>Music & Artist Recommendations</label>
                        <span>
                            Update from music and new releases from artists you
                            follow
                        </span>
                        <div className="checkbox-group">
                            <label>
                                <FaEnvelope className="icon" />
                                <input
                                    type="checkbox"
                                    checked={user.notifications.music.email}
                                    onChange={handleNotificationChange(
                                        "music",
                                        "email"
                                    )}
                                />
                                Email
                            </label>
                            <label>
                                <FaBell className="icon" />
                                <input
                                    type="checkbox"
                                    checked={user.notifications.music.push}
                                    onChange={handleNotificationChange(
                                        "music",
                                        "push"
                                    )}
                                />
                                Push
                            </label>
                        </div>
                    </div>
                    <div className="notification-category">
                        <label>Podcasts Recommendations</label>
                        <span>
                            Update from podcasts and new releases from artists
                            you follow
                        </span>
                        <div className="checkbox-group">
                            <label>
                                <FaEnvelope className="icon" />
                                <input
                                    type="checkbox"
                                    checked={user.notifications.podcasts.email}
                                    onChange={handleNotificationChange(
                                        "podcasts",
                                        "email"
                                    )}
                                />
                                Email
                            </label>
                            <label>
                                <FaBell className="icon" />
                                <input
                                    type="checkbox"
                                    checked={user.notifications.podcasts.push}
                                    onChange={handleNotificationChange(
                                        "podcasts",
                                        "push"
                                    )}
                                />
                                Push
                            </label>
                        </div>
                    </div>
                    <div className="notification-category">
                        <label>Followers</label>
                        <span>Update from new followers</span>
                        <div className="checkbox-group">
                            <label>
                                <FaEnvelope className="icon" />
                                <input
                                    type="checkbox"
                                    checked={user.notifications.followers.email}
                                    onChange={handleNotificationChange(
                                        "followers",
                                        "email"
                                    )}
                                />
                                Email
                            </label>
                            <label>
                                <FaBell className="icon" />
                                <input
                                    type="checkbox"
                                    checked={user.notifications.followers.push}
                                    onChange={handleNotificationChange(
                                        "followers",
                                        "push"
                                    )}
                                />
                                Push
                            </label>
                        </div>
                    </div>
                    {message && <p className="message">{message}</p>}
                    <div className="button-group">
                        <button
                            type="button"
                            className="cancel-button"
                            onClick={() => navigate("/homepage")}
                        >
                            Cancel
                        </button>
                        <button type="submit" className="save-button">
                            Save Preferences
                        </button>
                    </div>
                </form>
            </div>
            <Footer />
        </>
    );
};

export default NotificationSettings;
