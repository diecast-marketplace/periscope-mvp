import React from 'react';
import { auth } from '../firebase';
import { Container, Typography, Box, Avatar } from '@mui/material';

function ProfilePage() {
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
        <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }} />
        <Typography component="h1" variant="h5">
          Profile
        </Typography>
        <Box sx={{ mt: 3 }}>
          <Typography variant="body1">
            <strong>Email:</strong> {user ? user.email : 'N/A'}
          </Typography>
        </Box>
      </Box>
    </Container>
  );
}

export default ProfilePage;
