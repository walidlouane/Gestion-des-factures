import { useMemo, useState } from 'react';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const validationSchema = Yup.object({
  nom: Yup.string().required('Nom obligatoire'),
  email: Yup.string().email('Email invalide').required('Email obligatoire'),
  tel: Yup.string().required('Telephone obligatoire'),
  adresse: Yup.string().required('Adresse obligatoire')
});

const ClientForm = ({ onSubmit, initialValues, title = 'Nouveau client' }) => {
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitWithTimeout = async (values) => {
    let timeoutId;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error('Operation trop longue. Verifiez Firebase (regles, connexion, base) puis reessayez.'));
      }, 12000);
    });

    try {
      await Promise.race([onSubmit(values), timeoutPromise]);
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const values = useMemo(
    () =>
      initialValues || {
        nom: '',
        email: '',
        tel: '',
        adresse: ''
      },
    [initialValues]
  );

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: values,
    validationSchema,
    onSubmit: async (formValues, { resetForm }) => {
      try {
        setSubmitError('');
        setIsSubmitting(true);
        await submitWithTimeout(formValues);
        if (!initialValues) {
          resetForm();
        }
      } catch (error) {
        setSubmitError(error?.message || 'Creation client impossible');
      } finally {
        setIsSubmitting(false);
      }
    }
  });

  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>{title}</Typography>
      {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
      <Box component="form" onSubmit={formik.handleSubmit}>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          <Box>
            <TextField
              fullWidth
              label="Nom"
              name="nom"
              value={formik.values.nom}
              onChange={formik.handleChange}
              error={formik.touched.nom && Boolean(formik.errors.nom)}
              helperText={formik.touched.nom && formik.errors.nom}
            />
          </Box>
          <Box>
            <TextField
              fullWidth
              label="Email"
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
            />
          </Box>
          <Box>
            <TextField
              fullWidth
              label="Telephone"
              name="tel"
              value={formik.values.tel}
              onChange={formik.handleChange}
              error={formik.touched.tel && Boolean(formik.errors.tel)}
              helperText={formik.touched.tel && formik.errors.tel}
            />
          </Box>
          <Box>
            <TextField
              fullWidth
              label="Adresse"
              name="adresse"
              value={formik.values.adresse}
              onChange={formik.handleChange}
              error={formik.touched.adresse && Boolean(formik.errors.adresse)}
              helperText={formik.touched.adresse && formik.errors.adresse}
            />
          </Box>
          <Box sx={{ gridColumn: { xs: '1', md: '1 / -1' } }}>
            <Button variant="contained" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

export default ClientForm;
