import { useState, useEffect } from 'react';
import { fetchCategories, createCategory, deleteCategory } from '../api.js';

function PlatformCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: '', slug: '', description: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await fetchCategories();
      setCategories(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setAdding(true);
    try {
      const newCat = await createCategory(form);
      setCategories([...categories, newCat]);
      setSuccess(`Category "${newCat.name}" created`);
      setForm({ name: '', slug: '', description: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    try {
      await deleteCategory(id);
      setCategories(categories.filter((c) => c.id !== id));
      setSuccess('Category deleted');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="platform-page">
      <div className="page-header">
        <h1>Platform Categories</h1>
        <p>Manage robotics platform categories</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="platform-layout">
        {/* Form */}
        <section className="add-category-card">
          <h3>Add Category</h3>
          <form onSubmit={handleSubmit} className="category-form">
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                placeholder="Robotic Arm"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Slug * (URL-friendly)</label>
              <input
                type="text"
                placeholder="robotic-arm"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                placeholder="Describe this category..."
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <button type="submit" disabled={adding} className="btn-add">
              {adding ? 'Creating...' : 'Create Category'}
            </button>
          </form>
        </section>

        {/* List */}
        <section className="categories-list-card">
          <h3>All Categories ({categories.length})</h3>
          {loading && !categories.length ? (
            <div className="loading">Loading...</div>
          ) : (
            <table className="platform-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Slug</th>
                  <th>Projects</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td>{cat.name}</td>
                    <td className="slug-cell">/{cat.slug}</td>
                    <td>{cat._count?.projects ?? 0}</td>
                    <td>
                      <button
                        className="btn-action btn-delete"
                        onClick={() => handleDelete(cat.id, cat.name)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}

export default PlatformCategories;
