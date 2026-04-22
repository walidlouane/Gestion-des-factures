import React, { useState } from 'react';
import {
  Drawer,
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Avatar,
  Typography,
  Button,
  Stack,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Business as BusinessIcon,
  Receipt as ReceiptIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  AdminPanelSettings as AdminIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Sidebar.css';

const DRAWER_WIDTH = 280;

const Sidebar = ({ open, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/admin' && location.pathname.startsWith('/admin')) {
      return location.pathname === '/admin';
    }
    return location.pathname === path;
  };

  const menuItems = currentUser?.role === 'admin'
    ? [
      { label: 'Dashboard', icon: <DashboardIcon />, path: '/admin' },
      { label: 'Utilisateurs', icon: <PeopleIcon />, path: '/admin/users' },
      { label: 'Paramètres', icon: <SettingsIcon />, path: '/admin/settings' },
    ]
    : [
      { label: 'Dashboard', icon: <DashboardIcon />, path: '/' },
      { label: 'Clients', icon: <BusinessIcon />, path: '/clients' },
      { label: 'Factures', icon: <ReceiptIcon />, path: '/invoices' },
    ];

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(135deg, #10b981 0%, #64748b 100%)',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
      }}
      className="sidebar-gradient"
    >
      {/* Decorative elements */}
      <Box className="sidebar-decoration" />

      {/* Header with close button on mobile */}
      <Box
        sx={{
          p: 2.5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '12px',
              background: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.3)',
            }}
          >
            📊
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              letterSpacing: '0.5px',
              fontSize: '18px',
            }}
          >
            Invoices
          </Typography>
        </Box>
        <Box sx={{ display: { xs: 'block', md: 'none' } }}>
          <Button
            size="small"
            sx={{ color: 'white', minWidth: 'auto' }}
            onClick={onClose}
          >
            <CloseIcon />
          </Button>
        </Box>
      </Box>

      {/* User Profile Section */}
      <Box sx={{ p: 2.5, textAlign: 'center' }}>
        <Avatar
          sx={{
            width: 64,
            height: 64,
            mx: 'auto',
            mb: 1.5,
            background: 'rgba(255,255,255,0.2)',
            border: '2px solid rgba(255,255,255,0.3)',
            fontSize: '28px',
            backdropFilter: 'blur(10px)',
          }}
        >
          👤
        </Avatar>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
          {currentUser?.email?.split('@')[0] || 'User'}
        </Typography>
        <Typography
          variant="caption"
          sx={{ opacity: 0.8, display: 'block', textTransform: 'capitalize' }}
        >
          {currentUser?.role === 'admin' ? '🔐 Admin' : '👤 User'}
        </Typography>
      </Box>

      <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.1)' }} />

      {/* Navigation Menu */}
      <List sx={{ flex: 1, px: 1.5, py: 2 }}>
        {menuItems.map((item) => (
          <ListItem key={item.path} disablePadding sx={{ mb: 1 }}>
            <ListItemButton
              component={Link}
              to={item.path}
              onClick={onClose}
              selected={isActive(item.path)}
              className={`sidebar-menu-item ${isActive(item.path) ? 'active' : ''}`}
              sx={{
                borderRadius: '12px',
                color: 'white',
                mb: 1,
                position: 'relative',
                overflow: 'hidden',
                '&.Mui-selected': {
                  background: 'rgba(255,255,255,0.15)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    height: '100%',
                    width: '4px',
                    background: '#fff',
                    borderRadius: '0 4px 4px 0',
                  },
                  '& .MuiListItemIcon-root': {
                    color: '#fff',
                    transform: 'scale(1.1)',
                  },
                },
                '&:hover': {
                  background: 'rgba(255,255,255,0.1)',
                  '& .MuiListItemIcon-root': {
                    transform: 'scale(1.05)',
                  },
                },
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              <ListItemIcon
                sx={{
                  color: 'white',
                  minWidth: 40,
                  transition: 'transform 0.3s ease',
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: '14px',
                  fontWeight: 500,
                  letterSpacing: '0.3px',
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.1)' }} />

      {/* Logout Button */}
      <Box sx={{ p: 2.5, pt: 2 }}>
        <Button
          fullWidth
          variant="contained"
          onClick={handleLogout}
          startIcon={<LogoutIcon />}
          className="logout-btn"
          sx={{
            backgroundColor: 'rgba(255,255,255,0.2)',
            color: 'white',
            borderRadius: '12px',
            fontWeight: 600,
            textTransform: 'none',
            fontSize: '14px',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.3)',
            transition: 'all 0.3s ease',
            '&:hover': {
              backgroundColor: 'rgba(255,255,255,0.3)',
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            },
          }}
        >
          Déconnexion
        </Button>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile Drawer */}
      <Drawer
        anchor="left"
        open={open}
        onClose={onClose}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            boxShadow: '-4px 0 16px rgba(0,0,0,0.1)',
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Sidebar */}
      <Box
        sx={{
          display: { xs: 'none', md: 'block' },
          width: DRAWER_WIDTH,
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          zIndex: 1000,
          boxShadow: '4px 0 16px rgba(0,0,0,0.1)',
        }}
      >
        {drawerContent}
      </Box>
    </>
  );
};

export default Sidebar;
export { DRAWER_WIDTH };
