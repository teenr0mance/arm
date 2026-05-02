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
  Grid
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon
} from '@mui/icons-material';

const ClientForm = ({ open, onClose, client, onSuccess, mode = 'create' }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Данные формы
  const [formData, setFormData] = useState({
    full_name: '',
    contract_number: '',
    address: '',
    phone: '',
    email: '',
    contract_type: 'physical',
    tariff: '',
    balance: 0
  });

  useEffect(() => {
    if (client && mode === 'edit') {
      setFormData({
        full_name: client.full_name || '',
        contract_number: client.contract_number || '',
        address: client.address || '',
        phone: client.phone || '',
        email: client.email || '',
        contract_type: client.contract_type || 'physical',
        tariff: client.tariff || '',
        balance: client.balance || 0
      });
    } else {
      //сброс формы после создания
      setFormData({
        full_name: '',
        contract_number: '',
        address: '',
        phone: '',
        email: '',
        contract_type: 'physical',
        tariff: '',
        balance: 0
      });
    }
    setError('');
  }, [client, mode, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'balance' ? parseFloat(value) || 0 : value
    }));
  };

  //валидация
  const validateForm = () => {
    if (!formData.full_name.trim()) {
      return 'Введите ФИО клиента';
    }
    if (!formData.phone.trim()) {
      return 'Введите телефон';
    }
    if (!formData.address.trim()) {
      return 'Введите адрес';
    }
    if (!formData.tariff.trim()) {
      return 'Выберите тариф';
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
        ? `http://localhost:8000/api/clients/${client.id}/`
        : 'http://localhost:8000/api/clients/';
      
      const method = mode === 'edit' ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const savedClient = await response.json();
        showNotification(
          mode === 'edit' ? 'Клиент обновлен' : 'Клиент создан',
          'success'
        );
        onSuccess(savedClient);
        onClose();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Ошибка сохранения клиента');
      }
    } catch (err) {
      setError('Ошибка соединения с сервером');
      console.error('Ошибка:', err);
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type) => {
    alert(`${type === 'success' ? '' : ''} ${message}`);
  };

  //тарифы
  const tariffs = [
    'Интернет 100 Мбит/с',
    'Интернет 300 Мбит/с',
    'Интернет 500 Мбит/с',
    'Интернет 1 Гбит/с',
    'Интернет + ТВ',
    'Бизнес 500 Мбит/с',
    'Бизнес 1 Гбит/с'
  ];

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
            {mode === 'edit' ? 'Редактирование клиента' : 'Создание нового клиента'}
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
          
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="ФИО *"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                required
                placeholder="Иванов Иван Иванович"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Номер договора"
                name="contract_number"
                value={formData.contract_number}
                onChange={handleChange}
                placeholder="Автоматически сгенерируется"
                helperText="Оставьте пустым для автогенерации"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Телефон *"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="+79991234567"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Адрес установки *"
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
                multiline
                rows={2}
                placeholder="ул. Ленина, д. 1, кв. 1"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="client@example.com"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Тип договора</InputLabel>
                <Select
                  name="contract_type"
                  value={formData.contract_type}
                  onChange={handleChange}
                  label="Тип договора"
                >
                  <MenuItem value="physical">Физическое лицо</MenuItem>
                  <MenuItem value="legal">Юридическое лицо</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={8}>
              <FormControl fullWidth>
                <InputLabel>Тарифный план *</InputLabel>
                <Select
                  name="tariff"
                  value={formData.tariff}
                  onChange={handleChange}
                  label="Тарифный план *"
                  required
                >
                  <MenuItem value="">Выберите тариф</MenuItem>
                  {tariffs.map(tariff => (
                    <MenuItem key={tariff} value={tariff}>
                      {tariff}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Баланс"
                name="balance"
                type="number"
                value={formData.balance}
                onChange={handleChange}
                InputProps={{
                  startAdornment: '₽ '
                }}
              />
            </Grid>
          </Grid>
          
          <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              * Поля, обязательные для заполнения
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
            {loading ? 'Сохранение...' : (mode === 'edit' ? 'Сохранить изменения' : 'Создать клиента')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ClientForm;