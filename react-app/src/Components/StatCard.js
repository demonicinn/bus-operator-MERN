import React from "react";

function StatCard({ title, value, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <h4>{title}</h4>
        {value && <p>{value}</p>}
      </div>
    </div>
  );
}

export default StatCard;