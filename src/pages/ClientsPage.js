import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import ClientForm from '../components/ClientForm';
import { firebaseService } from '../services/firebaseService';

const getFirebaseMessage = (error) => {
  const message = error?.message || '';
  const code = error?.code || '';

  if (message.includes('Realtime Database introuvable (404)')) {
    return 'Realtime Database non creee. Ouvrez Firebase Console > Build > Realtime Database > Create database.';
  }

  if (code === 'PERMISSION_DENIED') {
    return 'Permission refusee par Firebase Realtime Database. Verifiez les regles.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Erreur reseau Firebase. Verifiez Internet.';
  }
  return message || 'Operation impossible';
};

const ClientsPage = () => {
  const [clients, setClients] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadClients = async () => {
    try {
      const data = await firebaseService.getClients();
      setClients(data);
    } catch (e) {
      setError(e?.message || 'Erreur de chargement des clients');
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  const handleCreateClient = async (payload) => {
    try {
      setError('');
      setSuccess('');
      await firebaseService.createClient(payload);
      await loadClients();
      setSuccess('Client cree avec succes.');
    } catch (e) {
      const message = getFirebaseMessage(e);
      setError(message);
      throw new Error(message);
    }
  };

  const handleDelete = async (id) => {
    try {
      setError('');
      setSuccess('');
      await firebaseService.deleteClient(id);
      await loadClients();
      setSuccess('Client supprime avec succes.');
    } catch (e) {
      setError(getFirebaseMessage(e));
    }
  };

  return (
    <>
      <Typography variant="h5" sx={{ mb: 2 }}>Gestion des clients</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
      <ClientForm onSubmit={handleCreateClient} />

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Liste clients</Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Telephone</TableCell>
              <TableCell>Adresse</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.id}>
                <TableCell>{client.nom}</TableCell>
                <TableCell>{client.email}</TableCell>
                <TableCell>{client.tel}</TableCell>
                <TableCell>{client.adresse}</TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1}>
                    <Button size="small" color="error" onClick={() => handleDelete(client.id)}>
                      Supprimer
                    </Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </>
  );
};

export default ClientsPage;
