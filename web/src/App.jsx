
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import IncidentFeedPage from './pages/IncidentFeedPage';
import IncidentReportPage from './pages/IncidentReportPage';
import SettingsPage from './pages/SettingsPage';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
  },
});

const App = () => {
  return (
    <ThemeProvider theme={darkTheme}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/incident-feed" element={<IncidentFeedPage />} />
            <Route path="/incident-report" element={<IncidentReportPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
