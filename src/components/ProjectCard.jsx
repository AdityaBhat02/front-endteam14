import React from 'react';
import '../styles/ProjectCard.css';

const ProjectCard = ({ project, isSelected, onSelect }) => {
  const occupancyRate = ((project.totalPlots - project.availablePlots) / project.totalPlots * 100).toFixed(0);

  return (
    <div className={`project-card ${isSelected ? 'selected' : ''}`} onClick={onSelect}>
      <div className="project-card-image">
        <img src={project.image} alt={project.name} />
        <span className={`status-badge status-${project.status.toLowerCase()}`}>
          {project.status}
        </span>
      </div>

      <div className="project-card-content">
        <h3>{project.name}</h3>
        <p className="location">📍 {project.location}</p>

        <div className="project-card-stats">
          <div className="stat">
            <span className="stat-label">Total Plots</span>
            <span className="stat-value">{project.totalPlots}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Available</span>
            <span className="stat-value available">{project.availablePlots}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Occupancy</span>
            <span className="stat-value">{occupancyRate}%</span>
          </div>
        </div>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${occupancyRate}%` }}
          ></div>
        </div>

        <p className="rera">RERA: <strong>{project.reraStatus}</strong></p>
      </div>
    </div>
  );
};

export default ProjectCard;
