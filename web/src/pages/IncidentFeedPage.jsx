
import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Card, CardContent, Typography, Box } from '@mui/material';

const IncidentFeedPage = () => {
  const [incidents, setIncidents] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'incidents'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const incidentsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setIncidents(incidentsData);
    });

    return () => unsubscribe();
  }, []);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Incident Feed
      </Typography>
      {incidents.map((incident) => (
        <Card key={incident.id} sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h5">{incident.title}</Typography>
            <Typography variant="body2">{incident.description}</Typography>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

export default IncidentFeedPage;
