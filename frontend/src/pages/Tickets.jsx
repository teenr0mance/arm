import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  CircularProgress,
  Alert,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Add as AddIcon,
  Refresh as RefreshIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import TicketForm from './TicketForm';

const Tickets = () => {
  const navigate = useNavigate();
  
  // Состояния
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  
  // Фильтры
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    category: ''
  });

  // Форма тикета
  const [formOpen, setFormOpen] = useState(false);
  
  // Удаление
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ticketToDelete, setTicketToDelete] = useState(null);

  // Загрузка тикетов
  const loadTickets = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Собираем параметры запроса
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.category) params.append('category', filters.category);
      params.append('page', page + 1);
      params.append('page_size', rowsPerPage);
      
      const response = await fetch(`http://localhost:8000/api/tickets/?${params}`);
      
      if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }
      
      const data = await response.json();
      
      // В зависимости от структуры ответа (DRF пагинация или обычный массив)
      if (data.results) {
        setTickets(data.results);
        setTotalCount(data.count || data.results.length);
      } else {
        setTickets(Array.isArray(data) ? data : [data]);
        setTotalCount(Array.isArray(data) ? data.length : 1);
      }
      
    } catch (err) {
      console.error('Ошибка загрузки тикетов:', err);
      setError(`Не удалось загрузить тикеты: ${err.message}`);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  // Загрузка при монтировании и изменении фильтров/пагинации
  useEffect(() => {
    loadTickets();
  }, [page, rowsPerPage, filters, refreshKey]);

  // Обработчики
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setPage(0); // Сбрасываем на первую страницу при изменении фильтра
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      status: '',
      priority: '',
      category: ''
    });
    setPage(0);
  };

  const handleViewTicket = (id) => {
    navigate(`/tickets/${id}`);
  };

  const handleCreateTicket = () => {
    setFormOpen(true);
  };

  const handleFormSuccess = (newTicket) => {
    // Обновляем список тикетов
    setRefreshKey(prev => prev + 1);
    
    // Можно сразу перейти к созданному тикету
    const shouldOpen = window.confirm('✅ Тикет создан! Хотите открыть его?');
    if (shouldOpen) {
      navigate(`/tickets/${newTicket.id}`);
    }
  };

  const handleOpenDeleteDialog = (ticket) => {
    setTicketToDelete(ticket);
    setDeleteDialogOpen(true);
  };

  const handleDeleteTicket = async () => {
    if (!ticketToDelete) return;
    
    try {
      const response = await fetch(`http://localhost:8000/api/tickets/${ticketToDelete.id}/`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setTickets(prev => prev.filter(t => t.id !== ticketToDelete.id));
        setDeleteDialogOpen(false);
        setTicketToDelete(null);
        alert('✅ Тикет удален');
        setRefreshKey(prev => prev + 1);
      } else {
        alert('❌ Ошибка удаления тикета');
      }
    } catch (err) {
      console.error('Ошибка удаления:', err);
      alert('❌ Ошибка сети');
    }
  };

  // Функции для форматирования
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 1: return 'error';
      case 2: return 'warning';
      case 3: return 'info';
      case 4: return 'default';
      default: return 'default';
    }
  };

  const getPriorityText = (priority) => {
    switch(priority) {
      case 1: return 'Критический';
      case 2: return 'Высокий';
      case 3: return 'Средний';
      case 4: return 'Низкий';
      default: return 'Не указан';
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'new': return 'primary';
      case 'in_progress': return 'warning';
      case 'pending': return 'secondary';
      case 'resolved': return 'success';
      case 'closed': return 'default';
      default: return 'default';
    }
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'new': return 'Новый';
      case 'in_progress': return 'В работе';
      case 'pending': return 'На паузе';
      case 'resolved': return 'Решен';
      case 'closed': return 'Закрыт';
      default: return status;
    }
  };

  const getCategoryText = (category) => {
    const categories = {
      'no_internet': '🌐 Нет интернета',
      'slow_speed': '🐢 Низкая скорость',
      'no_tv': '📺 Нет ТВ',
      'equipment': '🛠️ Оборудование',
      'billing': '💰 Биллинг',
      'other': '❓ Другое'
    };
    return categories[category] || category;
  };

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom sx={{ mt: 2 }}>
        Управление тикетами
      </Typography>
      
      {/* Статистика */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="primary">
              {totalCount}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Всего тикетов
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="warning.main">
              {tickets.filter(t => t.status === 'in_progress').length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              В работе
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="error.main">
              {tickets.filter(t => t.sla_status === 'violated').length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Нарушено SLA
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="success.main">
              {tickets.filter(t => t.status === 'resolved').length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Решено
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />}
            onClick={handleCreateTicket}
          >
            Новый тикет
          </Button>
          <Button 
            variant="outlined" 
            startIcon={<RefreshIcon />}
            onClick={loadTickets}
            disabled={loading}
          >
            Обновить
          </Button>
        </Box>
        
        {/* ФИЛЬТРЫ */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <TextField 
              fullWidth 
              label="Поиск" 
              size="small"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="ID, заголовок, клиент..."
            />
          </Grid>
          
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Статус</InputLabel>
              <Select
                value={filters.status}
                label="Статус"
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <MenuItem value="">Все</MenuItem>
                <MenuItem value="new">Новые</MenuItem>
                <MenuItem value="in_progress">В работе</MenuItem>
                <MenuItem value="pending">На паузе</MenuItem>
                <MenuItem value="resolved">Решены</MenuItem>
                <MenuItem value="closed">Закрыты</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Приоритет</InputLabel>
              <Select
                value={filters.priority}
                label="Приоритет"
                onChange={(e) => handleFilterChange('priority', e.target.value)}
              >
                <MenuItem value="">Все</MenuItem>
                <MenuItem value="1">Критический</MenuItem>
                <MenuItem value="2">Высокий</MenuItem>
                <MenuItem value="3">Средний</MenuItem>
                <MenuItem value="4">Низкий</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Категория</InputLabel>
              <Select
                value={filters.category}
                label="Категория"
                onChange={(e) => handleFilterChange('category', e.target.value)}
              >
                <MenuItem value="">Все</MenuItem>
                <MenuItem value="no_internet">Нет интернета</MenuItem>
                <MenuItem value="slow_speed">Низкая скорость</MenuItem>
                <MenuItem value="no_tv">Нет ТВ</MenuItem>
                <MenuItem value="equipment">Оборудование</MenuItem>
                <MenuItem value="billing">Биллинг</MenuItem>
                <MenuItem value="other">Другое</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button 
                variant="outlined" 
                size="small"
                onClick={handleResetFilters}
              >
                Сбросить фильтры
              </Button>
            </Box>
          </Grid>
        </Grid>
        
        {/* ТАБЛИЦА ТИКЕТОВ */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        ) : tickets.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center', bgcolor: 'grey.50' }}>
            <Typography color="textSecondary" gutterBottom>
              {Object.values(filters).some(f => f) 
                ? 'Тикеты не найдены по заданным фильтрам' 
                : 'Тикеты не найдены'}
            </Typography>
            <Button 
              variant="contained" 
              startIcon={<AddIcon />}
              onClick={handleCreateTicket}
              sx={{ mt: 2 }}
            >
              Создать первый тикет
            </Button>
          </Paper>
        ) : (
          <>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>ID</strong></TableCell>
                    <TableCell><strong>Заголовок</strong></TableCell>
                    <TableCell><strong>Статус</strong></TableCell>
                    <TableCell><strong>Приоритет</strong></TableCell>
                    <TableCell><strong>Категория</strong></TableCell>
                    <TableCell><strong>Клиент</strong></TableCell>
                    <TableCell><strong>Дата создания</strong></TableCell>
                    <TableCell><strong>Дедлайн</strong></TableCell>
                    <TableCell><strong>Действия</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tickets.map((ticket) => (
                    <TableRow 
                      key={ticket.id}
                      hover
                      sx={{ 
                        cursor: 'pointer',
                        '&:hover': { backgroundColor: 'action.hover' }
                      }}
                      onClick={() => handleViewTicket(ticket.id)}
                    >
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          #{ticket.id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                          {ticket.title}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={getStatusText(ticket.status)}
                          color={getStatusColor(ticket.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={getPriorityText(ticket.priority)}
                          color={getPriorityColor(ticket.priority)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {getCategoryText(ticket.category)}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {ticket.client_name || ticket.client_details?.full_name || 'Не указан'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {formatDate(ticket.created_at)}
                      </TableCell>
                      <TableCell>
                        <Typography 
                          variant="body2" 
                          color={
                            ticket.sla_status === 'violated' ? 'error.main' :
                            ticket.sla_status === 'warning' ? 'warning.main' : 'inherit'
                          }
                        >
                          {formatDate(ticket.deadline)}
                          {ticket.sla_status === 'violated' && ' ⚠️'}
                        </Typography>
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <IconButton 
                            size="small" 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewTicket(ticket.id);
                            }}
                            title="Просмотреть"
                          >
                            <ViewIcon fontSize="small" />
                          </IconButton>
                          <IconButton 
                            size="small" 
                            color="error"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenDeleteDialog(ticket);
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
            
            {/* ПАГИНАЦИЯ */}
            <TablePagination
              component="div"
              count={totalCount}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5, 10, 25, 50]}
              labelRowsPerPage="Строк на странице:"
              labelDisplayedRows={({ from, to, count }) => 
                `${from}-${to} из ${count !== -1 ? count : `более ${to}`}`
              }
            />
          </>
        )}
      </Paper>

      {/* ФОРМА СОЗДАНИЯ ТИКЕТА */}
      <TicketForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={handleFormSuccess}
      />

      {/* ДИАЛОГ ПОДТВЕРЖДЕНИЯ УДАЛЕНИЯ */}
      <Dialog 
        open={deleteDialogOpen} 
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Подтверждение удаления</DialogTitle>
        <DialogContent>
          {ticketToDelete && (
            <Typography>
              Вы уверены, что хотите удалить тикет 
              <strong> #{ticketToDelete.id}</strong> 
              ({ticketToDelete.title})?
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
            onClick={handleDeleteTicket}
          >
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Tickets;