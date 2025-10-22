import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Paper, Typography, Box, Button, List, ListItem, ListItemText, Divider, Snackbar, Alert } from '@mui/material';
import { propertyAPI } from '../utils/api';

const Dashboard = ({ user: propUser }) => {
  const navigate = useNavigate();
  const user = propUser ?? JSON.parse(localStorage.getItem('user'));
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [toast, setToast] = React.useState({ open: false, message: '', severity: 'success' });

  const load = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const { data } = await propertyAPI.getByOwner(user.id);
      setItems(data);
    } catch (e) {
      // noop
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const onDelete = async (id) => {
    if (!window.confirm('Delete this property?')) return;
    try {
      await propertyAPI.delete(id);
      setToast({ open: true, message: 'Deleted successfully', severity: 'success' });
      load();
    } catch (e) {
      setToast({ open: true, message: 'Delete failed', severity: 'error' });
    }
  };

  return (
    <Container component="main" maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 8 }}>
        <Typography variant="h4" gutterBottom>
          Dashboard
        </Typography>
        {user ? (
          <Box>
            <Typography variant="h6">Welcome, {user.name}</Typography>
            <Typography variant="body1" sx={{ mt: 1 }}>Email: {user.email}</Typography>
            <Typography variant="body1">Role: {user.role}</Typography>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">My Properties</Typography>
              <Button variant="contained" onClick={() => navigate('/properties/new')}>New Property</Button>
            </Box>
            {loading ? (
              <Typography sx={{ mt: 2 }}>Loading...</Typography>
            ) : (
              <List>
                {items.length === 0 && (
                  <Typography sx={{ mt: 1 }} color="text.secondary">No properties yet.</Typography>
                )}
                {items.map((p) => (
                  <ListItem key={p.id} secondaryAction={
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button size="small" onClick={() => navigate(`/properties/${p.id}/edit`)}>Edit</Button>
                      <Button size="small" color="error" onClick={() => onDelete(p.id)}>Delete</Button>
                    </Box>
                  }>
                    <ListItemText
                      primary={`${p.title} • $${p.price}`}
                      secondary={`${p.location} • ${p.type} • Status: ${p.status}`}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Box>
        ) : (
          <Typography variant="body1">No user data available.</Typography>
        )}
      </Paper>
      <Snackbar open={toast.open} autoHideDuration={3000} onClose={() => setToast({ ...toast, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setToast({ ...toast, open: false })} severity={toast.severity} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Dashboard;
