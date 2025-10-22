import React, { useEffect, useState } from 'react';
import { Container, Paper, Typography, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, IconButton, Select, MenuItem, Snackbar, Alert, Box } from '@mui/material';
import { adminUserAPI } from '../utils/api';
import DeleteIcon from '@mui/icons-material/Delete';

const AdminUsers = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await adminUserAPI.list();
      setRows(data);
    } catch {
      setToast({ open: true, message: 'Failed to load users', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const updateRole = async (id, role) => {
    try {
      await adminUserAPI.update(id, { role });
      setToast({ open: true, message: 'Role updated', severity: 'success' });
      load();
    } catch {
      setToast({ open: true, message: 'Update failed', severity: 'error' });
    }
  };
  const updateName = async (id, name) => {
    try {
      await adminUserAPI.update(id, { name });
      setToast({ open: true, message: 'Name updated', severity: 'success' });
      load();
    } catch {
      setToast({ open: true, message: 'Update failed', severity: 'error' });
    }
  };
  const remove = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await adminUserAPI.delete(id);
      setToast({ open: true, message: 'User deleted', severity: 'success' });
      load();
    } catch {
      setToast({ open: true, message: 'Delete failed', severity: 'error' });
    }
  };

  return (
    <Container component="main" maxWidth="md">
      <Paper elevation={3} sx={{ p: 3, mt: 4 }}>
        <Typography variant="h5" gutterBottom>Admin • Users</Typography>
        {loading ? (
          <Typography>Loading...</Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((u) => (
                  <TableRow key={u.id} hover>
                    <TableCell>{u.id}</TableCell>
                    <TableCell>
                      <input
                        style={{ width: '100%', padding: 6, font: 'inherit' }}
                        defaultValue={u.name}
                        onBlur={(e) => e.target.value !== u.name && updateName(u.id, e.target.value)}
                      />
                    </TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <Select
                        size="small"
                        value={u.role}
                        onChange={(e) => updateRole(u.id, e.target.value)}
                      >
                        <MenuItem value="ADMIN">ADMIN</MenuItem>
                        <MenuItem value="CUSTOMER">CUSTOMER</MenuItem>
                      </Select>
                    </TableCell>
                    <TableCell align="right">
                      <IconButton color="error" onClick={() => remove(u.id)}>
                        <DeleteIcon />
                      </IconButton>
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

export default AdminUsers;
