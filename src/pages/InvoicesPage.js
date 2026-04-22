import { useEffect, useState } from 'react';
import { Alert, Typography } from '@mui/material';
import InvoiceForm from '../components/InvoiceForm';
import InvoiceTable from '../components/InvoiceTable';
import { firebaseService } from '../services/firebaseService';
import { jsonService } from '../services/jsonService';

const InvoicesPage = () => {
  const [clients, setClients] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [nextClients, nextInvoices, nextArticles, nextCategories] = await Promise.all([
        firebaseService.getClients(),
        firebaseService.getInvoices(),
        jsonService.getArticles(),
        jsonService.getCategories()
      ]);

      setClients(nextClients);
      setInvoices(nextInvoices);
      setArticles(nextArticles);
      setCategories(nextCategories);
      setError('');
    } catch (e) {
      setError(e.message || 'Erreur de chargement');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateInvoice = async (payload) => {
    await firebaseService.createInvoice(payload);
    await loadData();
  };

  return (
    <>
      <Typography variant="h5" sx={{ mb: 2 }}>Gestion des factures</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <InvoiceForm
        clients={clients}
        articles={articles}
        categories={categories}
        onSubmit={handleCreateInvoice}
      />

      <InvoiceTable invoices={invoices} clients={clients} />
    </>
  );
};

export default InvoicesPage;
