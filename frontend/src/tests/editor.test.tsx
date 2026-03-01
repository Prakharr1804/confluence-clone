import { render, screen, waitFor } from '@testing-library/react';
import Editor from '../components/Editor';
import axios from 'axios';

jest.mock('@tiptap/react', () => ({
  useEditor: () => ({
    chain: () => ({ focus: () => ({ toggleBold: () => ({ run: jest.fn() }) }) }),
    isActive: () => false,
  }),
  EditorContent: () => <div data-testid="editor-content" />
}));

jest.mock('y-websocket', () => ({
  WebsocketProvider: class MockProvider {
    destroy() {}
  }
}));

jest.mock('axios');

describe('Editor Component', () => {
  beforeEach(() => {
    (axios.get as jest.Mock).mockResolvedValue({
      data: [{ id: 'doc-1', title: 'Test Doc', content: 'hello' }]
    });
  });

  it('renders loading state initially then the editor interface', async () => {
    render(<Editor documentId="doc-1" />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Document Title')).toBeInTheDocument();
      expect(screen.getByTestId('editor-content')).toBeInTheDocument();
    });
  });
});
