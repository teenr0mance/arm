import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Chip,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Search as SearchIcon,
  Book as BookIcon,
  Category as CategoryIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import ArticleForm from './ArticleForm';

const KnowledgeBase = () => {
  // Состояния
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  
  // Форма статьи
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [selectedArticle, setSelectedArticle] = useState(null);
  
  // Детали статьи
  const [articleDetailsOpen, setArticleDetailsOpen] = useState(false);
  const [viewingArticle, setViewingArticle] = useState(null);
  
  // Удаление
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState(null);

  // Категории
  const categories = [
    { id: '', name: 'Все категории' },
    { id: 'troubleshooting', name: 'Решение проблем' },
    { id: 'setup', name: 'Настройка оборудования' },
    { id: 'billing', name: 'Оплата и биллинг' },
    { id: 'policy', name: 'Политика компании' },
    { id: 'other', name: 'Другое' }
  ];

  // Загрузка статей
  const loadArticles = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (categoryFilter) params.append('category', categoryFilter);
      params.append('page', page + 1);
      params.append('page_size', rowsPerPage);
      
      const response = await fetch(`http://localhost:8000/api/knowledge/?${params}`);
      
      if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Обработка пагинации DRF
      if (data.results) {
        setArticles(data.results);
        setTotalCount(data.count || data.results.length);
      } else {
        setArticles(Array.isArray(data) ? data : [data]);
        setTotalCount(Array.isArray(data) ? data.length : 1);
      }
      
    } catch (err) {
      console.error('Ошибка загрузки статей:', err);
      setError(`Не удалось загрузить статьи: ${err.message}`);
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  // Увеличение счетчика просмотров
  const incrementViews = async (articleId) => {
    try {
      await fetch(`http://localhost:8000/api/knowledge/${articleId}/increment_views/`, {
        method: 'POST'
      });
    } catch (err) {
      console.error('Ошибка увеличения просмотров:', err);
    }
  };

  // Загрузка при монтировании и изменении фильтров/пагинации
  useEffect(() => {
    loadArticles();
  }, [page, rowsPerPage, categoryFilter]);

  // Обработчики
  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
    loadArticles();
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenCreateForm = () => {
    setSelectedArticle(null);
    setFormMode('create');
    setFormOpen(true);
  };

  const handleOpenEditForm = (article) => {
    setSelectedArticle(article);
    setFormMode('edit');
    setFormOpen(true);
  };

  const handleOpenDetails = (article) => {
    setViewingArticle(article);
    incrementViews(article.id);
    setArticleDetailsOpen(true);
  };

  const handleFormSuccess = (article) => {
    if (formMode === 'create') {
      setArticles(prev => [article, ...prev]);
    } else {
      setArticles(prev => prev.map(a => a.id === article.id ? article : a));
    }
  };

  const handleOpenDeleteDialog = (article) => {
    setArticleToDelete(article);
    setDeleteDialogOpen(true);
  };

  const handleDeleteArticle = async () => {
    if (!articleToDelete) return;
    
    try {
      const response = await fetch(`http://localhost:8000/api/knowledge/${articleToDelete.id}/`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setArticles(prev => prev.filter(a => a.id !== articleToDelete.id));
        setDeleteDialogOpen(false);
        setArticleToDelete(null);
        alert('Статья удалена');
      } else {
        alert('Ошибка удаления статьи');
      }
    } catch (err) {
      console.error('Ошибка удаления:', err);
      alert('Ошибка сети');
    }
  };

  // Функции для форматирования
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : categoryId;
  };

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom sx={{ mt: 2 }}>
        База знаний
      </Typography>
      
      <Typography variant="body1" color="text.secondary" paragraph>
        Справочная система с решениями типовых проблем и инструкциями
      </Typography>

      {/* Статистика */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="primary">
              {totalCount}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Всего статей
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="success.main">
              {articles.filter(a => a.is_published).length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Опубликовано
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="warning.main">
              {articles.reduce((sum, a) => sum + (a.views_count || 0), 0)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Всего просмотров
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="info.main">
              {articles.filter(a => a.category === 'troubleshooting').length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Решений проблем
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Поиск и фильтры */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <form onSubmit={handleSearch}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Поиск в базе знаний"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Введите вопрос или ключевые слова..."
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Категория</InputLabel>
                <Select
                  value={categoryFilter}
                  label="Категория"
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  {categories.map(category => (
                    <MenuItem key={category.id} value={category.id}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="contained"
                type="submit"
                startIcon={<SearchIcon />}
              >
                Найти
              </Button>
            </Grid>
          </Grid>
        </form>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenCreateForm}
          >
            Добавить статью
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadArticles}
            disabled={loading}
          >
            Обновить
          </Button>
        </Box>
      </Paper>

      {/* Список статей */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      
      {loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : articles.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center', bgcolor: 'grey.50' }}>
          <Typography color="textSecondary" gutterBottom>
            {search || categoryFilter ? 'Статьи не найдены' : 'Статьи не найдены'}
          </Typography>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />}
            onClick={handleOpenCreateForm}
            sx={{ mt: 2 }}
          >
            Добавить первую статью
          </Button>
        </Paper>
      ) : (
        <>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Заголовок</strong></TableCell>
                  <TableCell><strong>Категория</strong></TableCell>
                  <TableCell><strong>Теги</strong></TableCell>
                  <TableCell><strong>Просмотры</strong></TableCell>
                  <TableCell><strong>Обновлена</strong></TableCell>
                  <TableCell><strong>Статус</strong></TableCell>
                  <TableCell><strong>Действия</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {articles.map((article) => (
                  <TableRow 
                    key={article.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => handleOpenDetails(article)}
                  >
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {article.title}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {getCategoryName(article.category)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, maxWidth: 200 }}>
                        {article.tags && article.tags.split(', ').slice(0, 3).map(tag => (
                          <Chip key={tag} label={tag} size="small" />
                        ))}
                        {article.tags && article.tags.split(', ').length > 3 && (
                          <Chip label={`+${article.tags.split(', ').length - 3}`} size="small" />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <VisibilityIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
                        <Typography variant="body2">
                          {article.views_count || 0}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(article.updated_at)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={article.is_published ? 'Опубликована' : 'Черновик'}
                        color={article.is_published ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton 
                          size="small" 
                          onClick={() => handleOpenDetails(article)}
                          title="Просмотреть"
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                        <IconButton 
                          size="small" 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEditForm(article);
                          }}
                          title="Редактировать"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDeleteDialog(article);
                          }}
                          title="Удалить"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          
          {/* Пагинация */}
          <TablePagination
            component="div"
            count={totalCount}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage="Строк на странице:"
          />
        </>
      )}

      {/* Форма статьи */}
      <ArticleForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        article={selectedArticle}
        mode={formMode}
        onSuccess={handleFormSuccess}
      />

      {/* Диалог просмотра статьи */}
      <Dialog 
        open={articleDetailsOpen} 
        onClose={() => setArticleDetailsOpen(false)}
        maxWidth="md"
        fullWidth
      >
        {viewingArticle && (
          <>
            <DialogTitle>
              <Typography variant="h6">{viewingArticle.title}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                <Chip 
                  label={getCategoryName(viewingArticle.category)}
                  size="small"
                  sx={{ mr: 1 }}
                />
                <Chip 
                  label={viewingArticle.is_published ? 'Опубликована' : 'Черновик'}
                  color={viewingArticle.is_published ? 'success' : 'default'}
                  size="small"
                />
                <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center' }}>
                  <VisibilityIcon fontSize="small" sx={{ mr: 0.5 }} />
                  <Typography variant="caption">
                    {viewingArticle.views_count || 0} просмотров
                  </Typography>
                </Box>
              </Box>
            </DialogTitle>
            
            <DialogContent>
              <Box sx={{ mb: 3 }}>
                <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                  {viewingArticle.content}
                </Typography>
              </Box>
              
              {viewingArticle.tags && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Теги:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {viewingArticle.tags.split(', ').map(tag => (
                      <Chip key={tag} label={tag} size="small" />
                    ))}
                  </Box>
                </Box>
              )}
              
              <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                <Typography variant="caption" color="text.secondary">
                  Создана: {formatDate(viewingArticle.created_at)} | 
                  Обновлена: {formatDate(viewingArticle.updated_at)}
                </Typography>
              </Box>
            </DialogContent>
            
            <DialogActions>
              <Button onClick={() => setArticleDetailsOpen(false)}>
                Закрыть
              </Button>
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={() => {
                  setArticleDetailsOpen(false);
                  handleOpenEditForm(viewingArticle);
                }}
              >
                Редактировать
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Диалог подтверждения удаления */}
      <Dialog 
        open={deleteDialogOpen} 
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Подтверждение удаления</DialogTitle>
        <DialogContent>
          {articleToDelete && (
            <Typography>
              Вы уверены, что хотите удалить статью 
              <strong> "{articleToDelete.title}"</strong>?
              <br />
              <Typography variant="caption" color="error">
                Это действие нельзя отменить!
              </Typography>
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            Отмена
          </Button>
          <Button 
            variant="contained" 
            color="error"
            onClick={handleDeleteArticle}
          >
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default KnowledgeBase;