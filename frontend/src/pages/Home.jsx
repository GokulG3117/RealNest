import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Container, Typography, Box, Paper } from '@mui/material';

const Home = ({ user: propUser, setUser }) => {
  const navigate = useNavigate();
  const user = propUser ?? JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (typeof setUser === 'function') setUser(null);
    navigate('/login');
  };

  return (
    <Container component="main" maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 8, textAlign: 'center' }}>
        <Typography component="h1" variant="h4" gutterBottom>
          Welcome to RealNest
        </Typography>
        {user ? (
          <>
            <Typography variant="h6" gutterBottom>
              Hello, {user.name}!
            </Typography>
            <Typography paragraph>
              You are now logged in to your RealNest account.
            </Typography>
            <Button
              variant="contained"
              color="primary"
              onClick={handleLogout}
              sx={{ mt: 2 }}
            >
              Logout
            </Button>
          </>
        ) : (
          <Box sx={{ mt: 4 }}>
            <Typography variant="body1" paragraph>
              Find your dream property with RealNest
            </Typography>
            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center', gap: 2 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => navigate('/login')}
              >
                Login
              </Button>
              <Button
                variant="outlined"
                color="primary"
                onClick={() => navigate('/register')}
              >
                Register
              </Button>
            </Box>
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default Home;
