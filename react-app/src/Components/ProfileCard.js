import React from "react";

function ProfileCard({ user }) {
  const displayName = user ? `${user.firstName} ${user.lastName}` : 'User';
  const displayEmail = user ? user.email : 'user@example.com';
  
  return (
    <div className="profile-card">
      <img
        src="https://via.placeholder.com/70"
        alt="Profile"
        className="profile-avatar"
      />
      <div>
        <h3 className="profile-name">{displayName}</h3>
        <p className="profile-email">{displayEmail}</p>
        <span className="customer-badge">Customer</span>
      </div>
    </div>
  );
}

export default ProfileCard;