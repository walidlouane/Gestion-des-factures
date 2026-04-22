import { Box, Paper, Typography } from '@mui/material';

const KpiCards = ({ stats }) => {
  const cards = [
    {
      label: 'Total Factures',
      value: stats.totalInvoices,
      icon: '📋',
      color: '#10b981',
      gradient: 'linear-gradient(135deg, rgba(124, 58, 237, 0.08) 0%, rgba(146, 64, 14, 0.04) 100%)',
    },
    {
      label: 'Total Encaissé',
      value: `${stats.totalPaid.toFixed(2)} MAD`,
      icon: '💰',
      color: '#10b981',
      gradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)',
    },
    {
      label: 'En Attente',
      value: stats.pending,
      icon: '⏱️',
      color: '#f59e0b',
      gradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(245, 158, 11, 0.05) 100%)',
    },
    {
      label: 'Rejetées',
      value: stats.rejected,
      icon: '❌',
      color: '#ef4444',
      gradient: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)',
    },
    {
      label: 'Montant Moyen',
      value: `${stats.avgInvoice.toFixed(2)} MAD`,
      icon: '📊',
      color: '#3b82f6',
      gradient: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)',
    },
  ];

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 3,
        mb: 4,
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(2, 1fr)',
          lg: 'repeat(5, 1fr)',
        },
      }}
      className="kpi-cards-grid"
    >
      {cards.map((card, index) => (
        <Paper
          key={card.label}
          sx={{
            p: 2.5,
            borderRadius: '16px',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(0, 0, 0, 0.05)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.23, 1, 0.32, 1)',
            position: 'relative',
            overflow: 'hidden',
            animation: `cardSlideIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${0.1 * (index + 1)}s backwards`,
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: card.gradient,
              opacity: 0.5,
              zIndex: 0,
            },
            '&:hover': {
              transform: 'translateY(-8px)',
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.12)',
            },
          }}
          elevation={0}
          className="kpi-card"
        >
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Box
              sx={{
                fontSize: '32px',
                mb: 1.5,
                animation: `iconFloat 2s ease-in-out infinite`,
                animationDelay: `${0.1 * (index + 1)}s`,
              }}
              className="kpi-card-icon"
            >
              {card.icon}
            </Box>
            <Typography
              variant="body2"
              sx={{
                color: '#6b7280',
                fontWeight: 500,
                fontSize: '12px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                mb: 0.75,
              }}
              className="kpi-card-label"
            >
              {card.label}
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                fontSize: '24px',
                background: card.color,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                color: card.color,
              }}
              className="kpi-card-value"
            >
              {card.value}
            </Typography>
          </Box>
        </Paper>
      ))}
    </Box>
  );
};

export default KpiCards;
