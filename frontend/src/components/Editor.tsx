import { useEffect, useState, useMemo } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { Collaboration } from '@tiptap/extension-collaboration';
import { CollaborationCursor } from '@tiptap/extension-collaboration-cursor';
import axios from 'axios';

interface EditorProps {
  documentId: string;
}

// Inner component that only renders when provider is ready
function TiptapEditor({ ydoc, provider, title, setTitle, documentId }: any) {
  const updateTitle = async (newTitle: string) => {
    setTitle(newTitle);
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:3001/api/documents/${documentId}`, {
        title: newTitle
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.error(err);
    }
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // History extension is managed implicitly by Tiptap/Collaboration
      }),
      Collaboration.configure({
        document: ydoc,
      }),
      CollaborationCursor.configure({
        provider: provider,
        user: {
          name: 'Anonymous',
          color: '#' + Math.floor(Math.random()*16777215).toString(16),
        },
      }),
    ],
  }, [provider]);

  // Debounced auto-save content to PostgreSQL via REST API
  useEffect(() => {
    if (!editor) return;

    let timeout: NodeJS.Timeout;
    const saveContent = () => {
      clearTimeout(timeout);
      timeout = setTimeout(async () => {
        try {
          const token = localStorage.getItem('token');
          // We save the HTML representation to the database for persistence
          const htmlContent = editor.getHTML();
          await axios.put(`http://localhost:3001/api/documents/${documentId}`, {
            content: htmlContent
          }, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (error) {
          console.error('Failed to auto-save document content', error);
        }
      }, 2000); // 2 seconds debounce
    };

    // Listen to ydoc updates which represent changes by any user
    ydoc.on('update', saveContent);

    return () => {
      ydoc.off('update', saveContent);
      clearTimeout(timeout);
    };
  }, [editor, documentId, ydoc]);

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-white">
      <input
        type="text"
        value={title}
        onChange={(e) => updateTitle(e.target.value)}
        className="text-4xl font-bold mb-8 w-full outline-none text-gray-900 placeholder-gray-300"
        placeholder="Document Title"
      />

      {editor && (
        <div className="flex gap-2 mb-4 border-b pb-2">
          <button
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`px-2 py-1 rounded ${editor.isActive('bold') ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
          >
            Bold
          </button>
          <button
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`px-2 py-1 rounded ${editor.isActive('italic') ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
          >
            Italic
          </button>
          <button
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            className={`px-2 py-1 rounded ${editor.isActive('heading', { level: 1 }) ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
          >
            H1
          </button>
          <button
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`px-2 py-1 rounded ${editor.isActive('bulletList') ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
          >
            Bullet List
          </button>
        </div>
      )}

      <div className="prose max-w-none prose-lg">
        <EditorContent editor={editor} />
      </div>

      <style jsx global>{`
        .collaboration-cursor__caret {
          border-left: 1px solid #0d0d0d;
          border-right: 1px solid #0d0d0d;
          margin-left: -1px;
          margin-right: -1px;
          pointer-events: none;
          position: relative;
          word-break: normal;
        }

        .collaboration-cursor__label {
          border-radius: 3px 3px 3px 0;
          color: #0d0d0d;
          font-size: 12px;
          font-style: normal;
          font-weight: 600;
          left: -1px;
          line-height: normal;
          padding: 0.1rem 0.3rem;
          position: absolute;
          top: -1.4em;
          user-select: none;
          white-space: nowrap;
        }

        .ProseMirror:focus {
          outline: none;
        }
      `}</style>
    </div>
  );
}

export default function Editor({ documentId }: EditorProps) {
  const [title, setTitle] = useState('Loading...');
  const [provider, setProvider] = useState<WebsocketProvider | null>(null);

  // Only create ydoc once per documentId
  const ydoc = useMemo(() => new Y.Doc(), [documentId]);

  useEffect(() => {
    let isMounted = true;
    // Fetch document title and initial content
    const fetchDoc = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:3001/api/documents', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const findDoc = (docs: any[]): any => {
          for (const d of docs) {
            if (d.id === documentId) return d;
            if (d.children) {
              const found = findDoc(d.children);
              if (found) return found;
            }
          }
          return null;
        };
        const doc = findDoc(res.data);
        if (doc && isMounted) {
          setTitle(doc.title);
          // If we have saved content, initialize the ydoc with it so the editor shows it immediately
          if (doc.content) {
            // Tiptap Collaboration extension uses 'default' as the document name fragment
            const type = ydoc.getXmlFragment('default');
            // Basic insertion of raw HTML/text if the document is empty.
            // In a robust implementation, you'd use Prosemirror DOM parser.
            if (type.length === 0) {
              // We just set the raw content as text to bypass complex DOM parsing for the MVP
              const text = new Y.XmlText();
              text.insert(0, doc.content.replace(/<[^>]+>/g, '')); // Strip HTML for simple fallback MVP
              type.insert(0, [text]);
            }
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchDoc();

    return () => {
      isMounted = false;
    };
  }, [documentId, ydoc]);

  useEffect(() => {
    const wsProvider = new WebsocketProvider('ws://localhost:3001/ws', documentId, ydoc);
    setProvider(wsProvider);

    return () => {
      wsProvider.destroy();
    };
  }, [documentId, ydoc]);

  if (!provider) return <div className="p-8 text-gray-500">Connecting to real-time server...</div>;

  return <TiptapEditor ydoc={ydoc} provider={provider} title={title} setTitle={setTitle} documentId={documentId} />;
}
