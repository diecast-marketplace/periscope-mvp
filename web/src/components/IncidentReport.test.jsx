import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import IncidentReport from './IncidentReport';

const deleteDoc = vi.fn();

// Mock Firebase services
vi.mock('../firebase', () => ({
  db: {},
  auth: {
    currentUser: {
      uid: 'test-uid',
      email: 'test@example.com',
    },
  },
}));

vi.mock('firebase/firestore', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    collection: vi.fn(),
    addDoc: vi.fn(),
    doc: vi.fn(),
    deleteDoc: deleteDoc,
    onSnapshot: vi.fn((query, callback) => {
      // Simulate a snapshot with one incident
      const snapshot = {
        docs: [
          {
            id: '1',
            data: () => ({
              title: 'Test Incident',
              description: 'This is a test description.',
              userEmail: 'user@example.com',
              timestamp: { toDate: () => new Date() },
            }),
          },
        ],
      };
      callback(snapshot);
      // Return a mock unsubscribe function
      return () => {};
    }),
    query: vi.fn(),
    orderBy: vi.fn(),
    serverTimestamp: vi.fn(() => new Date()),
  };
});

describe('IncidentReport Component', () => {
  it('renders the form and the list of incidents', () => {
    render(<IncidentReport />);

    // Check if the main titles are rendered
    expect(screen.getByText(/Incident Reporter/i)).toBeInTheDocument();
    expect(screen.getByText(/Live Incident Feed/i)).toBeInTheDocument();

    // Check if the form fields are rendered
    expect(screen.getByLabelText(/Incident Title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Describe the incident/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Submit Report/i })).toBeInTheDocument();

    // Check if the mocked incident is displayed
    expect(screen.getByText(/Test Incident/i)).toBeInTheDocument();
    expect(screen.getByText(/This is a test description./i)).toBeInTheDocument();
    expect(screen.getByText(/Reported by: user@example.com/i)).toBeInTheDocument();
  });

  it('calls deleteDoc when the delete icon is clicked', async () => {
    render(<IncidentReport />);

    // Find the delete button for the mocked incident
    const deleteButton = screen.getByLabelText(/delete incident/i);
    expect(deleteButton).toBeInTheDocument();

    // Simulate a user clicking the delete button
    fireEvent.click(deleteButton);

    // Check if deleteDoc was called
    expect(deleteDoc).toHaveBeenCalled();
  });
});
