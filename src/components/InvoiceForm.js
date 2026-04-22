import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { computeInvoiceTotals } from '../utils/invoiceCalculations';

const emptyLine = {
  articleId: '',
  designation: '',
  quantity: 1,
  unitPrice: 0,
  lineDiscount: 0,
  categoryId: ''
};

const METHOD_LABELS = {
  HT_TVA: 'Methode 1: HT + TVA 20%',
  LINE_DISCOUNT: 'Methode 2: Remise par ligne',
  GLOBAL_DISCOUNT: 'Methode 3: Remise globale',
  CATEGORY_TAX: 'Methode 4: TVA par categorie'
};

const InvoiceForm = ({ clients, articles, categories, onSubmit }) => {
  const [form, setForm] = useState({
    client_id: '',
    method: 'HT_TVA',
    globalDiscount: 0,
    date_depot: '',
    date_encaissement: '',
    type_virement: '',
    statut: 'En attente',
    lines: [{ ...emptyLine }]
  });

  const categoriesById = useMemo(
    () => categories.reduce((acc, cat) => ({ ...acc, [String(cat.id)]: cat.nom }), {}),
    [categories]
  );

  const totals = computeInvoiceTotals({
    lines: form.lines,
    method: form.method,
    globalDiscount: form.globalDiscount,
    categoriesById
  });

  const updateLine = (index, key, value) => {
    const next = [...form.lines];
    next[index] = { ...next[index], [key]: value };

    if (key === 'articleId') {
      const selected = articles.find((item) => String(item.id) === String(value));
      if (selected) {
        next[index] = {
          ...next[index],
          articleId: String(selected.id),
          designation: selected.designation,
          unitPrice: Number(selected.prix_unitaire),
          categoryId: String(selected.categorie_id || '')
        };
      }
    }

    setForm((prev) => ({ ...prev, lines: next }));
  };

  const addLine = () => {
    setForm((prev) => ({ ...prev, lines: [...prev.lines, { ...emptyLine }] }));
  };

  const removeLine = (index) => {
    if (form.lines.length === 1) {
      return;
    }
    setForm((prev) => ({ ...prev, lines: prev.lines.filter((_, i) => i !== index) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.client_id || !form.lines.length) {
      return;
    }

    const payload = {
      numero: `FAC-${Date.now()}`,
      date_creation: new Date().toISOString().slice(0, 10),
      client_id: form.client_id,
      articles: totals.lines,
      total_ht: totals.totalHt,
      tva: totals.tva,
      total_ttc: totals.totalTtc,
      statut: form.statut,
      date_depot: form.date_depot,
      date_encaissement: form.date_encaissement,
      type_virement: form.type_virement,
      validated_by_admin: false,
      method: form.method,
      globalDiscount: Number(form.globalDiscount || 0)
    };

    await onSubmit(payload);
    setForm({
      client_id: '',
      method: 'HT_TVA',
      globalDiscount: 0,
      date_depot: '',
      date_encaissement: '',
      type_virement: '',
      statut: 'En attente',
      lines: [{ ...emptyLine }]
    });
  };

  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>Nouvelle facture</Typography>
      <Box component="form" onSubmit={handleSubmit}>
        <Box sx={{ display: 'grid', gap: 2 }}>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <FormControl fullWidth>
              <InputLabel>Client</InputLabel>
              <Select
                value={form.client_id}
                label="Client"
                onChange={(e) => setForm((prev) => ({ ...prev, client_id: e.target.value }))}
              >
                {clients.map((client) => (
                  <MenuItem key={client.id} value={client.id}>{client.nom}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <FormControl fullWidth>
              <InputLabel>Methode de facturation</InputLabel>
              <Select
                value={form.method}
                label="Methode de facturation"
                onChange={(e) => setForm((prev) => ({ ...prev, method: e.target.value }))}
              >
                {Object.entries(METHOD_LABELS).map(([value, label]) => (
                  <MenuItem key={value} value={value}>{label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {form.method === 'GLOBAL_DISCOUNT' && (
            <Box sx={{ maxWidth: { xs: '100%', md: 360 } }}>
              <TextField
                fullWidth
                label="Remise globale %"
                type="number"
                value={form.globalDiscount}
                onChange={(e) => setForm((prev) => ({ ...prev, globalDiscount: e.target.value }))}
              />
            </Box>
          )}

          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' } }}>
            <TextField
              fullWidth
              type="date"
              label="Date depot"
              slotProps={{ inputLabel: { shrink: true } }}
              value={form.date_depot}
              onChange={(e) => setForm((prev) => ({ ...prev, date_depot: e.target.value }))}
            />
            <TextField
              fullWidth
              type="date"
              label="Date encaissement"
              slotProps={{ inputLabel: { shrink: true } }}
              value={form.date_encaissement}
              onChange={(e) => setForm((prev) => ({ ...prev, date_encaissement: e.target.value }))}
            />
            <TextField
              fullWidth
              label="Type de virement"
              value={form.type_virement}
              onChange={(e) => setForm((prev) => ({ ...prev, type_virement: e.target.value }))}
            />
          </Box>

          <Box>
            <Typography variant="subtitle1" sx={{ mt: 1, mb: 1 }}>Articles</Typography>
            <Stack spacing={1.5}>
              {form.lines.map((line, index) => (
                <Box
                  key={`${index}-${line.articleId}`}
                  sx={{
                    display: 'grid',
                    gap: 1,
                    gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr 1fr auto' },
                    alignItems: 'center'
                  }}
                >
                  <Box>
                    <FormControl fullWidth>
                      <InputLabel>Article</InputLabel>
                      <Select
                        value={line.articleId}
                        label="Article"
                        onChange={(e) => updateLine(index, 'articleId', e.target.value)}
                      >
                        {articles.map((article) => (
                          <MenuItem key={article.id} value={String(article.id)}>
                            {article.designation}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>
                  <Box>
                    <TextField
                      fullWidth
                      type="number"
                      label="Qte"
                      value={line.quantity}
                      onChange={(e) => updateLine(index, 'quantity', e.target.value)}
                    />
                  </Box>
                  <Box>
                    <TextField
                      fullWidth
                      type="number"
                      label="Prix"
                      value={line.unitPrice}
                      onChange={(e) => updateLine(index, 'unitPrice', e.target.value)}
                    />
                  </Box>
                  <Box>
                    <TextField
                      fullWidth
                      type="number"
                      label="Remise %"
                      value={line.lineDiscount}
                      onChange={(e) => updateLine(index, 'lineDiscount', e.target.value)}
                      disabled={form.method !== 'LINE_DISCOUNT'}
                    />
                  </Box>
                  <Box>
                    <IconButton onClick={() => removeLine(index)} color="error">
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>
              ))}
            </Stack>
            <Button startIcon={<AddIcon />} onClick={addLine} sx={{ mt: 1 }}>
              Ajouter une ligne
            </Button>
          </Box>

          <Box>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography>Total HT: {totals.totalHt.toFixed(2)} MAD</Typography>
              <Typography>TVA: {totals.tva.toFixed(2)} MAD</Typography>
              <Typography variant="h6">Total TTC: {totals.totalTtc.toFixed(2)} MAD</Typography>
            </Paper>
          </Box>

          <Box>
            <Button type="submit" variant="contained">Creer la facture</Button>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

export default InvoiceForm;
