import React from 'react';
import { auth } from '../firebase';
import { Container, Typography, Box } from '@mui/material';

function HomePage() {
  const user = auth.currentUser;

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Typography component="h1" variant="h4">
          Welcome, {user ? user.email : 'Guest'}!
        </Typography>
      </Box>
    </Container>
  );
}

export default HomePage;
