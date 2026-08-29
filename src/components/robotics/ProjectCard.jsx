function ProjectCard({ project, onEdit, onDelete }) {
  return (
    <div className="robotics-card">
      {project.imageUrl && (
        <div className="robotics-card-image">
          <img src={project.imageUrl} alt={project.title} />
        </div>
      )}
      <div className="robotics-card-body">
        <div className="robotics-card-meta">
          <span className={`level-tag level-${project.level?.toLowerCase() || 'beginner'}`}>
            {project.level || 'Beginner'}
          </span>
          <span className="duration-tag">⏱ {project.duration}</span>
        </div>
        <h3 className="robotics-card-title">{project.title}</h3>
        <p className="robotics-card-desc">{project.description}</p>
        <div className="robotics-card-actions">
          <button className="btn-edit" onClick={() => onEdit(project)}>Edit</button>
          <button className="btn-delete" onClick={() => onDelete(project.id)}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default ProjectCard;
