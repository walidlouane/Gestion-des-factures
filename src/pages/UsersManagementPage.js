import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { firebaseService } from '../services/firebaseService';

const UsersManagementPage = () => {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ email: '', password: '', role: 'user', active: true });

  const loadUsers = async () => {
    try {
      const data = await firebaseService.getUsers();
      setUsers(data);
      setError('');
    } catch (e) {
      setError(e?.message || 'Erreur de chargement des utilisateurs');
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const createProfile = async () => {
    try {
      setError('');
      setSuccess('');
      const uid = await firebaseService.createUserAccountWithProfile(form);
      setSuccess(`Utilisateur cree avec succes. UID: ${uid}`);
      setForm({ email: '', password: '', role: 'user', active: true });
      await loadUsers();
    } catch (e) {
      setError(e?.message || 'Creation profil impossible');
    }
  };

  const updateRole = async (uid, role) => {
    try {
      setError('');
      setSuccess('');
      await firebaseService.updateUserProfile(uid, { role });
      setSuccess('Role utilisateur mis a jour.');
      await loadUsers();
    } catch (e) {
      setError(e?.message || 'Mise a jour du role impossible');
    }
  };

  const updateActive = async (uid, active) => {
    try {
      setError('');
      setSuccess('');
      await firebaseService.updateUserProfile(uid, { active });
      setSuccess('Etat utilisateur mis a jour.');
      await loadUsers();
    } catch (e) {
      setError(e?.message || 'Mise a jour de l etat impossible');
    }
  };

  const removeProfile = async (uid) => {
    try {
      setError('');
      setSuccess('');
      await firebaseService.deleteUserProfile(uid);
      setSuccess('Profil utilisateur supprime.');
      await loadUsers();
    } catch (e) {
      setError(e?.message || 'Suppression profil impossible');
    }
  };

  return (
    <>
      <Typography variant="h5" sx={{ mb: 2 }}>Gestion des utilisateurs</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Nouveau user (UID automatique)</Typography>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr 1fr auto' } }}>
          <TextField
            label="Email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value.trim().toLowerCase() }))}
          />
          <TextField
            label="Mot de passe"
            type="password"
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            helperText="Minimum 6 caracteres"
          />
          <FormControl>
            <InputLabel>Role</InputLabel>
            <Select
              value={form.role}
              label="Role"
              onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
            >
              <MenuItem value="user">user</MenuItem>
              <MenuItem value="admin">admin</MenuItem>
            </Select>
          </FormControl>
          <Button variant="contained" onClick={createProfile}>Creer</Button>
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>CRUD utilisateurs</Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>UID</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Actif</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => {
              const isSelf = currentUser?.uid === user.id;
              return (
                <TableRow key={user.id}>
                  <TableCell>{user.id}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                      <Select
                        value={user.role || 'user'}
                        onChange={(e) => updateRole(user.id, e.target.value)}
                        disabled={isSelf}
                      >
                        <MenuItem value="user">user</MenuItem>
                        <MenuItem value="admin">admin</MenuItem>
                      </Select>
                    </FormControl>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={Boolean(user.active ?? true)}
                      onChange={(e) => updateActive(user.id, e.target.checked)}
                    />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1}>
                      <Button
                        size="small"
                        color="error"
                        onClick={() => removeProfile(user.id)}
                        disabled={isSelf}
                      >
                        Supprimer
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Paper>
    </>
  );
};

export default UsersManagementPage;
