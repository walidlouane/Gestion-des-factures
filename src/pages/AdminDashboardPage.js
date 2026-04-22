import { useEffect, useMemo, useState } from 'react';
import { Alert, Paper, Typography } from '@mui/material';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import KpiCards from '../components/KpiCards';
import InvoiceTable from '../components/InvoiceTable';
import { useAuth } from '../contexts/AuthContext';
import { firebaseService } from '../services/firebaseService';

const buildStats = (invoices) => {
  const totalInvoices = invoices.length;
  const totalPaid = invoices
    .filter((i) => i.statut === 'Payee')
    .reduce((sum, i) => sum + Number(i.total_ttc || 0), 0);
  const pending = invoices.filter((i) => i.statut === 'En attente').length;
  const rejected = invoices.filter((i) => i.statut === 'Rejetee').length;
  const avgInvoice = totalInvoices
    ? invoices.reduce((sum, i) => sum + Number(i.total_ttc || 0), 0) / totalInvoices
    : 0;

  return { totalInvoices, totalPaid, pending, rejected, avgInvoice };
};

const buildMonthlyData = (invoices) => {
  const byMonth = invoices.reduce((acc, invoice) => {
    const key = String(invoice.date_creation || '').slice(0, 7) || 'N/A';
    acc[key] = (acc[key] || 0) + Number(invoice.total_ttc || 0);
    return acc;
  }, {});

  return Object.entries(byMonth).map(([month, amount]) => ({ month, amount }));
};

const AdminDashboardPage = () => {
  const { currentUser } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [nextInvoices, nextClients] = await Promise.all([
        firebaseService.getInvoices(),
        firebaseService.getClients()
      ]);
      setInvoices(nextInvoices);
      setClients(nextClients);
      setError('');
    } catch (e) {
      setError(e?.message || 'Erreur de chargement du dashboard admin');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleValidate = async (id) => {
    try {
      await firebaseService.validateInvoiceByAdmin(id, currentUser?.email || 'admin');
      await loadData();
      setError('');
    } catch (e) {
      setError(e?.message || 'Validation impossible');
    }
  };

  const handleStatusChange = async (id, statut) => {
    try {
      await firebaseService.updateInvoiceStatus(id, statut);
      await loadData();
      setError('');
    } catch (e) {
      setError(e?.message || 'Mise a jour du statut impossible');
    }
  };

  const stats = useMemo(() => buildStats(invoices), [invoices]);
  const chartData = useMemo(() => buildMonthlyData(invoices), [invoices]);

  return (
    <>
      <Typography variant="h5" sx={{ mb: 2 }}>Dashboard Admin</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <KpiCards stats={stats} />

      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Visualisation statistique</Typography>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData}>
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="amount" fill="#1d4ed8" />
          </BarChart>
        </ResponsiveContainer>
      </Paper>

      <InvoiceTable
        invoices={invoices}
        clients={clients}
        showValidateButton
        onValidate={handleValidate}
        onStatusChange={handleStatusChange}
      />
    </>
  );
};

export default AdminDashboardPage;
