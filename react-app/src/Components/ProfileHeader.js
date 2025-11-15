


function ProfileHeader({ user }) {
  return (
    <a href="/profile">
        <span role="img" aria-label="profile">👤</span>
        <span className="welcome-text">{user.name}</span>
        {/* <img src="https://via.placeholder.com/40" alt="Profile" className="profile-img" /> */}
    </a>
  );
}

export default ProfileHeader;



