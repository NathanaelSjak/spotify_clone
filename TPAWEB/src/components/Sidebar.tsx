import React, { useRef, useState, useEffect } from "react";
import { IoHomeSharp } from "react-icons/io5";
import { FaSearch, FaPlus } from "react-icons/fa";
import { BiLibrary } from "react-icons/bi";
import { GiLoveSong } from "react-icons/gi";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/Sidebar.css";

interface Playlist {
    id: number;
    title: string;
    description: string;
    playlist_image: string;
    creator: string;
}

const Sidebar = () => {
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [newPlaylistDescription, setNewPlaylistDescription] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newPlaylistTitle, setNewPlaylistTitle] = useState("");
    const [playlistImage, setPlaylistImage] = useState<File | null>(null);
    const filterRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserPlaylists = async () => {
            try {
                const response = await axios.get("http://localhost:8080/user/playlists", {
                    withCredentials: true,
                });
                setPlaylists(response.data);
            } catch (error) {
                console.error("Error fetching playlists:", error);
            }
        };

        fetchUserPlaylists();
    }, []);

    const handleAddPlaylist = () => {
        setIsModalOpen(true);
    };

    const handlePlaylistClick = (playlistId: number) => {
        navigate(`/playlist/${playlistId}`);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setNewPlaylistTitle("");
        setNewPlaylistDescription("");
        setPlaylistImage(null);
    };

    const handleSavePlaylist = async () => {
        if (!newPlaylistTitle || !newPlaylistDescription || !playlistImage) {
            console.log("All fields are required");
            return;
        }

        const formData = new FormData();
        formData.append("title", newPlaylistTitle);
        formData.append("description", newPlaylistDescription);
        formData.append("playlist_image", playlistImage);

        try {
            const response = await axios.post("http://localhost:8080/createplaylist", formData, {
                withCredentials: true,
            });

            if (response.status === 200) {
                console.log("Playlist created successfully");
                handleCloseModal();
                // Refresh playlists
                const userPlaylists = await axios.get("http://localhost:8080/user/playlists", {
                    withCredentials: true,
                });
                setPlaylists(userPlaylists.data);
            } else {
                console.log("Failed to create playlist");
            }
        } catch (error) {
            console.error("Error creating playlist:", error);
        }
    };

    const handlePlaylistImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setPlaylistImage(e.target.files[0]);
        }
    };

    const scrollLeft = () => {
        if (filterRef.current) {
            filterRef.current.scrollBy({ left: -150, behavior: "smooth" });
        }
    };

    const scrollRight = () => {
        if (filterRef.current) {
            filterRef.current.scrollBy({ left: 150, behavior: "smooth" });
        }
    };

    return (
        <div className="sidebar">
            <div className="navigation">
                <a href="/homepage" className="nav-link">
                    <IoHomeSharp />
                    Home
                </a>
                <a href="/search" className="nav-link">
                    <FaSearch />
                    Search
                </a>
                <a href="/yourpost" className="nav-link">
                    <GiLoveSong />
                    Your Music
                </a>
            </div>
            <div className="library">
                <div className="library-header">
                    <h2>
                        <BiLibrary />
                        Your Library
                    </h2>
                    <button onClick={handleAddPlaylist} className="add-button">
                        <FaPlus />
                    </button>
                </div>
                <div className="library-filters-container">
                    <button className="arrow-button left" onClick={scrollLeft}>
                        <IoIosArrowBack />
                    </button>
                    <div className="library-filters" ref={filterRef}>
                        <button className="filter-button">Playlists</button>
                        <button className="filter-button">Artists</button>
                        <button className="filter-button">Albums</button>
                        <button className="filter-button">Podcasts & Shows</button>
                    </div>
                    <button className="arrow-button right" onClick={scrollRight}>
                        <IoIosArrowForward />
                    </button>
                </div>
                <div className="skibidi">
                    {playlists.map((playlist) => (
                        <div
                            key={playlist.id}
                            className="skibidi-item"
                            onClick={() => handlePlaylistClick(playlist.id)}
                        >
                            <img
                                src={`data:image/jpeg;base64,${playlist.playlist_image}`}
                                alt={playlist.title}
                                className="sidebar-skibidi-image"
                            />
                            <div className="skibidi-details">
                                <p className="skibidi-title">{playlist.title}</p>
                                <p className="skibidi-creator">{playlist.creator}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            {isModalOpen && (
                <div className="modal">
                    <div className="modal-content-skibidi">
                        <span className="close-button" onClick={handleCloseModal}>
                            &times;
                        </span>
                        <h2>Add New Playlist</h2>
                        <div className="form-group">
                            <label className="upload-label">
                                <input type="file" className="upload-input" onChange={handlePlaylistImageChange} />
                                <div className="upload-placeholder">
                                    <img
                                        className="upload-image"
                                        src="/AlbumTemp.png"
                                        alt="Upload"
                                    />
                                </div>
                            </label>
                            <div className="form-fields">
                                <input
                                    type="text"
                                    placeholder="Playlist Title"
                                    value={newPlaylistTitle}
                                    onChange={(e) => setNewPlaylistTitle(e.target.value)}
                                />
                            </div>
                            <div className="form-fields">
                                <textarea
                                    placeholder="Playlist Description"
                                    value={newPlaylistDescription}
                                    onChange={(e) => setNewPlaylistDescription(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button onClick={handleCloseModal}>Cancel</button>
                            <button onClick={handleSavePlaylist}>
                                Post Music
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Sidebar;
