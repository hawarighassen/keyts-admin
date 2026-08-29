function ProjectPreview({ project }) {
  if (!project) return null;

  return (
    <div className="project-preview-card">
      {project.imageUrl && (
        <div className="preview-image">
          <img src={project.imageUrl} alt={project.title} />
        </div>
      )}
      <div className="preview-body">
        <div className="preview-meta">
          <span className={`level-tag level-${project.level?.toLowerCase() || 'beginner'}`}>
            {project.level || 'Beginner'}
          </span>
          <span className="duration-tag">⏱ {project.duration}</span>
          <span className={`status-tag status-${project.status}`}>
            {project.status === 'published' ? '✅ Published' : '📝 Draft'}
          </span>
        </div>
        <h3 className="preview-title">{project.title}</h3>
        <p className="preview-desc">{project.description}</p>

        {project.learningObjectives?.length > 0 && (
          <div className="preview-section">
            <h4>Learning Objectives</h4>
            <ul>{project.learningObjectives.map((o, i) => <li key={i}>{o}</li>)}</ul>
          </div>
        )}

        {project.requiredComponents?.length > 0 && (
          <div className="preview-section">
            <h4>Required Components</h4>
            <ul>{project.requiredComponents.map((c, i) => <li key={i}>{c}</li>)}</ul>
          </div>
        )}

        {project.skills?.length > 0 && (
          <div className="preview-section">
            <h4>Skills You'll Develop</h4>
            <ul>{project.skills.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>
        )}

        {project.codeUrl && (
          <a href={project.codeUrl} target="_blank" rel="noopener noreferrer" className="preview-link">
            Get Code & Resources →
          </a>
        )}
        {project.instructionsUrl && (
          <a href={project.instructionsUrl} target="_blank" rel="noopener noreferrer" className="preview-link">
            Download Instructions →
          </a>
        )}
      </div>
    </div>
  );
}

export default ProjectPreview;
