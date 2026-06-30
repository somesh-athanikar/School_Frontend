import { useEffect, useState } from 'react';
import api from '../Api/axios.js';
import toast from 'react-hot-toast';

const EMPTY = { title: '', description: '', subject: '', class: '', dueDate: '', teacherId: '' };

export default function HomeworkPage() {
  const [homework, setHomework] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [modal, setModal] = useState(false);
  const [editHw, setEditHw] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAll = async () => {
    try {
      const [hwRes, tRes] = await Promise.all([api.get('/homework'), api.get('/teachers')]);
      setHomework(hwRes.data); setTeachers(tRes.data);
    } catch { toast.error('Failed to load data'); }
  };
  useEffect(() => { fetchAll(); }, []);

  const openAdd = () => { setEditHw(null); setForm(EMPTY); setFiles([]); setModal(true); };
  const openEdit = (hw) => {
    setEditHw(hw);
    setForm({ title: hw.title, description: hw.description, subject: hw.subject,
      class: hw.class, dueDate: hw.dueDate?.split('T')[0], teacherId: hw.teacherId });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      if (editHw) {
        await api.put(`/homework/${editHw.id}`, form);
        toast.success('Homework updated');
      } else {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        files.forEach(f => fd.append('attachments', f));
        await api.post('/homework', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Homework created');
      }
      setModal(false); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  const handlePublish = async (id) => {
    try { await api.patch(`/homework/${id}/publish`); toast.success('Published!'); fetchAll(); }
    catch { toast.error('Publish failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this homework?')) return;
    try { await api.delete(`/homework/${id}`); toast.success('Deleted'); fetchAll(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Homework</h2>
        <button onClick={openAdd} className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 font-medium">+ Create Homework</button>
      </div>
      <div className="grid gap-4">
        {homework.length === 0 && <div className="text-center py-12 text-gray-400 bg-white rounded-2xl">No homework yet</div>}
        {homework.map(hw => (
          <div key={hw.id} className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900">{hw.title}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${hw.published ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {hw.published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <p className="text-gray-500 text-sm">{hw.description}</p>
                <div className="flex gap-3 mt-2 text-xs text-gray-400">
                  <span>📚 {hw.subject}</span>
                  <span>🎓 Class {hw.class}</span>
                  <span>📅 Due: {new Date(hw.dueDate).toLocaleDateString()}</span>
                  {hw.attachments?.length > 0 && <span>📎 {hw.attachments.length} file(s)</span>}
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                {!hw.published && (
                  <button onClick={() => handlePublish(hw.id)} className="text-green-600 hover:underline text-sm">Publish</button>
                )}
                <button onClick={() => openEdit(hw)} className="text-indigo-600 hover:underline text-sm">Edit</button>
                <button onClick={() => handleDelete(hw.id)} className="text-red-500 hover:underline text-sm">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-5">{editHw ? 'Edit Homework' : 'Create Homework'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              {[['Title', 'title'], ['Subject', 'subject'], ['Class', 'class']].map(([label, key]) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input required value={form[key]} onChange={e => setForm(p => ({...p, [key]: e.target.value}))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea required rows={3} value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input type="date" required value={form.dueDate} onChange={e => setForm(p => ({...p, dueDate: e.target.value}))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teacher</label>
                <select required value={form.teacherId} onChange={e => setForm(p => ({...p, teacherId: e.target.value}))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                  <option value="">Select teacher</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.name} – {t.subject}</option>)}
                </select>
              </div>
              {!editHw && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Attachments (PDF, Image, Video — max 20MB each)</label>
                  <input type="file" multiple accept=".pdf,image/*,video/*"
                    onChange={e => setFiles([...e.target.files])}
                    className="w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
                  {files.length > 0 && <p className="text-xs text-gray-400 mt-1">{files.length} file(s) selected</p>}
                </div>
              )}
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={loading} className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">{loading ? 'Saving…' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}