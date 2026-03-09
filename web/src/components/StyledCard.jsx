import React, { useState } from 'react';
import { Card, CardContent, Typography, Box, IconButton, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Button } from '@mui/material';
import { styled } from '@mui/material/styles';
import DescriptionIcon from '@mui/icons-material/Description';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import DeleteIcon from '@mui/icons-material/Delete';
import { auth, db } from '../firebase';
import { deleteDoc, doc } from 'firebase/firestore';

const StyledCard = styled(Card)(({ theme }) => ({
  background: `linear-gradient(145deg, ${theme.palette.background.paper}, #2c2c2c)`,
  color: theme.palette.text.primary,
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  position: 'relative',
}));

const IconBox = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  marginTop: '8px',
  '& .MuiSvgIcon-root': {
    marginRight: '8px',
  },
});

const DeleteButton = styled(IconButton)(({ theme }) => ({
  position: 'absolute',
  top: theme.spacing(1),
  right: theme.spacing(1),
  color: theme.palette.error.main,
}));

const IncidentCard = ({ incident }) => {
  const user = auth.currentUser;
  const [open, setOpen] = useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleDelete = async () => {
    if (user && user.uid === incident.userId) {
      try {
        await deleteDoc(doc(db, 'reports', incident.id));
        handleClose();
      } catch (error) {
        console.error('Error deleting incident: ', error);
      }
    }
  };

  return (
    <>
      <StyledCard>
        {user && user.uid === incident.userId && (
          <DeleteButton onClick={handleClickOpen}>
            <DeleteIcon />
          </DeleteButton>
        )}
        <CardContent>
          <Typography variant="h6" component="h3" gutterBottom>
            {incident.title}
          </Typography>
          <IconBox>
            <DescriptionIcon />
            <Typography variant="body2" color="text.secondary">
              {incident.description}
            </Typography>
          </IconBox>
          <IconBox>
            <AccountCircleIcon />
            <Typography variant="caption" color="text.secondary">
              Reported by: {incident.userEmail}
            </Typography>
          </IconBox>
          <IconBox>
            <AccessTimeIcon />
            <Typography variant="caption" color="text.secondary">
              Time: {incident.timestamp}
            </Typography>
          </IconBox>
        </CardContent>
      </StyledCard>
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{"Confirm Deletion"}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete this incident report? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleDelete} color="error" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default IncidentCard;