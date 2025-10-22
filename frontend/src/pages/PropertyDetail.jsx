import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { propertyAPI } from '../utils/api';
import { Container, Paper, Typography, Box, Button, Divider } from '@mui/material';

const PropertyDetail = ({ user }) => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await propertyAPI.getById(id);
        setData(res.data);
      } catch (e) {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <Container sx={{ mt: 4 }}><Typography>Loading...</Typography></Container>;
  if (!data) return <Container sx={{ mt: 4 }}><Typography>Not found.</Typography></Container>;

  return (
    <Container component="main" maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
        <Typography variant="h4" gutterBottom>{data.title}</Typography>
        <Typography variant="subtitle1" color="text.secondary">{data.location} • {data.type}</Typography>
        <Typography variant="h6" sx={{ mt: 2 }}>${data.price}</Typography>
        <Typography variant="body1" sx={{ mt: 2 }}>{data.description}</Typography>
        <Divider sx={{ my: 2 }} />
        <Typography variant="caption">Status: {data.status}</Typography>
        <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
          <Button component={Link} to="/properties" variant="outlined">Back</Button>
          {user && user.id === data.ownerId && (
            <Button component={Link} to={`/properties/${data.id}/edit`} variant="contained">Edit</Button>
          )}
        </Box>
      </Paper>
    </Container>
  );
};

export default PropertyDetail;
