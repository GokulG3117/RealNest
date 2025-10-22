import React, { useEffect, useState } from 'react';
import { Container, Paper, Typography, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Chip, Snackbar, Alert } from '@mui/material';
import { propertyAPI, adminPropertyAPI } from '../utils/api';

const AdminProperties = ({ user }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await propertyAPI.getAll();
      setItems(data);
    } catch (e) {
      setToast({ open: true, message: 'Failed to load properties', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (id) => {
    try {
      await adminPropertyAPI.approve(id);
      setToast({ open: true, message: 'Approved successfully', severity: 'success' });
      load();
    } catch (e) {
      setToast({ open: true, message: 'Approve failed', severity: 'error' });
    }
  };
  const reject = async (id) => {
    try {
      await adminPropertyAPI.reject(id);
      setToast({ open: true, message: 'Rejected successfully', severity: 'success' });
      load();
    } catch (e) {
      setToast({ open: true, message: 'Reject failed', severity: 'error' });
    }
  };
  const del = async (id) => {
    if (!window.confirm('Delete this property?')) return;
    try {
      await adminPropertyAPI.delete(id);
      setToast({ open: true, message: 'Deleted successfully', severity: 'success' });
      load();
    } catch (e) {
      setToast({ open: true, message: 'Delete failed', severity: 'error' });
    }
  };

  return (
    <Container component="main" maxWidth="lg">
      <Paper elevation={3} sx={{ p: 3, mt: 4 }}>
        <Typography variant="h5" gutterBottom>Admin • Properties</Typography>
        {loading ? (
          <Typography>Loading...</Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Title</TableCell>
                  <TableCell>OwnerId</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((p) => (
                  <TableRow key={p.id} hover>
                    <TableCell>{p.title}</TableCell>
                    <TableCell>{p.ownerId}</TableCell>
                    <TableCell>{p.location}</TableCell>
                    <TableCell>{p.type}</TableCell>
                    <TableCell align="right">${p.price}</TableCell>
                    <TableCell>
                      <Chip size="small" label={p.status} color={p.status === 'APPROVED' ? 'success' : p.status === 'REJECTED' ? 'error' : 'default'} />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button size="small" variant="outlined" onClick={() => approve(p.id)} disabled={p.status === 'APPROVED'}>Approve</Button>
                        <Button size="small" variant="outlined" color="warning" onClick={() => reject(p.id)} disabled={p.status === 'REJECTED'}>Reject</Button>
                        <Button size="small" variant="outlined" color="error" onClick={() => del(p.id)}>Delete</Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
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

export default AdminProperties;
