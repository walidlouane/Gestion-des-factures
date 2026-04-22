import { useState } from 'react';
import { Alert, Box, Button, Paper, Stack, TextField, Typography, CircularProgress } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './LoginPage.css';

const getAuthErrorMessage = (error) => {
  const code = error?.code || '';

  if (code === 'auth/configuration-not-found') {
    return 'Firebase Authentication n est pas configure. Activez la methode Email/Password dans Firebase Console > Authentication > Sign-in method.';
  }

  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/invalid-login-credentials' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return 'Email ou mot de passe invalide.';
  }

  if (code === 'auth/invalid-email') {
    return 'Format email invalide.';
  }

  if (code === 'auth/email-already-in-use') {
    return 'Cet email est deja utilise.';
  }

  if (code === 'auth/weak-password') {
    return 'Mot de passe trop faible (minimum 6 caracteres).';
  }

  if (code === 'auth/too-many-requests') {
    return 'Trop de tentatives. Reessayez dans quelques minutes.';
  }

  if (code === 'auth/network-request-failed') {
    return 'Erreur reseau. Verifiez votre connexion Internet.';
  }

  return error?.message || 'Erreur de connexion';
};

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    const email = form.email.trim().toLowerCase();
    const password = form.password.trim();

    try {
      let sessionUser;
      if (isRegister) {
        sessionUser = await register(email, password);
      } else {
        sessionUser = await login(email, password);
      }

      navigate(sessionUser?.role === 'admin' ? '/admin' : '/');
    } catch (e) {
      console.error('Firebase auth error:', e?.code, e?.message);
      setError(getAuthErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: 'linear-gradient(135deg, #10b981 0%, #64748b 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
      className="login-page"
    >
      {/* Background decorative elements */}
      <Box className="login-decoration login-decoration-1" />
      <Box className="login-decoration login-decoration-2" />
      <Box className="login-decoration login-decoration-3" />

      {/* Main card */}
      <Paper
        sx={{
          p: { xs: 3, sm: 4 },
          width: '100%',
          maxWidth: 420,
          borderRadius: '20px',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
          position: 'relative',
          zIndex: 10,
        }}
        elevation={0}
        className="login-card"
      >
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box
            sx={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #10b981 0%, #64748b 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '28px',
              mx: 'auto',
              mb: 2,
              boxShadow: '0 8px 24px rgba(16, 185, 129, 0.2)',
            }}
            className="login-icon"
          >
            🎨
          </Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(135deg, #10b981 0%, #64748b 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 1,
            }}
          >
            Invoices Pro
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isRegister ? 'Créer un nouveau compte' : 'Connectez-vous à votre compte'}
          </Typography>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
              borderRadius: '12px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              animation: 'slideUp 0.3s ease-out',
            }}
          >
            {error}
          </Alert>
        )}

        {/* Form */}
        <Stack component="form" spacing={2.5} onSubmit={handleSubmit}>
          <TextField
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            required
            disabled={loading}
            placeholder="vous@example.com"
            fullWidth
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px',
                transition: 'all 0.3s ease',
                '&:hover fieldset': {
                  borderColor: '#10b981',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#10b981',
                  borderWidth: 2,
                  boxShadow: '0 0 0 3px rgba(16, 185, 129, 0.1)',
                },
              },
              '& .MuiOutlinedInput-input': {
                borderRadius: '12px',
              },
            }}
          />
          <TextField
            label="Mot de passe"
            type="password"
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            required
            disabled={loading}
            placeholder="••••••••"
            fullWidth
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px',
                transition: 'all 0.3s ease',
                '&:hover fieldset': {
                  borderColor: '#10b981',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#10b981',
                  borderWidth: 2,
                  boxShadow: '0 0 0 3px rgba(16, 185, 129, 0.1)',
                },
              },
              '& .MuiOutlinedInput-input': {
                borderRadius: '12px',
              },
            }}
          />

          {/* Submit Button */}
          <Button
            variant="contained"
            type="submit"
            disabled={loading}
            sx={{
              background: 'linear-gradient(135deg, #10b981 0%, #64748b 100%)',
              borderRadius: '12px',
              py: 1.5,
              fontWeight: 700,
              fontSize: '0.95rem',
              textTransform: 'none',
              mt: 1,
              position: 'relative',
              overflow: 'hidden',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 12px 24px rgba(16, 185, 129, 0.2)',
              },
              '&:active': {
                transform: 'translateY(0)',
              },
              '&:disabled': {
                opacity: 0.7,
              },
            }}
          >
            {loading ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={18} color="inherit" />
                {isRegister ? 'Création...' : 'Connexion...'}
              </Box>
            ) : (
              isRegister ? 'Créer un compte' : 'Se connecter'
            )}
          </Button>

          {/* Toggle Register */}
          <Button
            onClick={() => {
              setIsRegister((prev) => !prev);
              setError('');
            }}
            disabled={loading}
            sx={{
              color: '#10b981',
              textTransform: 'none',
              fontSize: '0.95rem',
              fontWeight: 600,
              '&:hover': {
                backgroundColor: 'rgba(124, 58, 237, 0.1)',
              },
            }}
          >
            {isRegister ? 'J\'ai déjà un compte' : 'Créer un compte'}
          </Button>
        </Stack>

        {/* Footer */}
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            textAlign: 'center',
            mt: 3,
            color: 'text.secondary',
          }}
        >
          Connexion sécurisée par Firebase
        </Typography>
      </Paper>
    </Box>
  );
};

export default LoginPage;
