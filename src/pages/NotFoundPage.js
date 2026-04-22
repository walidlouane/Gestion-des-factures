import { Button, Paper, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <Paper sx={{ p: 4, textAlign: 'center' }}>
    <Typography variant="h4" sx={{ mb: 1 }}>404</Typography>
    <Typography sx={{ mb: 2 }}>Page introuvable</Typography>
    <Button variant="contained" component={Link} to="/">Retour accueil</Button>
  </Paper>
);

export default NotFoundPage;
