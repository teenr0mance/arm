import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  Chip,
  TextField,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemText,
  IconButton,
  CircularProgress,
  Snackbar,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  ChatBubble as ChatIcon,
  Wifi as WifiIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Person as PersonIcon,
  Refresh as RefreshIcon,
  Description as DescriptionIcon,
  Edit as EditIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import MuiAlert from '@mui/material/Alert';
import LineCheck from '../components/LineCheck';

const AlertComponent = React.forwardRef(function Alert(props, ref) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [sendingComment, setSendingComment] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  const [lineCheckOpen, setLineCheckOpen] = useState(false);

  const loadTicketData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      const ticketResponse = await fetch(`http://localhost:8000/api/tickets/${id}/`);
      if (!ticketResponse.ok) throw new Error('Тикет не найден');
      
      const ticketData = await ticketResponse.json();
      setTicket(ticketData);
      
      const commentsResponse = await fetch(`http://localhost:8000/api/tickets/${id}/comments/`);
      if (commentsResponse.ok) {
        const commentsData = await commentsResponse.json();
        setComments(Array.isArray(commentsData) ? commentsData : []);
      } else {
        setComments([]);
      }
      
    } catch (err) {
      console.error('Ошибка загрузки:', err);
      setError(err.message || 'Ошибка загрузки данных тикета');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTicketData();
  }, [loadTicketData]);

  const handleCheckLine = () => {
    setLineCheckOpen(true);
  };

  const handleLineCheckSuccess = async (result) => {
    const commentText = `📡 Проверка линии выполнена:\n` +
      `Статус: ${result.data.line_status === 'active' ? 'Активна' : 'Неактивна'}\n` +
      `Сигнал: ${result.data.signal_level}\n` +
      `Порт: ${result.data.port_status === 'up' ? 'Активен' : 'Выключен'}\n` +
      `Рекомендация: ${result.data.recommendation}`;
    
    await addSystemComment(commentText);
    showSnackbar('Проверка линии выполнена успешно', 'success');
  };

  const handleTakeToWork = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/tickets/${id}/change_status/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'in_progress' })
      });
      
      if (response.ok) {
        const updatedTicket = await response.json();
        setTicket(updatedTicket);
        await addSystemComment('✅ Тикет взят в работу');
        showSnackbar('Тикет взят в работу', 'success');
      } else {
        showSnackbar('Ошибка обновления статуса', 'error');
      }
    } catch (err) {
      console.error('Ошибка:', err);
      showSnackbar('Ошибка сети', 'error');
    }
  };

  const handleMarkAsResolved = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/tickets/${id}/change_status/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'resolved' })
      });
      
      if (response.ok) {
        const updatedTicket = await response.json();
        setTicket(updatedTicket);
        await addSystemComment('✅ Проблема решена');
        showSnackbar('Тикет помечен как решенный', 'success');
      } else {
        showSnackbar('Ошибка обновления статуса', 'error');
      }
    } catch (err) {
      console.error('Ошибка:', err);
      showSnackbar('Ошибка сети', 'error');
    }
  };

  const handleCloseTicket = async () => {
    if (!window.confirm('Вы уверены, что хотите закрыть тикет? Это действие нельзя отменить.')) {
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:8000/api/tickets/${id}/change_status/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'closed' })
      });
      
      if (response.ok) {
        const updatedTicket = await response.json();
        setTicket(updatedTicket);
        await addSystemComment('🔒 Тикет закрыт');
        showSnackbar('Тикет успешно закрыт', 'success');
        setTimeout(() => navigate('/tickets'), 2000);
      } else {
        showSnackbar('Ошибка закрытия тикета', 'error');
      }
    } catch (err) {
      console.error('Ошибка:', err);
      showSnackbar('Ошибка сети', 'error');
    }
  };

  const handleRefresh = () => {
    loadTicketData();
    showSnackbar('Данные обновлены', 'info');
  };

  const addSystemComment = async (text) => {
    try {
      const response = await fetch(`http://localhost:8000/api/tickets/${id}/add_comment/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, is_internal: true })
      });
      
      if (response.ok) {
        const newComment = await response.json();
        setComments(prev => [...prev, newComment]);
      }
    } catch (err) {
      console.error('Ошибка добавления комментария:', err);
    }
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim()) return;
    
    try {
      setSendingComment(true);
      const response = await fetch(`http://localhost:8000/api/tickets/${id}/add_comment/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newComment, is_internal: false })
      });
      
      if (response.ok) {
        const newCommentData = await response.json();
        setComments([...comments, newCommentData]);
        setNewComment('');
        showSnackbar('Комментарий добавлен', 'success');
      } else {
        showSnackbar('Ошибка добавления комментария', 'error');
      }
    } catch (err) {
      console.error('Ошибка:', err);
      showSnackbar('Ошибка сети', 'error');
    } finally {
      setSendingComment(false);
    }
  };

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 1: return '#d32f2f';
      case 2: return '#ffa000';
      case 3: return '#0288d1';
      default: return '#757575';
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

  const formatDate = (dateString) => {
    if (!dateString) return 'Не указано';
    return new Date(dateString).toLocaleString('ru-RU');
  };

  if (loading) {
    return (
      <Container>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>Загрузка тикета...</Typography>
        </Box>
      </Container>
    );
  }

  if (error || !ticket) {
    return (
      <Container>
        <Alert severity="error" sx={{ mt: 3 }}>
          {error || 'Тикет не найден'}
        </Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/tickets')} sx={{ mt: 2 }}>
          Назад к списку тикетов
        </Button>
      </Container>
    );
  }

  return (
    <>
      <LineCheck
        open={lineCheckOpen}
        onClose={() => setLineCheckOpen(false)}
        onSuccess={handleLineCheckSuccess}
        ticketId={id}
        clientName={ticket?.client_name || ticket?.client_details?.full_name || 'Клиент'}
      />

      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, mt: 2 }}>
          <IconButton onClick={() => navigate('/tickets')} sx={{ mr: 2 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4">
            Тикет #{ticket.id}: {ticket.title}
          </Typography>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                <DescriptionIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Описание проблемы
              </Typography>
              <Typography paragraph sx={{ whiteSpace: 'pre-wrap' }}>
                {ticket.description}
              </Typography>
              
              <Divider sx={{ my: 2 }} />
              
              <Typography variant="h6" gutterBottom>
                <ChatIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Комментарии ({comments.length})
              </Typography>
              
              {comments.length > 0 ? (
                <List>
                  {comments.map(comment => (
                    <ListItem 
                      key={comment.id} 
                      alignItems="flex-start"
                      sx={{ bgcolor: comment.is_internal ? 'action.hover' : 'transparent', mb: 1, borderRadius: 1 }}
                    >
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center">
                            {comment.is_internal ? (
                              <WarningIcon fontSize="small" sx={{ mr: 1, color: 'warning.main' }} />
                            ) : (
                              <PersonIcon fontSize="small" sx={{ mr: 1 }} />
                            )}
                            <Typography variant="subtitle2">
                              {comment.is_internal ? 'Система' : (comment.author_name || 'Аноним')}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ ml: 2 }}>
                              {formatDate(comment.created_at)}
                            </Typography>
                            {comment.is_internal && (
                              <Chip label="системный" size="small" sx={{ ml: 1, height: 20 }} />
                            )}
                          </Box>
                        }
                        secondary={
                          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mt: 1 }}>
                            {comment.text}
                          </Typography>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography color="text.secondary" align="center" sx={{ py: 2 }}>
                  Комментариев пока нет
                </Typography>
              )}
              
              <Box sx={{ mt: 3 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Добавить комментарий"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  disabled={sendingComment}
                  placeholder="Опишите ваши действия или задайте вопрос клиенту..."
                />
                <Button
                  variant="contained"
                  onClick={handleSubmitComment}
                  disabled={!newComment.trim() || sendingComment}
                  sx={{ mt: 2 }}
                  startIcon={sendingComment ? <CircularProgress size={20} /> : <ChatIcon />}
                >
                  {sendingComment ? 'Отправка...' : 'Отправить комментарий'}
                </Button>
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>📋 Информация о тикете</Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Приоритет</Typography>
                  <Chip
                    label={getPriorityText(ticket.priority)}
                    size="small"
                    sx={{ bgcolor: getPriorityColor(ticket.priority), color: 'white', fontWeight: 'bold', mt: 0.5, width: '100%' }}
                  />
                </Grid>
                
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Статус SLA</Typography>
                  <Box sx={{ mt: 0.5, display: 'flex', alignItems: 'center' }}>
                    {ticket.sla_status === 'ok' ? <CheckIcon color="success" /> :
                     ticket.sla_status === 'warning' ? <WarningIcon color="warning" /> :
                     <ErrorIcon color="error" />}
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      {ticket.sla_status === 'ok' ? 'В норме' : 
                       ticket.sla_status === 'warning' ? 'Скоро дедлайн' : 'Нарушен'}
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">Категория</Typography>
                  <Typography variant="body2">
                    {ticket.category === 'no_internet' ? '🌐 Нет интернета' :
                     ticket.category === 'slow_speed' ? '🐢 Низкая скорость' :
                     ticket.category === 'no_tv' ? '📺 Нет ТВ' :
                     ticket.category === 'equipment' ? '🛠️ Оборудование' :
                     ticket.category === 'billing' ? '💰 Биллинг' : '❓ Другое'}
                  </Typography>
                </Grid>
                
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Создан</Typography>
                  <Typography variant="body2">{formatDate(ticket.created_at)}</Typography>
                </Grid>
                
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Дедлайн</Typography>
                  <Typography variant="body2" color={
                    ticket.sla_status === 'violated' ? 'error.main' :
                    ticket.sla_status === 'warning' ? 'warning.main' : 'inherit'
                  }>
                    {ticket.deadline ? formatDate(ticket.deadline) : 'Не установлен'}
                  </Typography>
                </Grid>
                
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">Клиент</Typography>
                  <Typography variant="body2">
                    {ticket.client_name || ticket.client_details?.full_name || 'Не указан'}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>

            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>⚡ Быстрые действия</Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button variant="contained" startIcon={<WifiIcon />} onClick={handleCheckLine} fullWidth>
                  Проверить линию
                </Button>
                
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={handleTakeToWork}
                  disabled={ticket.status === 'in_progress' || ticket.status === 'resolved' || ticket.status === 'closed'}
                  fullWidth
                  startIcon={<EditIcon />}
                >
                  Взять в работу
                </Button>
                
                <Button
                  variant="outlined"
                  color="success"
                  onClick={handleMarkAsResolved}
                  disabled={ticket.status === 'resolved' || ticket.status === 'closed'}
                  fullWidth
                  startIcon={<CheckIcon />}
                >
                  Пометить как решенный
                </Button>
                
                <Button
                  variant="outlined"
                  color="error"
                  onClick={handleCloseTicket}
                  disabled={ticket.status === 'closed'}
                  fullWidth
                  startIcon={<CloseIcon />}
                >
                  Закрыть тикет
                </Button>
                
                <Button variant="outlined" color="secondary" onClick={handleRefresh} startIcon={<RefreshIcon />} fullWidth>
                  Обновить данные
                </Button>
              </Box>
            </Paper>

            <Paper sx={{ p: 3, mt: 3, bgcolor: 'grey.50' }}>
              <Typography variant="subtitle2" gutterBottom>Текущий статус</Typography>
              <Chip
                label={ticket.status === 'new' ? 'Новый' :
                       ticket.status === 'in_progress' ? 'В работе' :
                       ticket.status === 'pending' ? 'На паузе' :
                       ticket.status === 'resolved' ? 'Решен' : 'Закрыт'}
                color={ticket.status === 'new' ? 'primary' :
                       ticket.status === 'in_progress' ? 'warning' :
                       ticket.status === 'resolved' ? 'success' : 'default'}
                sx={{ fontWeight: 'bold' }}
              />
              
              {ticket.sla_status === 'violated' && (
                <Alert severity="error" sx={{ mt: 2 }}>⚠️ Тикет просрочен по SLA!</Alert>
              )}
              
              {ticket.sla_status === 'warning' && (
                <Alert severity="warning" sx={{ mt: 2 }}>⏰ До дедлайна менее часа</Alert>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>

      <Snackbar 
        open={snackbar.open} 
        autoHideDuration={4000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <AlertComponent onClose={handleCloseSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </AlertComponent>
      </Snackbar>
    </>
  );
};

export default TicketDetail;