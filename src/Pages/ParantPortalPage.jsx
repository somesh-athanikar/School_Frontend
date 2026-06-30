import { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function ParentPortalPage() {
  const [homework, setHomework] = useState([]);
  const [search, setSearch] = useState('');
  const [cls, setCls] = useState('');
  const [subject, setSubject] = useState('');
  const [selected, setSelected] = useState(null);

  const fetch = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/homework/public', {
        params: { search, class: cls, subject },
      });
      setHomework(data);
    } catch { toast.error('Failed to load homework'); }
  };
  useEffect(() => { fetch(); }, [search, cls, subject]);

  const getPreviewUrl = (att) => `http://localhost:5000/uploads/${att.filename}`;

  const renderPreview = (att) => {
    if (att.mimeType === 'application/pdf')
      return <iframe src={getPreviewUrl(att)} className="w-full h-96 rounded-lg border" title={att.originalName} />;
    if (att.mimeType.startsWith('image/'))
      return <img src={getPreviewUrl(att)} alt={att.originalName} className="max-w-full rounded-lg" />;
    if (att.mimeType.startsWith('video/'))
      return <video src={getPreviewUrl(att)} controls className="w-full rounded-lg" controlsList="nodownload" />;
    return <p className="text-gray-500">Preview not available</p>;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-indigo-900 text-white px-6 py-5">
        <h1 className="text-xl font-bold">🏫 SchoolMS — Parent Portal</h1>
        <p className="text-indigo-300 text-sm">View homework assigned by teachers</p>
      </header>
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex flex-wrap gap-3 mb-6">
          <input placeholder="Search homework…" value={search} onChange={e => setSearch(e.target.value)}
            className="flex-1 min-w-48 border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          <input placeholder="Filter by class" value={cls} onChange={e => setCls(e.target.value)}
            className="w-36 border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          <input placeholder="Filter by subject" value={subject} onChange={e => setSubject(e.target.value)}
            className="w-40 border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
        <div className="grid gap-4">
          {homework.length === 0 && <div className="text-center py-12 text-gray-400 bg-white rounded-2xl">No homework found</div>}
          {homework.map(hw => (
            <div key={hw.id} className="bg-white rounded-2xl p-5 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelected(hw)}>
              <h3 className="font-semibold text-gray-900">{hw.title}</h3>
              <p className="text-gray-500 text-sm mt-1">{hw.description}</p>
              <div className="flex gap-3 mt-3 text-xs text-gray-400">
                <span>📚 {hw.subject}</span>
                <span>🎓 Class {hw.class}</span>
                <span>📅 Due: {new Date(hw.dueDate).toLocaleDateString()}</span>
                <span>👨‍🏫 {hw.teacher?.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-bold">{selected.title}</h3>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
            </div>
            <p className="text-gray-600 mb-4">{selected.description}</p>
            <div className="flex gap-4 text-sm text-gray-500 mb-5">
              <span>Subject: <strong>{selected.subject}</strong></span>
              <span>Class: <strong>{selected.class}</strong></span>
              <span>Due: <strong>{new Date(selected.dueDate).toLocaleDateString()}</strong></span>
            </div>
            {selected.attachments?.length > 0 && (
              <div className="space-y-4">
                <h4 className="font-medium text-gray-700">Attachments</h4>
                {selected.attachments.map(att => (
                  <div key={att.id} className="border rounded-lg p-3">
                    <p className="text-sm font-medium text-gray-700 mb-2">{att.originalName}</p>
                    {renderPreview(att)}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}