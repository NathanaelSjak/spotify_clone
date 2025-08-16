import React from 'react';
import '../styles/Footer.css';

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="footer-section">
        <h4>Company</h4>
        <a href="https://www.spotify.com/us/about-us/contact/" target="_blank" rel="noopener noreferrer">About</a>
        <a href="https://www.spotifyjobs.com/" target="_blank" rel="noopener noreferrer">Jobs</a>
        <a href="https://newsroom.spotify.com/" target="_blank" rel="noopener noreferrer">For the Record</a>
      </div>
      <div className="footer-section">
        <h4>Communities</h4>
        <a href="https://artists.spotify.com/" target="_blank" rel="noopener noreferrer">For Artists</a>
        <a href="https://developer.spotify.com/" target="_blank" rel="noopener noreferrer">Developers</a>
        <a href="https://ads.spotify.com/" target="_blank" rel="noopener noreferrer">Advertising</a>
        <a href="https://investors.spotify.com/" target="_blank" rel="noopener noreferrer">Investors</a>
        <a href="https://spotifyforvendors.com/" target="_blank" rel="noopener noreferrer">Vendors</a>
      </div>
      <div className="footer-section">
        <h4>Useful Links</h4>
        <a href="https://support.spotify.com/" target="_blank" rel="noopener noreferrer">Support</a>
        <a href="https://www.spotify.com/us/download/" target="_blank" rel="noopener noreferrer">Free Mobile App</a>
      </div>
      <div className="footer-section">
        <h4>Spotify Plans</h4>
        <a href="https://www.spotify.com/us/premium/" target="_blank" rel="noopener noreferrer">Premium</a>
        <a href="https://www.spotify.com/us/premium/individual/" target="_blank" rel="noopener noreferrer">Individual</a>
        <a href="https://www.spotify.com/us/premium/duo/" target="_blank" rel="noopener noreferrer">Premium Duo</a>
        <a href="https://www.spotify.com/us/premium/family/" target="_blank" rel="noopener noreferrer">Premium Family</a>
        <a href="https://www.spotify.com/us/premium/student/" target="_blank" rel="noopener noreferrer">Premium Student</a>
        <a href="https://www.spotify.com/us/free/" target="_blank" rel="noopener noreferrer">Spotify Free</a>
      </div>
    </footer>
  );
};

export default Footer;
