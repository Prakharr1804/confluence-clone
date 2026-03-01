import { useState, useEffect } from 'react';
import axios from 'axios';
import { ChevronRight, ChevronDown, Plus, File } from 'lucide-react';

interface Document {
  id: string;
  title: string;
  parentId: string | null;
  children?: Document[];
}

export default function Sidebar({ onSelect, selectedId }: { onSelect: (id: string) => void, selectedId: string | null }) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const fetchDocuments = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:3001/api/documents', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDocuments(res.data);
    } catch (error) {
      console.error('Failed to fetch documents', error);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const createDocument = async (parentId: string | null = null, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:3001/api/documents', {
        title: 'Untitled Note',
        parentId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchDocuments();
      if (parentId) {
        setExpanded(prev => ({ ...prev, [parentId]: true }));
      }
      onSelect(res.data.id);
    } catch (error) {
      console.error('Failed to create document');
    }
  };

  const DocumentNode = ({ doc, level = 0 }: { doc: Document, level?: number }) => {
    const isExpanded = expanded[doc.id];
    const hasChildren = doc.children && doc.children.length > 0;

    return (
      <div className="w-full">
        <div
          className={`flex items-center group py-1 px-2 cursor-pointer hover:bg-gray-200 rounded text-sm ${selectedId === doc.id ? 'bg-gray-200 font-semibold' : ''}`}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
          onClick={() => onSelect(doc.id)}
        >
          <div className="w-4 h-4 mr-1 flex items-center justify-center text-gray-500" onClick={(e) => hasChildren && toggleExpand(doc.id, e)}>
            {hasChildren ? (isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />) : <File size={12} />}
          </div>
          <span className="truncate flex-1 text-gray-800">{doc.title}</span>
          <button
            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-300 rounded text-gray-600"
            onClick={(e) => createDocument(doc.id, e)}
          >
            <Plus size={14} />
          </button>
        </div>
        {isExpanded && hasChildren && (
          <div>
            {doc.children!.map(child => (
              <DocumentNode key={child.id} doc={child} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-64 h-full bg-gray-50 border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="font-semibold text-gray-700">My Notes</h2>
        <button
          className="text-gray-600 hover:text-gray-900"
          onClick={() => createDocument(null)}
        >
          <Plus size={18} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {documents.map(doc => (
          <DocumentNode key={doc.id} doc={doc} />
        ))}
        {documents.length === 0 && (
          <div className="text-center mt-10 text-gray-500 text-sm">
            <p>No notes found.</p>
            <button
              className="mt-2 text-blue-500 hover:underline"
              onClick={() => createDocument(null)}
            >
              + New Note
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
