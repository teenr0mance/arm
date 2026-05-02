import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Box,
  Typography,
  Chip,
  Autocomplete
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Book as BookIcon
} from '@mui/icons-material';

const ArticleForm = ({ open, onClose, article, onSuccess, mode = 'create' }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  
  //данные формы
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'troubleshooting',
    tags: [],
    is_published: true
  });

  //категории
  const categories = [
    { value: 'troubleshooting', label: 'Решение проблем' },
    { value: 'setup', label: 'Настройка оборудования' },
    { value: 'billing', label: 'Оплата и биллинг' },
    { value: 'policy', label: 'Политика компании' },
    { value: 'other', label: 'Другое' }
  ];

  //
  useEffect(() => {
    if (article && mode === 'edit') {
      setFormData({
        title: article.title || '',
        content: article.content || '',
        category: article.category || 'troubleshooting',
        tags: article.tags ? article.tags.split(', ').filter(tag => tag.trim()) : [],
        is_published: article.is_published !== false
      });
    } else {
      //сброс формы
      setFormData({
        title: '',
        content: '',
        category: 'troubleshooting',
        tags: [],
        is_published: true
      });
    }
    setTagsInput('');
    setError('');
  }, [article, mode, open]);

  //изменения полей
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'is_published' ? value === 'true' : value
    }));
  };

  //добавление тега
  const handleAddTag = () => {
    const tag = tagsInput.trim();
    if (tag && !formData.tags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }));
      setTagsInput('');
    }
  };

  //удаление тега
  const handleRemoveTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  //валидация
  const validateForm = () => {
    if (!formData.title.trim()) {
      return 'Введите заголовок статьи';
    }
    if (!formData.content.trim()) {
      return 'Введите содержание статьи';
    }
    if (!formData.category) {
      return 'Выберите категорию';
    }
    return null;
  };

  //отправка формы
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }
    
    setError('');
    setLoading(true);

    try {
      const url = mode === 'edit' 
        ? `http://localhost:8000/api/knowledge/${article.id}/`
        : 'http://localhost:8000/api/knowledge/';
      
      const method = mode === 'edit' ? 'PUT' : 'POST';
      
      //данные для отправки
      const requestData = {
        ...formData,
        tags: formData.tags.join(', ')
      };
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
      });

      if (response.ok) {
        const savedArticle = await response.json();
        showNotification(
          mode === 'edit' ? 'Статья обновлена' : 'Статья создана',
          'success'
        );
        onSuccess(savedArticle);
        onClose();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Ошибка сохранения статьи');
      }
    } catch (err) {
      setError('Ошибка соединения с сервером');
      console.error('Ошибка:', err);
    } finally {
      setLoading(false);
    }
  };

  //уведомления на экране
  const showNotification = (message, type) => {
    alert(`${type === 'success' ? '' : ''} ${message}`);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center">
          {mode === 'edit' ? (
            <EditIcon sx={{ mr: 1, color: 'primary.main' }} />
          ) : (
            <AddIcon sx={{ mr: 1, color: 'primary.main' }} />
          )}
          <Typography variant="h6">
            {mode === 'edit' ? 'Редактирование статьи' : 'Создание новой статьи'}
          </Typography>
        </Box>
      </DialogTitle>
      
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <TextField
            fullWidth
            label="Заголовок статьи *"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            sx={{ mb: 2 }}
            placeholder="Например: Как настроить Wi-Fi роутер"
          />
          
          <TextField
            fullWidth
            label="Содержание статьи *"
            name="content"
            value={formData.content}
            onChange={handleChange}
            required
            multiline
            rows={8}
            sx={{ mb: 2 }}
            placeholder="Подробное описание решения проблемы или инструкция..."
          />
          
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Категория *</InputLabel>
            <Select
              name="category"
              value={formData.category}
              onChange={handleChange}
              label="Категория *"
              required
            >
              {categories.map(category => (
                <MenuItem key={category.value} value={category.value}>
                  {category.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          {/* Теги */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Теги (через запятую)
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
              <TextField
                fullWidth
                size="small"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Введите тег и нажмите Enter"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
              />
              <Button 
                variant="outlined" 
                onClick={handleAddTag}
                disabled={!tagsInput.trim()}
              >
                Добавить
              </Button>
            </Box>
            
            {/* Список добавленных тегов */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
              {formData.tags.map(tag => (
                <Chip
                  key={tag}
                  label={tag}
                  onDelete={() => handleRemoveTag(tag)}
                  size="small"
                />
              ))}
            </Box>
          </Box>
          
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Статус публикации</InputLabel>
            <Select
              name="is_published"
              value={formData.is_published.toString()}
              onChange={handleChange}
              label="Статус публикации"
            >
              <MenuItem value="true">Опубликована</MenuItem>
              <MenuItem value="false">Черновик</MenuItem>
            </Select>
          </FormControl>
          
          <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              * Поля, обязательные для заполнения
              <br />
              Совет: Используйте Markdown для форматирования текста
            </Typography>
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={onClose} disabled={loading}>
            Отмена
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : (mode === 'edit' ? <EditIcon /> : <AddIcon />)}
          >
            {loading ? 'Сохранение...' : (mode === 'edit' ? 'Сохранить изменения' : 'Создать статью')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ArticleForm;