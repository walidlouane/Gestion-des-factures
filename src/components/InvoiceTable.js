import {
  Button,
  Chip,
  FormControl,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { generateInvoicePdf } from '../utils/pdfGenerator';

const statusColor = {
  'En attente': 'warning',
  Payee: 'success',
  Rejetee: 'error'
};

const InvoiceTable = ({ invoices, clients, onValidate, onStatusChange, showValidateButton = false }) => {
  const clientsById = clients.reduce((acc, client) => ({ ...acc, [client.id]: client }), {});

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>Historique des factures</Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Numero</TableCell>
            <TableCell>Client</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Montant TTC</TableCell>
            <TableCell>Statut</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {invoices.map((invoice) => {
            const client = clientsById[invoice.client_id];
            const color = statusColor[invoice.statut] || 'default';

            return (
              <TableRow key={invoice.id}>
                <TableCell>{invoice.numero}</TableCell>
                <TableCell>{client?.nom || '-'}</TableCell>
                <TableCell>{invoice.date_creation}</TableCell>
                <TableCell>{Number(invoice.total_ttc || 0).toFixed(2)} MAD</TableCell>
                <TableCell>
                  <Chip size="small" label={invoice.statut} color={color} />
                </TableCell>
                <TableCell>
                  <Button size="small" onClick={() => generateInvoicePdf(invoice, client)}>
                    PDF
                  </Button>
                  {showValidateButton && onStatusChange && (
                    <FormControl size="small" sx={{ minWidth: 140, mx: 1 }}>
                      <Select
                        value={invoice.statut || 'En attente'}
                        onChange={(e) => onStatusChange(invoice.id, e.target.value)}
                      >
                        <MenuItem value="En attente">En attente</MenuItem>
                        <MenuItem value="Payee">Payee</MenuItem>
                        <MenuItem value="Rejetee">Rejetee</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                  {showValidateButton && !invoice.validated_by_admin && (
                    <Button size="small" color="success" onClick={() => onValidate(invoice.id)}>
                      Valider
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Paper>
  );
};

export default InvoiceTable;
