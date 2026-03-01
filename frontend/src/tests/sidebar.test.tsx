import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Sidebar from '../components/Sidebar';
import axios from 'axios';

jest.mock('axios');

const mockDocuments = [
  {
    id: '1',
    title: 'Root Doc 1',
    parentId: null,
    children: [
      {
        id: '2',
        title: 'Child Doc 1',
        parentId: '1',
        children: []
      }
    ]
  },
  {
    id: '3',
    title: 'Root Doc 2',
    parentId: null,
    children: []
  }
];

describe('Sidebar Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (axios.get as jest.Mock).mockResolvedValue({ data: mockDocuments });
  });

  it('renders nested documents tree', async () => {
    render(<Sidebar onSelect={() => {}} selectedId={null} />);

    await waitFor(() => {
      expect(screen.getByText('Root Doc 1')).toBeInTheDocument();
      expect(screen.getByText('Root Doc 2')).toBeInTheDocument();
    });

    // Expand to see child
    const rootDoc1 = screen.getByText('Root Doc 1').parentElement;
    const expandBtn = rootDoc1?.querySelector('.lucide-chevron-right');
    if (expandBtn) fireEvent.click(expandBtn);

    await waitFor(() => {
      expect(screen.getByText('Child Doc 1')).toBeInTheDocument();
    });
  });

  it('handles creating a new document', async () => {
    (axios.post as jest.Mock).mockResolvedValue({
      data: { id: '4', title: 'New Doc', parentId: null }
    });

    render(<Sidebar onSelect={() => {}} selectedId={null} />);

    await waitFor(() => {
      expect(screen.getByText('Root Doc 1')).toBeInTheDocument();
    });

    // The + button in the header has aria-label or just select by looking for lucide-plus
    const headerDiv = screen.getByText('My Notes').parentElement;
    const newBtn = headerDiv?.querySelector('button');
    if (newBtn) fireEvent.click(newBtn);

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:3001/api/documents',
        { title: 'Untitled Note', parentId: null },
        expect.any(Object)
      );
    });
  });
});
