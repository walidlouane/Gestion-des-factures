import React, { useState } from 'react';
import { AppBar, Box, Container, Toolbar, IconButton, Typography } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';
import { Outlet } from 'react-router-dom';
import Sidebar, { DRAWER_WIDTH } from './Sidebar';
import './AppLayout.css';

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleToggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
          minHeight: '100vh',
        }}
        className="content-wrapper"
      >
        {/* Top Bar */}
        <AppBar
          position="fixed"
          sx={{
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            color: '#333',
            boxShadow: '0 2px 16px rgba(0,0,0,0.08)',
            left: { xs: 0, md: DRAWER_WIDTH },
            right: 0,
            width: { xs: '100%', md: `calc(100% - ${DRAWER_WIDTH}px)` },
            transition: 'all 0.3s ease',
            border: '1px solid rgba(0,0,0,0.05)',
          }}
          className="top-bar"
        >
          <Toolbar sx={{ justifyContent: 'space-between' }}>
            <IconButton
              color="inherit"
              onClick={handleToggleSidebar}
              sx={{
                display: { xs: 'block', md: 'none' },
                color: '#10b981',
                '&:hover': {
                  backgroundColor: 'rgba(124, 58, 237, 0.1)',
                },
                transition: 'all 0.3s ease',
              }}
              className="menu-toggle-btn"
            >
              <MenuIcon fontSize="large" />
            </IconButton>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
              background: 'linear-gradient(135deg, #10b981 0%, #64748b 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                display: { xs: 'none', sm: 'block' },
              }}
            >
              Gestion des Factures
            </Typography>
            <Box sx={{ flex: 1 }} />
            {/* Decorative element */}
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #10b981 0%, #64748b 100%)',
                display: { xs: 'none', sm: 'flex' },
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '20px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'scale(1.1) rotate(10deg)',
                  boxShadow: '0 8px 24px rgba(124, 58, 237, 0.2)',
                },
              }}
            >
              💼
            </Box>
          </Toolbar>
        </AppBar>

        {/* Page Content */}
        <Box
          component="main"
          sx={{
            flex: 1,
            pt: { xs: '80px', md: '80px' },
            pb: 3,
            px: { xs: 2, sm: 3 },
            overflow: 'auto',
          }}
          className="page-container"
        >
          <Container maxWidth="xl" sx={{ py: 3 }}>
            <Box className="page-transition">
              <Outlet />
            </Box>
          </Container>
        </Box>
      </Box>
    </Box>
  );
};

export default AppLayout;
