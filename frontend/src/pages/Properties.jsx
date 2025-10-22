import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { propertyAPI } from '../utils/api';
import { formatCurrency } from '../utils/format';
import { Container, Paper, Typography, Box, TextField, MenuItem, Button, Grid, Card, CardContent, CardActions, Pagination, Snackbar, Alert } from '@mui/material';

const Properties = ({ user }) => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ q: '', location: '', type: '', minPrice: '', maxPrice: '' });
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [sort, setSort] = useState('price_desc');
  const [page, setPage] = useState(1); // 1-based UI
  const pageSize = 9;
  const [totalPages, setTotalPages] = useState(1);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'error' });

  const load = async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      if (!params.q) delete params.q;
      if (!params.location) delete params.location;
      if (!params.type) delete params.type;
      if (!params.minPrice) delete params.minPrice;
      if (!params.maxPrice) delete params.maxPrice;
      // server-side pagination and sorting
      const [sortBy, dir] = sort === 'price_asc' ? ['price', 'asc'] : sort === 'price_desc' ? ['price', 'desc'] : ['dateListed', 'desc'];
      const { data } = await propertyAPI.searchPaged({ ...params, page: page - 1, size: pageSize, sortBy, dir });
      setItems(data.content || []);
      setTotalPages(data.totalPages || 1);
    } catch (e) {
      setToast({ open: true, message: 'Failed to load properties', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sort]);

  const onChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const onSearch = (e) => { e.preventDefault(); load(); };
  const onClear = () => { setFilters({ q: '', location: '', type: '', minPrice: '', maxPrice: '' }); setTimeout(load, 0); };

  // Reset to first page when filters change
  useEffect(() => {
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.q, filters.location, filters.type, filters.minPrice, filters.maxPrice]);

  return (
    <Container component="main" maxWidth="lg">
      <Paper elevation={3} sx={{ p: 3, mt: 4 }}>
        <Box component="form" onSubmit={onSearch} sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
          <TextField label="Keyword" name="q" value={filters.q} onChange={onChange} size="small" />
          <TextField label="Location" name="location" value={filters.location} onChange={onChange} size="small" />
          <TextField select label="Type" name="type" value={filters.type} onChange={onChange} size="small">
            <MenuItem value="">Any</MenuItem>
            <MenuItem value="SALE">Sale</MenuItem>
            <MenuItem value="RENT">Rent</MenuItem>
          </TextField>
          <TextField label="Min Price" name="minPrice" value={filters.minPrice} onChange={onChange} size="small" type="number" />
          <TextField label="Max Price" name="maxPrice" value={filters.maxPrice} onChange={onChange} size="small" type="number" />
          <TextField select label="Sort" name="sort" value={sort} onChange={(e) => setSort(e.target.value)} size="small">
            <MenuItem value="price_desc">Price: High to Low</MenuItem>
            <MenuItem value="price_asc">Price: Low to High</MenuItem>
          </TextField>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Button type="submit" variant="contained">Search</Button>
            <Button onClick={onClear} variant="outlined">Clear</Button>
            {user && (
              <Button onClick={() => navigate('/properties/new')} variant="contained" color="secondary">New</Button>
            )}
          </Box>
        </Box>
      </Paper>

      <Box sx={{ mt: 3 }}>
        {loading ? (
          <Typography>Loading...</Typography>
        ) : (
          <Grid container spacing={2}>
            {items.map((p) => (
              <Grid item xs={12} sm={6} md={4} key={p.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>{p.title}</Typography>
                    <Typography variant="body2" color="text.secondary">{p.location} • {p.type}</Typography>
                    <Typography variant="body1" sx={{ mt: 1 }}>{formatCurrency(p.price)}</Typography>
                    <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>Status: {p.status}</Typography>
                  </CardContent>
                  <CardActions>
                    <Button component={Link} to={`/properties/${p.id}`} size="small">View</Button>
                    {user && user.id === p.ownerId && (
                      <Button onClick={() => navigate(`/properties/${p.id}/edit`)} size="small">Edit</Button>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
        {!loading && totalPages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <Pagination count={totalPages} page={page} onChange={(_, val) => setPage(val)} color="primary" />
          </Box>
        )}
      </Box>
      <Snackbar open={toast.open} autoHideDuration={3000} onClose={() => setToast({ ...toast, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setToast({ ...toast, open: false })} severity={toast.severity} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Properties;
