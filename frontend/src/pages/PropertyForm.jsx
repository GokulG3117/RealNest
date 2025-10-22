import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { propertyAPI } from '../utils/api';
import { Container, Paper, Typography, Box, TextField, MenuItem, Button, Snackbar, Alert } from '@mui/material';
import { Formik } from 'formik';
import * as Yup from 'yup';

const PropertyForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [initialValues, setInitialValues] = useState({ title: '', description: '', price: '', type: 'SALE', location: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const load = async () => {
      if (!isEdit) return;
      setLoading(true);
      try {
        const res = await propertyAPI.getById(id);
        const p = res.data;
        setInitialValues({ title: p.title || '', description: p.description || '', price: p.price || '', type: p.type || 'SALE', location: p.location || '' });
      } catch (e) {
        setError('Unable to load property');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit]);

  const validationSchema = Yup.object({
    title: Yup.string().required('Title is required'),
    description: Yup.string().required('Description is required'),
    price: Yup.number().typeError('Price must be a number').positive('Price must be positive').required('Price is required'),
    type: Yup.string().oneOf(['SALE', 'RENT'], 'Invalid type').required('Type is required'),
    location: Yup.string().required('Location is required'),
  });

  return (
    <Container component="main" maxWidth="sm">
      <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
        <Typography variant="h5" gutterBottom>{isEdit ? 'Edit Property' : 'New Property'}</Typography>
        {loading ? (
          <Typography>Loading...</Typography>
        ) : (
          <Formik
            enableReinitialize
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={async (values, { setSubmitting }) => {
              setError(null);
              try {
                const payload = { ...values, price: Number(values.price) };
                if (isEdit) {
                  await propertyAPI.update(id, payload);
                } else {
                  await propertyAPI.create(payload);
                }
                setToast({ open: true, message: isEdit ? 'Updated successfully' : 'Created successfully', severity: 'success' });
                setTimeout(() => navigate('/properties'), 300);
              } catch (e) {
                const msg = e?.response?.data?.message || 'Save failed';
                setError(msg);
                setToast({ open: true, message: 'Save failed', severity: 'error' });
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ values, errors, touched, handleChange, handleSubmit, isSubmitting }) => (
              <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2 }}>
                <TextField
                  label="Title"
                  name="title"
                  value={values.title}
                  onChange={handleChange}
                  error={touched.title && Boolean(errors.title)}
                  helperText={touched.title && errors.title}
                  required
                />
                <TextField
                  label="Description"
                  name="description"
                  value={values.description}
                  onChange={handleChange}
                  multiline rows={3}
                  error={touched.description && Boolean(errors.description)}
                  helperText={touched.description && errors.description}
                  required
                />
                <TextField
                  label="Price"
                  name="price"
                  value={values.price}
                  onChange={handleChange}
                  type="number"
                  error={touched.price && Boolean(errors.price)}
                  helperText={touched.price && errors.price}
                  required
                />
                <TextField
                  select
                  label="Type"
                  name="type"
                  value={values.type}
                  onChange={handleChange}
                  error={touched.type && Boolean(errors.type)}
                  helperText={touched.type && errors.type}
                  required
                >
                  <MenuItem value="SALE">Sale</MenuItem>
                  <MenuItem value="RENT">Rent</MenuItem>
                </TextField>
                <TextField
                  label="Location"
                  name="location"
                  value={values.location}
                  onChange={handleChange}
                  error={touched.location && Boolean(errors.location)}
                  helperText={touched.location && errors.location}
                  required
                />
                {error && <Typography color="error">{error}</Typography>}
                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  <Button type="submit" variant="contained" disabled={isSubmitting}>
                    {isEdit ? 'Update' : 'Create'}
                  </Button>
                  <Button variant="outlined" onClick={() => navigate('/properties')}>Cancel</Button>
                </Box>
              </Box>
            )}
          </Formik>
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

export default PropertyForm;
