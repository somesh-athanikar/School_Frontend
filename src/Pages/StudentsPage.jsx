import { useEffect, useState } from 'react';
import api from '../Api/axios.js';
import toast from 'react-hot-toast';

const EMPTY = { firstName: '', lastName: '', class: '', section: '', parentName: '', parentMobile: '', address: '' };

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const fetchStudents = async (q = '') => {
    try {
      const { data } = await api.get('/students', { params: { search: q } });
      setStudents(data);
    } catch { toast.error('Failed to load students'); }
  };

  useEffect(() => { fetchStudents(); }, []);

  const openAdd = () => { setEditStudent(null); setForm(EMPTY); setModal(true); };
  const openEdit = (s) => {
    setEditStudent(s);
    setForm({ firstName: s.firstName, lastName: s.lastName, class: s.class, section: s.section,
      parentName: s.parentName, parentMobile: s.parentMobile, address: s.address });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editStudent) {
        await api.put(`/students/${editStudent.id}`, form);
        toast.success('Student updated');
      } else {
        await api.post('/students', form);
        toast.success('Student added');
      }
      setModal(false);
      fetchStudents(search);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this student?')) return;
    try {
      await api.delete(`/students/${id}`);
      toast.success('Student deleted');
      fetchStudents(search);
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Students</h2>
        <button onClick={openAdd} className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 font-medium">
          + Add Student
        </button>
      </div>
      <div className="mb-4">
        <input
          type="text" placeholder="Search by name or admission number…"
          className="w-full md:w-96 border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          value={search}
          onChange={e => { setSearch(e.target.value); fetchStudents(e.target.value); }}
        />
      </div>
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              {['Adm. No', 'Name', 'Class', 'Section', 'Parent', 'Mobile', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {students.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No students found</td></tr>
            ) : students.map(s => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-indigo-600">{s.admissionNumber}</td>
                <td className="px-4 py-3 font-medium">{s.firstName} {s.lastName}</td>
                <td className="px-4 py-3">{s.class}</td>
                <td className="px-4 py-3">{s.section}</td>
                <td className="px-4 py-3">{s.parentName}</td>
                <td className="px-4 py-3">{s.parentMobile}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => openEdit(s)} className="text-indigo-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(s.id)} className="text-red-500 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl">
            <h3 className="text-lg font-bold mb-5">{editStudent ? 'Edit Student' : 'Add Student'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="First Name" required value={form.firstName} onChange={v => setForm(p => ({...p, firstName: v}))} />
                <Field label="Last Name" required value={form.lastName} onChange={v => setForm(p => ({...p, lastName: v}))} />
                <Field label="Class" required value={form.class} onChange={v => setForm(p => ({...p, class: v}))} />
                <Field label="Section" required value={form.section} onChange={v => setForm(p => ({...p, section: v}))} />
                <Field label="Parent Name" required value={form.parentName} onChange={v => setForm(p => ({...p, parentName: v}))} />
                <Field label="Parent Mobile" required value={form.parentMobile} onChange={v => setForm(p => ({...p, parentMobile: v}))} />
              </div>
              <Field label="Address" required value={form.address} onChange={v => setForm(p => ({...p, address: v}))} />
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={loading} className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                  {loading ? 'Saving…' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, required, type = 'text' }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type} required={required} value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
      />
    </div>
  );
}