import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const currency = (value) => `${Number(value || 0).toFixed(2)} MAD`;

export const generateInvoicePdf = (invoice, client) => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text('FACTURE', 14, 20);

  doc.setFontSize(11);
  doc.text('Entreprise Demo SARL', 14, 30);
  doc.text('Email: contact@demo.ma', 14, 36);
  doc.text('Tel: +212 6 00 00 00 00', 14, 42);

  doc.text(`Numero: ${invoice.numero}`, 140, 30);
  doc.text(`Date: ${invoice.date_creation}`, 140, 36);
  doc.text(`Statut: ${invoice.statut}`, 140, 42);

  doc.text('Client:', 14, 56);
  doc.text(`${client?.nom || 'N/A'}`, 14, 62);
  doc.text(`${client?.email || ''}`, 14, 68);
  doc.text(`${client?.tel || ''}`, 14, 74);
  doc.text(`${client?.adresse || ''}`, 14, 80);

  autoTable(doc, {
    startY: 90,
    head: [['Designation', 'Qte', 'PU', 'Remise %', 'Total Ligne']],
    body: (invoice.articles || []).map((item) => [
      item.designation,
      item.quantity,
      currency(item.unitPrice),
      item.lineDiscount || 0,
      currency(item.totalLine)
    ])
  });

  const y = doc.lastAutoTable.finalY + 10;
  doc.text(`Total HT: ${currency(invoice.total_ht)}`, 140, y);
  doc.text(`TVA: ${currency(invoice.tva)}`, 140, y + 6);
  doc.text(`Total TTC: ${currency(invoice.total_ttc)}`, 140, y + 12);

  doc.text('Signature', 14, y + 25);
  doc.line(14, y + 27, 70, y + 27);

  doc.save(`facture-${invoice.numero}.pdf`);
};
