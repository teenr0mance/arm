import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import {
  Search as SearchIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Home as HomeIcon,
  AttachMoney as MoneyIcon,
  Wifi as WifiIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import ClientForm from './ClientForm';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [selectedClient, setSelectedClient] = useState(null);
  
  const [clientDetailsOpen, setClientDetailsOpen] = useState(false);
  const [clientTickets, setClientTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);

  const loadClients = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      params.append('page', page + 1);
      params.append('page_size', rowsPerPage);
      
      const response = await fetch(`http://localhost:8000/api/clients/?${params}`);
      
      if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }
      
      const data = await response.json();
      

      if (data.results) {
        setClients(data.results);
        setTotalCount(data.count || data.results.length);
      } else {
        setClients(Array.isArray(data) ? data : [data]);
        setTotalCount(Array.isArray(data) ? data.length : 1);
      }
      
    } catch (err) {
      console.error('Ошибка загрузки клиентов:', err);
      setError(`Не удалось загрузить клиентов: ${err.message}`);
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  //загрузка тикетов
  const loadClientTickets = async (clientId) => {
    try {
      setTicketsLoading(true);
      const response = await fetch(`http://localhost:8000/api/clients/${clientId}/tickets/`);
      if (response.ok) {
        const data = await response.json();
        setClientTickets(Array.isArray(data) ? data : []);
      } else {
        setClientTickets([]);
      }
    } catch (err) {
      console.error('Ошибка загрузки тикетов:', err);
      setClientTickets([]);
    } finally {
      setTicketsLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, [page, rowsPerPage, search]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
    loadClients();
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenCreateForm = () => {
    setSelectedClient(null);
    setFormMode('create');
    setFormOpen(true);
  };

  const handleOpenEditForm = (client) => {
    setSelectedClient(client);
    setFormMode('edit');
    setFormOpen(true);
  };

  const handleOpenDetails = (client) => {
    setSelectedClient(client);
    loadClientTickets(client.id);
    setClientDetailsOpen(true);
  };

  const handleFormSuccess = (client) => {
    if (formMode === 'create') {
      setClients(prev => [client, ...prev]);
    } else {
      setClients(prev => prev.map(c => c.id === client.id ? client : c));
    }
  };

  const handleOpenDeleteDialog = (client) => {
    setClientToDelete(client);
    setDeleteDialogOpen(true);
  };

  const handleDeleteClient = async () => {
    if (!clientToDelete) return;
    
    try {
      const response = await fetch(`http://localhost:8000/api/clients/${clientToDelete.id}/`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setClients(prev => prev.filter(c => c.id !== clientToDelete.id));
        setDeleteDialogOpen(false);
        setClientToDelete(null);
        alert('Клиент удален');
      } else {
        alert('Ошибка удаления клиента');
      }
    } catch (err) {
      console.error('Ошибка удаления:', err);
      alert('Ошибка сети');
    }
  };

  const formatBalance = (balance) => {
    return `${parseFloat(balance || 0).toLocaleString('ru-RU')} ₽`;
  };

  const getBalanceColor = (balance) => {
    return balance < 0 ? 'error.main' : 'success.main';
  };

  const getStatusColor = (isActive) => {
    return isActive ? 'success' : 'error';
  };

  const getStatusText = (isActive) => {
    return isActive ? 'Активен' : 'Неактивен';
  };

  const getContractTypeText = (type) => {
    return type === 'physical' ? 'Физ. лицо' : 'Юр. лицо';
  };

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom sx={{ mt: 2 }}>
        Управление клиентами
      </Typography>

      {/* Статистика */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary">
                {clients.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Всего клиентов
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.main">
                {clients.filter(c => c.is_active).length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Активных
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main">
                {clients.filter(c => c.balance < 0).length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                С задолженностью
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="info.main">
                {clients.filter(c => c.contract_type === 'legal').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Юридических лиц
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Поиск и действия */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <form onSubmit={handleSearch}>
          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            <TextField
              fullWidth
              label="Поиск клиентов"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ФИО, телефон, адрес, договор..."
            />
            <Button
              type="submit"
              variant="contained"
              startIcon={<SearchIcon />}
            >
              Найти
            </Button>
            <Button
              variant="outlined"
              onClick={() => {
                setSearch('');
                loadClients();
              }}
            >
              Сбросить
            </Button>
          </Box>
        </form>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenCreateForm}
          >
            Добавить клиента
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadClients}
            disabled={loading}
          >
            Обновить
          </Button>
        </Box>
      </Paper>

      {/* Таблица клиентов */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      
      {loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : clients.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center', bgcolor: 'grey.50' }}>
          <Typography color="textSecondary" gutterBottom>
            {search ? 'Клиенты не найдены' : 'Клиенты не найдены'}
          </Typography>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />}
            onClick={handleOpenCreateForm}
            sx={{ mt: 2 }}
          >
            Добавить первого клиента
          </Button>
        </Paper>
      ) : (
        <>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Договор</strong></TableCell>
                  <TableCell><strong>ФИО</strong></TableCell>
                  <TableCell><strong>Телефон</strong></TableCell>
                  <TableCell><strong>Тариф</strong></TableCell>
                  <TableCell><strong>Баланс</strong></TableCell>
                  <TableCell><strong>Статус</strong></TableCell>
                  <TableCell><strong>Тип</strong></TableCell>
                  <TableCell><strong>Действия</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {clients.map((client) => (
                  <TableRow 
                    key={client.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => handleOpenDetails(client)}
                  >
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {client.contract_number}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {client.full_name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {client.phone}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {client.tariff}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color={getBalanceColor(client.balance)}>
                        {formatBalance(client.balance)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={getStatusText(client.is_active)}
                        color={getStatusColor(client.is_active)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {getContractTypeText(client.contract_type)}
                      </Typography>
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton 
                          size="small" 
                          onClick={() => handleOpenDetails(client)}
                          title="Просмотреть"
                        >
                          <ViewIcon fontSize="small" />
                        </IconButton>
                        <IconButton 
                          size="small" 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEditForm(client);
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
                            handleOpenDeleteDialog(client);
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

      {/* Форма создания/редактирования */}
      <ClientForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        client={selectedClient}
        mode={formMode}
        onSuccess={handleFormSuccess}
      />

      {/* Диалог деталей клиента */}
      <Dialog 
        open={clientDetailsOpen} 
        onClose={() => setClientDetailsOpen(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedClient && (
          <>
            <DialogTitle>
              <Box display="flex" alignItems="center">
                <PersonIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6">Информация о клиенте</Typography>
              </Box>
            </DialogTitle>
            
            <DialogContent>
              <Grid container spacing={3}>
                {/* Основная информация */}
                <Grid item xs={12}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        {selectedClient.full_name}
                      </Typography>
                      
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Договор
                          </Typography>
                          <Typography variant="body1">
                            {selectedClient.contract_number}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={12} sm={6}>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Телефон
                          </Typography>
                          <Typography variant="body1">
                            {selectedClient.phone}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={12}>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Адрес
                          </Typography>
                          <Typography variant="body1">
                            {selectedClient.address}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={12} sm={6}>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Email
                          </Typography>
                          <Typography variant="body1">
                            {selectedClient.email || 'Не указан'}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={12} sm={6}>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Тип договора
                          </Typography>
                          <Typography variant="body1">
                            {getContractTypeText(selectedClient.contract_type)}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={12} sm={6}>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Тарифный план
                          </Typography>
                          <Typography variant="body1">
                            {selectedClient.tariff}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={12} sm={6}>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Баланс
                          </Typography>
                          <Typography variant="body1" color={getBalanceColor(selectedClient.balance)}>
                            {formatBalance(selectedClient.balance)}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={12} sm={6}>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Статус
                          </Typography>
                          <Chip 
                            label={getStatusText(selectedClient.is_active)}
                            color={getStatusColor(selectedClient.is_active)}
                            size="small"
                          />
                        </Grid>
                        
                        <Grid item xs={12} sm={6}>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Дата регистрации
                          </Typography>
                          <Typography variant="body1">
                            {new Date(selectedClient.registration_date).toLocaleDateString('ru-RU')}
                          </Typography>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Тикеты клиента */}
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    История обращений ({clientTickets.length})
                  </Typography>
                  
                  {ticketsLoading ? (
                    <Box display="flex" justifyContent="center" py={2}>
                      <CircularProgress size={30} />
                    </Box>
                  ) : clientTickets.length === 0 ? (
                    <Alert severity="info">
                      У клиента нет обращений в техподдержку
                    </Alert>
                  ) : (
                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>ID</TableCell>
                            <TableCell>Заголовок</TableCell>
                            <TableCell>Статус</TableCell>
                            <TableCell>Дата создания</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {clientTickets.map(ticket => (
                            <TableRow 
                              key={ticket.id}
                              hover
                              sx={{ cursor: 'pointer' }}
                              onClick={() => {
                                setClientDetailsOpen(false);
                                window.open(`/tickets/${ticket.id}`, '_blank');
                              }}
                            >
                              <TableCell>#{ticket.id}</TableCell>
                              <TableCell>{ticket.title}</TableCell>
                              <TableCell>
                                <Chip 
                                  label={ticket.status === 'new' ? 'Новый' :
                                         ticket.status === 'in_progress' ? 'В работе' :
                                         ticket.status === 'resolved' ? 'Решен' : 'Закрыт'}
                                  size="small"
                                  color={ticket.status === 'new' ? 'primary' :
                                         ticket.status === 'in_progress' ? 'warning' :
                                         ticket.status === 'resolved' ? 'success' : 'default'}
                                />
                              </TableCell>
                              <TableCell>
                                {new Date(ticket.created_at).toLocaleDateString('ru-RU')}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Grid>
              </Grid>
            </DialogContent>
            
            <DialogActions>
              <Button onClick={() => setClientDetailsOpen(false)}>
                Закрыть
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  alert(`Создание тикета для клиента ${selectedClient.full_name}`);
                  // Можно добавить переход к созданию тикета
                }}
              >
                Создать тикет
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
          {clientToDelete && (
            <Typography>
              Вы уверены, что хотите удалить клиента 
              <strong> {clientToDelete.full_name}</strong> 
              (договор {clientToDelete.contract_number})?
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
            onClick={handleDeleteClient}
          >
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Clients;