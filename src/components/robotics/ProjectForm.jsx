import { useState } from 'react';
import { createProject, updateProject } from '../../services/roboticsApi.js';

function ProjectForm({ project, onCancel, onSaved }) {
  const [form, setForm] = useState({
    title: project?.title || '',
    category: project?.category || 'cars',
    level: project?.level || 'Beginner',
    duration: project?.duration || '',
    description: project?.description || '',
    imageUrl: project?.imageUrl || '',
    learningObjectives: project?.learningObjectives?.length ? project.learningObjectives : [''],
    requiredComponents: project?.requiredComponents?.length ? project.requiredComponents : [''],
    skills: project?.skills?.length ? project.skills : [''],
    codeUrl: project?.codeUrl || '',
    instructionsUrl: project?.instructionsUrl || '',
    status: project?.status || 'published',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!project;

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        level: form.level,
        duration: form.duration.trim(),
        description: form.description.trim(),
        imageUrl: form.imageUrl?.trim() || undefined,
        codeUrl: form.codeUrl?.trim() || undefined,
        instructionsUrl: form.instructionsUrl?.trim() || undefined,
        status: form.status,
        learningObjectives: form.learningObjectives.filter(s => s && s.trim() !== ''),
        requiredComponents: form.requiredComponents.filter(s => s && s.trim() !== ''),
        skills: form.skills.filter(s => s && s.trim() !== ''),
      };

      if (isEditing) {
        await updateProject(project.id, payload);
      } else {
        await createProject(payload);
      }
      onSaved();
    } catch (err) {
      setError(err.message || (isEditing ? 'Update failed' : 'Create failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const addField = (field) => {
    setForm(prev => ({ ...prev, [field]: [...prev[field], ''] }));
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
      [field]: prev[field].map((item, i) => (i === index ? value : item)),
    }));
  };

  return (
    <div className="project-form-card">
      <h2>{isEditing ? 'Edit Project' : 'New Project'}</h2>
      {error && <div className="alert alert-error">{error}</div>}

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

        <div className="form-group">
          <label>Code URL</label>
          <input type="url" value={form.codeUrl} onChange={e => setForm({...form, codeUrl: e.target.value})} placeholder="https://github.com/..." />
        </div>

        <div className="form-group">
          <label>Instructions URL</label>
          <input type="url" value={form.instructionsUrl} onChange={e => setForm({...form, instructionsUrl: e.target.value})} placeholder="https://..." />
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
          <button type="button" className="btn-add-secondary" onClick={() => addField('learningObjectives')}>+ Add</button>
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
          <button type="button" className="btn-add-secondary" onClick={() => addField('requiredComponents')}>+ Add</button>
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
          <button type="button" className="btn-add-secondary" onClick={() => addField('skills')}>+ Add</button>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-add" disabled={submitting}>
            {submitting ? 'Saving...' : (isEditing ? 'Update Project' : 'Create Project')}
          </button>
          <button type="button" className="btn-cancel" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default ProjectForm;
