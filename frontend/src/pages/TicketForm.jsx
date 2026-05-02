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
  Autocomplete,
  Grid,
  Paper
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Person as PersonIcon
} from '@mui/icons-material';

const TicketForm = ({ open, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [clientSearch, setClientSearch] = useState('');
  const [clientLoading, setClientLoading] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientDetails, setClientDetails] = useState(null);
  const [error, setError] = useState('');
  
  // Данные формы
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    client: '',
    category: 'no_internet',
    priority: 3
  });

  // Загружаем клиентов при поиске
  useEffect(() => {
    const searchClients = async () => {
      if (clientSearch.length < 2) {
        setClients([]);
        return;
      }
      
      try {
        setClientLoading(true);
        const params = new URLSearchParams({ search: clientSearch });
        const response = await fetch(`http://localhost:8000/api/clients/?${params}`);
        
        if (response.ok) {
          const data = await response.json();
          setClients(Array.isArray(data) ? data : (data.results || []));
        }
      } catch (err) {
        console.error('Ошибка поиска клиентов:', err);
      } finally {
        setClientLoading(false);
      }
    };
    
    const timeoutId = setTimeout(searchClients, 300);
    return () => clearTimeout(timeoutId);
  }, [clientSearch]);

  // Загружаем детали выбранного клиента
  useEffect(() => {
    const loadClientDetails = async () => {
      if (!selectedClient) {
        setClientDetails(null);
        return;
      }
      
      try {
        const response = await fetch(`http://localhost:8000/api/clients/${selectedClient.id}/`);
        if (response.ok) {
          const data = await response.json();
          setClientDetails(data);
          
          // Автозаполнение некоторых полей
          setFormData(prev => ({
            ...prev,
            client: selectedClient.id,
            title: prev.title || `Проблема у клиента ${data.full_name}`,
            description: prev.description || `Клиент: ${data.full_name}\nАдрес: ${data.address}\nТелефон: ${data.phone}\n\nОписание проблемы: `
          }));
        }
      } catch (err) {
        console.error('Ошибка загрузки клиента:', err);
      }
    };
    
    loadClientDetails();
  }, [selectedClient]);

  // Обработчик изменения полей формы
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Отправка формы
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Валидация
    if (!formData.client) {
      setError('Выберите клиента');
      return;
    }
    if (!formData.title.trim()) {
      setError('Введите заголовок проблемы');
      return;
    }
    if (!formData.description.trim()) {
      setError('Введите описание проблемы');
      return;
    }
    
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/tickets/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          client: formData.client,
          category: formData.category,
          priority: parseInt(formData.priority)
        })
      });

      if (response.ok) {
        const newTicket = await response.json();
        alert(`✅ Тикет #${newTicket.id} создан успешно!`);
        onSuccess(newTicket);
        handleClose();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Ошибка создания тикета');
      }
    } catch (err) {
      setError('Ошибка соединения с сервером');
      console.error('Ошибка:', err);
    } finally {
      setLoading(false);
    }
  };

  // Закрытие формы
  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      client: '',
      category: 'no_internet',
      priority: 3
    });
    setSelectedClient(null);
    setClientDetails(null);
    setClientSearch('');
    setClients([]);
    setError('');
    onClose();
  };

  // Категории проблем
  const categories = [
    { value: 'no_internet', label: 'Нет интернета' },
    { value: 'slow_speed', label: 'Низкая скорость' },
    { value: 'no_tv', label: 'Проблема с ТВ' },
    { value: 'equipment', label: 'Оборудование' },
    { value: 'billing', label: 'Биллинг' },
    { value: 'other', label: 'Другое' }
  ];

  // Приоритеты
  const priorities = [
    { value: 1, label: 'Критический' },
    { value: 2, label: 'Высокий' },
    { value: 3, label: 'Средний' },
    { value: 4, label: 'Низкий' }
  ];

  // Время на решение по SLA
  const getSLATime = (priority) => {
    switch(parseInt(priority)) {
      case 1: return '2 часа';
      case 2: return '8 часов';
      case 3: return '1 день';
      case 4: return '3 дня';
      default: return 'Не указано';
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center">
          <AddIcon sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6">Создание нового тикета</Typography>
        </Box>
      </DialogTitle>
      
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          {/* ПОИСК КЛИЕНТА */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              1. Выберите клиента
            </Typography>
            
            <Autocomplete
              options={clients}
              getOptionLabel={(option) => 
                `${option.contract_number} - ${option.full_name} (${option.phone})`
              }
              loading={clientLoading}
              value={selectedClient}
              onChange={(event, newValue) => {
                setSelectedClient(newValue);
              }}
              onInputChange={(event, newInputValue) => {
                setClientSearch(newInputValue);
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Поиск клиента"
                  placeholder="Введите ФИО, телефон или номер договора..."
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} />,
                    endAdornment: (
                      <React.Fragment>
                        {clientLoading ? <CircularProgress color="inherit" size={20} /> : null}
                        {params.InputProps.endAdornment}
                      </React.Fragment>
                    ),
                  }}
                />
              )}
              renderOption={(props, option) => (
                <li {...props}>
                  <Box>
                    <Typography variant="body2">
                      {option.full_name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {option.contract_number} • {option.phone} • {option.address}
                    </Typography>
                  </Box>
                </li>
              )}
            />
            
            {/* ИНФОРМАЦИЯ О ВЫБРАННОМ КЛИЕНТЕ */}
            {clientDetails && (
              <Paper sx={{ p: 2, mt: 2, bgcolor: 'primary.50' }}>
                <Grid container spacing={1}>
                  <Grid item xs={12}>
                    <Box display="flex" alignItems="center">
                      <PersonIcon fontSize="small" sx={{ mr: 1 }} />
                      <Typography variant="subtitle2">
                        {clientDetails.full_name}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Договор
                    </Typography>
                    <Typography variant="body2">
                      {clientDetails.contract_number}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Телефон
                    </Typography>
                    <Typography variant="body2">
                      {clientDetails.phone}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Адрес
                    </Typography>
                    <Typography variant="body2">
                      {clientDetails.address}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Тариф
                    </Typography>
                    <Typography variant="body2">
                      {clientDetails.tariff}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Баланс
                    </Typography>
                    <Typography variant="body2" color={clientDetails.balance < 0 ? 'error.main' : 'success.main'}>
                      {clientDetails.balance} ₽
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            )}
          </Box>
          
          {/* ДЕТАЛИ ПРОБЛЕМЫ */}
          <Typography variant="subtitle1" gutterBottom>
            2. Опишите проблему
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Заголовок проблемы *"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Например: Нет интернета в квартире"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Подробное описание *"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                multiline
                rows={6}
                placeholder="Опишите проблему детально..."
                helperText="Включите: время возникновения, симптомы, что уже пробовали"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Категория</InputLabel>
                <Select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  label="Категория"
                >
                  {categories.map(cat => (
                    <MenuItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Приоритет</InputLabel>
                <Select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  label="Приоритет"
                >
                  {priorities.map(pri => (
                    <MenuItem key={pri.value} value={pri.value}>
                      {pri.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          
          {/* ИНФОРМАЦИЯ О SLA */}
          <Paper sx={{ p: 2, mt: 2, bgcolor: 'grey.50' }}>
            <Typography variant="subtitle2" gutterBottom>
              Информация о SLA
            </Typography>
            <Grid container spacing={1}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Время на решение:
                </Typography>
                <Typography variant="body1">
                  {getSLATime(formData.priority)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Категория:
                </Typography>
                <Typography variant="body1">
                  {categories.find(c => c.value === formData.category)?.label || formData.category}
                </Typography>
              </Grid>
              {selectedClient && (
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">
                    Тикет будет создан для клиента: {selectedClient.full_name}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Paper>
        </DialogContent>
        
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={handleClose} disabled={loading}>
            Отмена
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading || !formData.client}
            startIcon={loading ? <CircularProgress size={20} /> : <AddIcon />}
          >
            {loading ? 'Создание...' : 'Создать тикет'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default TicketForm;