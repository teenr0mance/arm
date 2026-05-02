import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  LinearProgress,
  Alert,
  Chip,
  Grid,
  Paper
} from '@mui/material';
import {
  Wifi as WifiIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Refresh as RefreshIcon,
  Speed as SpeedIcon,
  SettingsEthernet as PortIcon,
} from '@mui/icons-material';

const LineCheck = ({ ticketId, clientName, open, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const simulateLineCheck = async () => {
    setLoading(true);
    setError('');
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const isSuccess = Math.random() > 0.2;
    
    if (isSuccess) {
      setResult({
        success: true,
        data: {
          line_status: Math.random() > 0.3 ? 'active' : 'down',
          signal_level: `${-(15 + Math.random() * 10).toFixed(1)} dBm`,
          optical_power: `${-(18 + Math.random() * 5).toFixed(1)} dBm`,
          port_status: Math.random() > 0.2 ? 'up' : 'down',
          last_down: Math.random() > 0.7 ? '2 часа назад' : 'не было',
          snr: `${(25 + Math.random() * 10).toFixed(1)} dB`,
          recommendation: Math.random() > 0.5 
            ? 'Проблема на стороне клиента' 
            : 'Требуется проверка линии в шкафу'
        }
      });
    } else {
      setError('Не удалось подключиться к оборудованию OLT');
    }
    
    setLoading(false);
  };

  React.useEffect(() => {
    if (open) {
      simulateLineCheck();
    } else {
      setResult(null);
      setError('');
    }
  }, [open]);

  const handleRetry = () => {
    simulateLineCheck();
  };

  const getStatusColor = (status) => {
    return status === 'active' || status === 'up' ? 'success' : 'error';
  };

  const getStatusIcon = (status) => {
    return status === 'active' || status === 'up' ? <CheckIcon /> : <ErrorIcon />;
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center">
          <WifiIcon sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6">Диагностика линии</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          Тикет #{ticketId} • Клиент: {clientName}
        </Typography>
      </DialogTitle>
      
      <DialogContent>
        {loading && (
          <Box sx={{ my: 2 }}>
            <Typography gutterBottom>Подключение к OLT...</Typography>
            <LinearProgress />
          </Box>
        )}
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
            <Button 
              size="small" 
              onClick={handleRetry}
              startIcon={<RefreshIcon />}
              sx={{ ml: 2 }}
            >
              Повторить
            </Button>
          </Alert>
        )}
        
        {result && result.success && (
          <Box>
            <Alert 
              severity="info" 
              icon={false}
              sx={{ mb: 3, bgcolor: 'primary.50' }}
            >
              <Typography variant="subtitle2">
                📡 Результаты диагностики линии связи
              </Typography>
            </Alert>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 2 }}>
                  <Box display="flex" alignItems="center" mb={1}>
                    <WifiIcon color="primary" sx={{ mr: 1 }} />
                    <Typography variant="subtitle2">Состояние линии</Typography>
                  </Box>
                  <Chip
                    label={result.data.line_status === 'active' ? 'Активна' : 'Неактивна'}
                    color={getStatusColor(result.data.line_status)}
                    icon={getStatusIcon(result.data.line_status)}
                    sx={{ mb: 1 }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    MAC: AA:BB:CC:DD:EE:FF
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 2 }}>
                  <Box display="flex" alignItems="center" mb={1}>
                    <SpeedIcon color="primary" sx={{ mr: 1 }} />
                    <Typography variant="subtitle2">Уровень сигнала</Typography>
                  </Box>
                  <Typography variant="h6" color="primary">
                    {result.data.signal_level}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Оптическая мощность: {result.data.optical_power}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    SNR: {result.data.snr}
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 2 }}>
                  <Box display="flex" alignItems="center" mb={1}>
                    <PortIcon color="primary" sx={{ mr: 1 }} />
                    <Typography variant="subtitle2">Порт OLT</Typography>
                  </Box>
                  <Chip
                    label={result.data.port_status === 'up' ? 'Активен' : 'Выключен'}
                    color={getStatusColor(result.data.port_status)}
                    icon={getStatusIcon(result.data.port_status)}
                  />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Последний даун: {result.data.last_down}
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 2, bgcolor: 'warning.50' }}>
                  <Box display="flex" alignItems="center" mb={1}>
                    <WarningIcon color="warning" sx={{ mr: 1 }} />
                    <Typography variant="subtitle2">Рекомендация</Typography>
                  </Box>
                  <Typography variant="body2">
                    {result.data.recommendation}
                  </Typography>
                  <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                    * На основе анализа параметров линии
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
            
            <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="body2">
                <strong>Действия:</strong>
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                1. {result.data.port_status === 'down' ? 'Перезагрузить порт OLT' : 'Порт в норме'}
              </Typography>
              <Typography variant="body2">
                2. {result.data.line_status === 'active' ? 'Проверить оборудование клиента' : 'Отправить бригаду'}
              </Typography>
            </Box>
          </Box>
        )}
      </DialogContent>
      
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose}>
          Закрыть
        </Button>
        {result && (
          <Button
            variant="contained"
            startIcon={<CheckIcon />}
            onClick={() => {
              alert('Диагностика завершена. Результаты сохранены.');
              onClose();
            }}
          >
            Завершить диагностику
          </Button>
        )}
        {error && (
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRetry}
          >
            Повторить проверку
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default LineCheck;