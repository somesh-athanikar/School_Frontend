import { useEffect, useState } from 'react';
import api from '../Api/axios.js';
import toast from 'react-hot-toast';

const EMPTY = { name: '', email: '', mobile: '', subject: '' };

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [modal, setModal] = useState(false);
  const [editTeacher, setEditTeacher] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const fetch = async () => {
    try { const { data } = await api.get('/teachers'); setTeachers(data); }
    catch { toast.error('Failed to load teachers'); }
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEditTeacher(null); setForm(EMPTY); setModal(true); };
  const openEdit = (t) => { setEditTeacher(t); setForm({ name: t.name, email: t.email, mobile: t.mobile, subject: t.subject }); setModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      if (editTeacher) { await api.put(`/teachers/${editTeacher.id}`, form); toast.success('Teacher updated'); }
      else { await api.post('/teachers', form); toast.success('Teacher added'); }
      setModal(false); fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this teacher?')) return;
    try { await api.delete(`/teachers/${id}`); toast.success('Deleted'); fetch(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Teachers</h2>
        <button onClick={openAdd} className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 font-medium">+ Add Teacher</button>
      </div>
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>{['Employee ID', 'Name', 'Email', 'Mobile', 'Subject', 'Actions'].map(h => <th key={h} className="px-4 py-3 text-left">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {teachers.length === 0 ? <tr><td colSpan={6} className="text-center py-8 text-gray-400">No teachers found</td></tr>
              : teachers.map(t => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-indigo-600">{t.employeeId}</td>
                  <td className="px-4 py-3 font-medium">{t.name}</td>
                  <td className="px-4 py-3">{t.email}</td>
                  <td className="px-4 py-3">{t.mobile}</td>
                  <td className="px-4 py-3"><span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full text-xs">{t.subject}</span></td>
                  <td className="px-4 py-3 flex gap-2">
                    <button onClick={() => openEdit(t)} className="text-indigo-600 hover:underline">Edit</button>
                    <button onClick={() => handleDelete(t.id)} className="text-red-500 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h3 className="text-lg font-bold mb-5">{editTeacher ? 'Edit Teacher' : 'Add Teacher'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              {[['Name', 'name'], ['Email', 'email', 'email'], ['Mobile', 'mobile', 'tel'], ['Subject', 'subject']].map(([label, key, type='text']) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input type={type} required value={form[key]} onChange={e => setForm(p => ({...p, [key]: e.target.value}))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                </div>
              ))}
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