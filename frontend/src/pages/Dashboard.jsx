import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  Alert,
  CircularProgress
} from '@mui/material';
import { Refresh as RefreshIcon } from '@mui/icons-material';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('http://localhost:8000/api/dashboard/');
      
      if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Данные с сервера:', data);
      setStats(data);
      
    } catch (err) {
      console.error('Ошибка загрузки:', err);
      setError(`Не удалось загрузить данные. Ошибка: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <Container>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>Загрузка статистики...</Typography>
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
          <Button 
            onClick={loadDashboardData} 
            sx={{ ml: 2 }}
            variant="outlined"
            startIcon={<RefreshIcon />}
          >
            Повторить
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container>
      <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mt: 2 }}>
        <Typography variant="h4">Дашборд системы</Typography>
        <Button 
          startIcon={<RefreshIcon />} 
          onClick={loadDashboardData}
          variant="outlined"
          size="small"
        >
          Обновить
        </Button>
      </Box>
      
      <Alert severity="info" sx={{ mb: 3 }}>
        Данные обновлены: {new Date().toLocaleTimeString()}
        <Typography variant="body2" sx={{ mt: 0.5 }}>
          Всего тикетов в системе: {stats?.total_tickets || 0}
        </Typography>
      </Alert>
      
      {/* СТАТИСТИЧЕСКИЕ КАРТОЧКИ */}
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Всего тикетов
              </Typography>
              <Typography variant="h4" color="primary">
                {stats?.total_tickets || 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                в системе
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                В работе
              </Typography>
              <Typography variant="h4" color="warning.main">
                {stats?.open_tickets || 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                требуют внимания
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Просрочено
              </Typography>
              <Typography variant="h4" color={stats?.overdue_tickets > 0 ? "error.main" : "success.main"}>
                {stats?.overdue_tickets || 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                по договору(дедлайн)
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Среднее время
              </Typography>
              <Typography variant="h4">
                {stats?.avg_resolution_time > 0 ? `${stats.avg_resolution_time}ч` : '—'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                на решение
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* ДИАГРАММЫ СТАТИСТИКИ */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              По статусам
            </Typography>
            {stats?.tickets_by_status && Object.entries(stats.tickets_by_status).map(([status, count]) => (
              <Box key={status} sx={{ mb: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2">{status}</Typography>
                  <Typography variant="body1" fontWeight="bold">{count}</Typography>
                </Box>
                <Box sx={{ 
                  height: 8, 
                  bgcolor: 'grey.200', 
                  borderRadius: 4, 
                  overflow: 'hidden',
                  mt: 0.5 
                }}>
                  <Box sx={{ 
                    height: '100%', 
                    bgcolor: getStatusColor(status),
                    width: `${(count / stats.total_tickets) * 100}%`
                  }} />
                </Box>
              </Box>
            ))}
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              По категориям
            </Typography>
            {stats?.tickets_by_category && Object.entries(stats.tickets_by_category).map(([category, count]) => (
              <Box key={category} sx={{ mb: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2">{category}</Typography>
                  <Typography variant="body1" fontWeight="bold">{count}</Typography>
                </Box>
                <Box sx={{ 
                  height: 8, 
                  bgcolor: 'grey.200', 
                  borderRadius: 4, 
                  overflow: 'hidden',
                  mt: 0.5 
                }}>
                  <Box sx={{ 
                    height: '100%', 
                    bgcolor: getCategoryColor(category),
                    width: `${(count / stats.total_tickets) * 100}%`
                  }} />
                </Box>
              </Box>
            ))}
          </Paper>
        </Grid>
      </Grid>
      
      {/* ПОСЛЕДНИЕ ТИКЕТЫ */}
      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
        Последние тикеты
        </Typography>
        {stats?.recent_tickets && stats.recent_tickets.length > 0 ? (
          <Grid container spacing={2}>
            {stats.recent_tickets.map(ticket => (
              <Grid item xs={12} sm={6} md={3} key={ticket.id}>
                <Card 
                  sx={{ 
                    height: '100%',
                    borderLeft: 4,
                    borderColor: getPriorityColor(ticket.priority)
                  }}
                >
                  <CardContent>
                    <Typography variant="subtitle2" noWrap>
                      #{ticket.id}
                    </Typography>
                    <Typography variant="body2" noWrap sx={{ mb: 1 }}>
                      {ticket.title}
                    </Typography>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="caption" color="text.secondary">
                        {new Date(ticket.created_at).toLocaleDateString('ru-RU')}
                      </Typography>
                      <Typography variant="caption" color={getStatusDotColor(ticket.status)}>
                        ●
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Typography color="text.secondary" align="center" sx={{ py: 3 }}>
            Нет тикетов
          </Typography>
        )}
      </Paper>
      
    </Container>
  );
};

// Вспомогательные функции для цветов
const getStatusColor = (status) => {
  if (status.includes('Новый')) return '#1976d2';
  if (status.includes('В работе')) return '#ff9800';
  if (status.includes('Решен')) return '#4caf50';
  if (status.includes('Закрыт')) return '#757575';
  return '#9c27b0';
};

const getCategoryColor = (category) => {
  if (category.includes('интернет')) return '#1976d2';
  if (category.includes('скорость')) return '#ff9800';
  if (category.includes('ТВ')) return '#9c27b0';
  if (category.includes('Биллинг')) return '#4caf50';
  return '#757575';
};

const getPriorityColor = (priority) => {
  switch(priority) {
    case 1: return '#d32f2f'; // critical
    case 2: return '#ffa000'; // high
    case 3: return '#0288d1'; // medium
    default: return '#757575'; // low
  }
};

const getStatusDotColor = (status) => {
  switch(status) {
    case 'new': return '#1976d2';
    case 'in_progress': return '#ff9800';
    case 'resolved': return '#4caf50';
    default: return '#757575';
  }
};

export default Dashboard;