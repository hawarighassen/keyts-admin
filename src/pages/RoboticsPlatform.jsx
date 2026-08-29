import { useState, useEffect } from 'react';
import { getProjects, getProject, createProject, updateProject, deleteProject, updateProjectStatus } from '../services/roboticsApi.js';

function RoboticsPlatform() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    category: 'cars',
    level: 'Beginner',
    duration: '',
    description: '',
    imageUrl: '',
    learningObjectives: [''],
    requiredComponents: [''],
    skills: [''],
    codeUrl: '',
    instructionsUrl: '',
    status: 'published',
  });

  const categories = [
    { id: "cars", name: "Cars", emoji: "🚗" },
    { id: "truck", name: "Truck", emoji: "🚛" },
    { id: "racer", name: "Racer", emoji: "🏎️" },
    { id: "drone", name: "Drone", emoji: "🛸" },
    { id: "plane", name: "Plane", emoji: "✈️" },
    { id: "arm", name: "Robotic Arm", emoji: "🦾" },
    { id: "house", name: "Smart House", emoji: "🏠" },
    { id: "engineering", name: "Engineering", emoji: "⚙️" },
  ];

  // Load projects on mount
  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getProjects();
      setProjects(data);
    } catch (err) {
      setError(err.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        learningObjectives: form.learningObjectives.filter(s => s && s.trim() !== ''),
        requiredComponents: form.requiredComponents.filter(s => s && s.trim() !== ''),
        skills: form.skills.filter(s => s && s.trim() !== ''),
      };

      if (editingId) {
        await updateProject(editingId, payload);
      } else {
        await createProject(payload);
      }
      setShowForm(false);
      setEditingId(null);
      resetForm();
      loadProjects();
    } catch (err) {
      setError(err.message || 'Operation failed');
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      await deleteProject(id);
      loadProjects();
    } catch (err) {
      setError(err.message || 'Delete failed');
    }
  };

  const handleStatusToggle = async (project) => {
    const newStatus = project.status === 'published' ? 'draft' : 'published';
    try {
      await updateProjectStatus(project.id, newStatus);
      loadProjects();
    } catch (err) {
      setError(err.message || 'Status update failed');
    }
  };

  const openEdit = (project) => {
    setEditingId(project.id);
    setForm({
      title: project.title,
      category: project.category || 'cars',
      level: project.level || 'Beginner',
      duration: project.duration,
      description: project.description,
      imageUrl: project.imageUrl || '',
      learningObjectives: project.learningObjectives?.length ? project.learningObjectives : [''],
      requiredComponents: project.requiredComponents?.length ? project.requiredComponents : [''],
      skills: project.skills?.length ? project.skills : [''],
      codeUrl: project.codeUrl || '',
      instructionsUrl: project.instructionsUrl || '',
      status: project.status || 'published',
    });
    setShowForm(true);
  };

  const openNew = () => {
    setEditingId(null);
    resetForm();
    setShowForm(true);
  };

  const resetForm = () => {
    setForm({
      title: '',
      category: 'cars',
      level: 'Beginner',
      duration: '',
      description: '',
      imageUrl: '',
      learningObjectives: [''],
      requiredComponents: [''],
      skills: [''],
      codeUrl: '',
      instructionsUrl: '',
      status: 'published',
    });
    setError('');
  };

  const addField = (field) => {
    setForm(prev => ({
      ...prev,
      [field]: [...prev[field], ''],
    }));
  };

  const removeField = (field, index) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const updateField = (field, index, value) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item),
    }));
  };

  if (loading) return <div className="loading">Loading robotics projects...</div>;
  if (error && !projects.length) return <div className="alert alert-error">{error}</div>;

  return (
    <div className="robotics-platform-page">
      <div className="page-header">
        <h1>Robotics Platform</h1>
        <p>Manage robotics projects — create, edit, publish, and delete.</p>
        <button className="btn-add" onClick={openNew}>+ Add New Project</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && (
        <div className="project-form-card">
          <h2>{editingId ? 'Edit Project' : 'New Project'}</h2>
          <form onSubmit={handleSubmit} className="project-form">
            <div className="form-row">
              <div className="form-group">
                <label>Title *</label>
                <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Level *</label>
                <select value={form.level} onChange={e => setForm({...form, level: e.target.value})}>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div className="form-group">
                <label>Duration *</label>
                <input type="text" value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} placeholder="e.g. 3-5 hours" required />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div className="form-group">
                <label>Image URL</label>
                <input type="url" value={form.imageUrl} onChange={e => setForm({...form, imageUrl: e.target.value})} placeholder="https://..." />
              </div>
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} required />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Code URL</label>
                <input type="url" value={form.codeUrl} onChange={e => setForm({...form, codeUrl: e.target.value})} placeholder="https://github.com/..." />
              </div>
              <div className="form-group">
                <label>Instructions URL</label>
                <input type="url" value={form.instructionsUrl} onChange={e => setForm({...form, instructionsUrl: e.target.value})} placeholder="https://..." />
              </div>
            </div>

            {/* Learning Objectives */}
            <div className="form-group">
              <label>Learning Objectives</label>
              {form.learningObjectives.map((item, i) => (
                <div key={i} className="array-field">
                  <input type="text" value={item} onChange={e => updateField('learningObjectives', i, e.target.value)} placeholder="e.g. Control theory" />
                  {form.learningObjectives.length > 1 && (
                    <button type="button" className="btn-remove" onClick={() => removeField('learningObjectives', i)}>×</button>
                  )}
                </div>
              ))}
              <button type="button" className="btn-add-secondary" onClick={() => addField('learningObjectives')}>+ Add Objective</button>
            </div>

            {/* Required Components */}
            <div className="form-group">
              <label>Required Components</label>
              {form.requiredComponents.map((item, i) => (
                <div key={i} className="array-field">
                  <input type="text" value={item} onChange={e => updateField('requiredComponents', i, e.target.value)} placeholder="e.g. Racing motors" />
                  {form.requiredComponents.length > 1 && (
                    <button type="button" className="btn-remove" onClick={() => removeField('requiredComponents', i)}>×</button>
                  )}
                </div>
              ))}
              <button type="button" className="btn-add-secondary" onClick={() => addField('requiredComponents')}>+ Add Component</button>
            </div>

            {/* Skills */}
            <div className="form-group">
              <label>Skills You'll Develop</label>
              {form.skills.map((item, i) => (
                <div key={i} className="array-field">
                  <input type="text" value={item} onChange={e => updateField('skills', i, e.target.value)} placeholder="e.g. PID Control" />
                  {form.skills.length > 1 && (
                    <button type="button" className="btn-remove" onClick={() => removeField('skills', i)}>×</button>
                  )}
                </div>
              ))}
              <button type="button" className="btn-add-secondary" onClick={() => addField('skills')}>+ Add Skill</button>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-add">{editingId ? 'Update Project' : 'Create Project'}</button>
              <button type="button" className="btn-cancel" onClick={() => { setShowForm(false); setEditingId(null); resetForm(); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Projects Grid */}
      {!loading && projects.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🤖</div>
          <h3>No robotics projects yet</h3>
          <p>Create your first robotics project to get started.</p>
          <button className="btn-add" onClick={openNew}>+ Add Project</button>
        </div>
      )}

      {projects.length > 0 && (
        <div className="projects-grid">
          {projects.map(project => {
            const catInfo = categories.find(c => c.id === project.category) || { name: project.category || 'Cars', emoji: '🤖' };
            const learningObjs = (project.learningObjectives || []).filter(s => s && s.trim());
            const components = (project.requiredComponents || []).filter(s => s && s.trim());
            const skills = (project.skills || []).filter(s => s && s.trim());

            return (
              <div key={project.id} className="project-card">
                {project.imageUrl && <img src={project.imageUrl} alt={project.title} className="project-image" />}
                <div className="project-body">
                  <div className="project-header-row">
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <span className={`level-badge level-${(project.level || 'beginner').toLowerCase()}`}>{project.level || 'Beginner'}</span>
                      <span style={{ fontSize: '12px', background: '#f0f0f4', padding: '3px 8px', borderRadius: '6px', fontWeight: '600' }}>
                        {catInfo.emoji} {catInfo.name}
                      </span>
                    </div>
                    <span className="duration-badge">⏱ {project.duration}</span>
                  </div>

                  <h3>{project.title}</h3>
                  <p>{project.description}</p>

                  {learningObjs.length > 0 && (
                    <div className="project-section">
                      <h4>Learning Objectives</h4>
                      <ul>{learningObjs.map((o, i) => <li key={i}>{o}</li>)}</ul>
                    </div>
                  )}

                  {components.length > 0 && (
                    <div className="project-section">
                      <h4>Required Components</h4>
                      <ul>{components.map((c, i) => <li key={i}>{c}</li>)}</ul>
                    </div>
                  )}

                  {skills.length > 0 && (
                    <div className="project-section">
                      <h4>Skills You'll Develop</h4>
                      <ul>{skills.map((s, i) => <li key={i}>{s}</li>)}</ul>
                    </div>
                  )}

                  <div className="project-actions">
                    <button className="btn-edit" onClick={() => openEdit(project)}>Edit</button>
                    <button className="btn-delete" onClick={(e) => handleDelete(project.id, e)}>Delete</button>
                    <button className={`btn-status ${project.status === 'published' ? 'btn-unpublish' : 'btn-publish'}`} onClick={() => handleStatusToggle(project)}>
                      {project.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                  </div>

                  {project.codeUrl && (
                    <a href={project.codeUrl} target="_blank" rel="noopener noreferrer" className="btn-code">Get Code & Resources →</a>
                  )}
                  {project.instructionsUrl && (
                    <a href={project.instructionsUrl} target="_blank" rel="noopener noreferrer" className="btn-instructions">Download Instructions →</a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default RoboticsPlatform;
