import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { 
  Box, 
  Button, 
  Grid, 
  TextField, 
  Typography, 
  Container 
} from '@mui/material';
import IncidentCard from './StyledCard'; // Import the new StyledCard component

function IncidentReport() {
  const [incidents, setIncidents] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'reports'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const incidentsData = snapshot.docs.map((doc) => ({ 
        id: doc.id, 
        ...doc.data(),
        // Convert Firestore timestamp to a readable date string
        timestamp: doc.data().timestamp?.toDate().toLocaleString() 
      }));
      setIncidents(incidentsData);
    });

    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;

    if (newTitle.trim() === '' || newDescription.trim() === '' || !user) {
      return;
    }

    try {
      await addDoc(collection(db, 'reports'), {
        title: newTitle,
        description: newDescription,
        timestamp: serverTimestamp(),
        userEmail: user.email,
        userId: user.uid
      });
      setNewTitle('');
      setNewDescription('');
    } catch (error) {
      console.error('Error adding incident: ', error);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4, p: 3, backgroundColor: 'background.paper', borderRadius: 2, boxShadow: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Incident Reporter
        </Typography>
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Incident Title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                variant="outlined"
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Describe the incident"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                variant="outlined"
                multiline
                rows={4}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <Button type="submit" variant="contained" color="primary" size="large">
                Submit Report
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Box>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mb: 3 }}>
        Live Incident Feed
      </Typography>
      <Grid container spacing={4}>
        {incidents.map((incident) => (
          <Grid item xs={12} sm={6} md={4} key={incident.id}>
            <IncidentCard incident={incident} />
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

export default IncidentReport;
