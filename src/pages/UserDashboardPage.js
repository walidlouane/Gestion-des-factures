import { useEffect, useMemo, useState } from 'react';
import { Alert, Paper, Typography, Box, Grid } from '@mui/material';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import KpiCards from '../components/KpiCards';
import { firebaseService } from '../services/firebaseService';
import './DashboardPage.css';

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

const UserDashboardPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadInvoices = async () => {
      try {
        const data = await firebaseService.getInvoices();
        setInvoices(data);
        setError('');
      } catch (e) {
        setError(e?.message || 'Erreur de chargement du dashboard');
      }
    };

    loadInvoices();
  }, []);

  const stats = useMemo(() => buildStats(invoices), [invoices]);
  const chartData = useMemo(() => buildMonthlyData(invoices), [invoices]);

  return (
    <Box className="dashboard-page">
      {/* Header */}
      <Box sx={{ mb: 4 }}>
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
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Bienvenue! Voici un aperçu de vos factures
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            borderRadius: '12px',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
          }}
        >
          {error}
        </Alert>
      )}

      {/* KPI Cards */}
      <KpiCards stats={stats} />

      {/* Chart */}
      <Paper
        sx={{
          p: 3,
          borderRadius: '16px',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(0, 0, 0, 0.05)',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
          mt: 3,
        }}
        className="chart-card"
      >
        <Typography
          variant="h6"
          sx={{
            mb: 3,
            fontWeight: 700,
            color: '#1f2937',
          }}
        >
          Chiffre d'affaires mensuel
        </Typography>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
          >
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
            <XAxis
              dataKey="month"
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
            />
            <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
            <Tooltip
              contentStyle={{
                background: 'rgba(255,255,255,0.95)',
                border: '1px solid rgba(0,0,0,0.1)',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              }}
              cursor={{ stroke: '#10b981', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="amount"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ fill: '#10b981', r: 5 }}
              activeDot={{ r: 7 }}
              isAnimationActive={true}
            />
          </LineChart>
        </ResponsiveContainer>
      </Paper>
    </Box>
  );
};

export default UserDashboardPage;
