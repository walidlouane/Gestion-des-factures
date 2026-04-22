import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { jsonService } from '../services/jsonService';

const SettingsPage = () => {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [articleForm, setArticleForm] = useState({ designation: '', prix_unitaire: '', categorie_id: '' });
  const [categoryForm, setCategoryForm] = useState({ nom: '' });

  const loadData = async () => {
    const [nextArticles, nextCategories] = await Promise.all([
      jsonService.getArticles(),
      jsonService.getCategories()
    ]);

    setArticles(nextArticles);
    setCategories(nextCategories);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateCategory = async () => {
    if (!categoryForm.nom.trim()) {
      return;
    }
    await jsonService.createCategory({ nom: categoryForm.nom });
    setCategoryForm({ nom: '' });
    await loadData();
  };

  const handleCreateArticle = async () => {
    if (!articleForm.designation.trim() || !articleForm.prix_unitaire || !articleForm.categorie_id) {
      return;
    }

    await jsonService.createArticle({
      designation: articleForm.designation,
      prix_unitaire: Number(articleForm.prix_unitaire),
      categorie_id: Number(articleForm.categorie_id)
    });

    setArticleForm({ designation: '', prix_unitaire: '', categorie_id: '' });
    await loadData();
  };

  const handleDeleteArticle = async (id) => {
    await jsonService.deleteArticle(id);
    await loadData();
  };

  const handleDeleteCategory = async (id) => {
    await jsonService.deleteCategory(id);
    await loadData();
  };

  return (
    <>
      <Typography variant="h5" sx={{ mb: 2 }}>Parametres (JSON Server)</Typography>

      <Box sx={{ display: 'grid', gap: 2, mb: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <Box>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>CRUD Categories</Typography>
            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
              <TextField
                fullWidth
                label="Nom categorie"
                value={categoryForm.nom}
                onChange={(e) => setCategoryForm({ nom: e.target.value })}
              />
              <Button variant="contained" onClick={handleCreateCategory}>Ajouter</Button>
            </Stack>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Nom</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>{category.id}</TableCell>
                    <TableCell>{category.nom}</TableCell>
                    <TableCell>
                      <Button size="small" color="error" onClick={() => handleDeleteCategory(category.id)}>
                        Supprimer
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Box>

        <Box>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>CRUD Articles</Typography>
            <Stack spacing={1} sx={{ mb: 2 }}>
              <TextField
                label="Designation"
                value={articleForm.designation}
                onChange={(e) => setArticleForm((prev) => ({ ...prev, designation: e.target.value }))}
              />
              <TextField
                label="Prix unitaire"
                type="number"
                value={articleForm.prix_unitaire}
                onChange={(e) => setArticleForm((prev) => ({ ...prev, prix_unitaire: e.target.value }))}
              />
              <TextField
                label="Categorie ID"
                type="number"
                value={articleForm.categorie_id}
                onChange={(e) => setArticleForm((prev) => ({ ...prev, categorie_id: e.target.value }))}
              />
              <Button variant="contained" onClick={handleCreateArticle}>Ajouter Article</Button>
            </Stack>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Designation</TableCell>
                  <TableCell>PU</TableCell>
                  <TableCell>Cat ID</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {articles.map((article) => (
                  <TableRow key={article.id}>
                    <TableCell>{article.id}</TableCell>
                    <TableCell>{article.designation}</TableCell>
                    <TableCell>{article.prix_unitaire}</TableCell>
                    <TableCell>{article.categorie_id}</TableCell>
                    <TableCell>
                      <Button size="small" color="error" onClick={() => handleDeleteArticle(article.id)}>
                        Supprimer
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Box>
      </Box>
    </>
  );
};

export default SettingsPage;
