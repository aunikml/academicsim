import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  MenuItem,
  CircularProgress,
  Tooltip,
  Tabs,
  Tab,
  Stack
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Visibility as ViewIcon,
  School as SchoolIcon
} from '@mui/icons-material';

const Batches = () => {
  const [batches, setBatches] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [currentTab, setCurrentTab] = useState(0);
  const [formData, setFormData] = useState({
    program: '',
    semester: 'FALL',
    year: new Date().getFullYear(),
    category: '',
    label: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [batchRes, programRes] = await Promise.all([
        api.get('/batches/'),
        api.get('/programs/')
      ]);
      setBatches(batchRes.data);
      setPrograms(programRes.data);
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProgramChange = async (programId) => {
    setFormData({ ...formData, program: programId, category: '' });
    try {
      const res = await api.get(`/programs/${programId}/`);
      setCategories(res.data.batch_categories);
    } catch (err) {
      console.error('Failed to fetch categories', err);
    }
  };

  const handleOpenModal = async (batch = null) => {
    if (batch) {
      setEditingBatch(batch);
      setFormData({
        program: batch.program,
        semester: batch.semester,
        year: batch.year,
        category: batch.category,
        label: batch.label
      });
      handleProgramChange(batch.program);
    } else {
      setEditingBatch(null);
      setFormData({
        program: '',
        semester: 'FALL',
        year: new Date().getFullYear(),
        category: '',
        label: ''
      });
      setCategories([]);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBatch) {
        await api.put(`/batches/${editingBatch.id}/`, formData);
      } else {
        await api.post('/batches/', formData);
      }
      fetchData();
      setIsModalOpen(false);
    } catch (err) {
      alert('Error saving batch');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/batches/${id}/`);
      fetchData();
    } catch (err) {
      alert('Error deleting batch');
    }
  };

  const handleToggleGraduate = async (id) => {
    try {
      await api.post(`/batches/${id}/toggle-graduate/`);
      fetchData();
      alert('Batch graduation process completed successfully.');
    } catch (err) {
      alert('Error in graduation process');
    }
  };

  const years = [];
  for (let y = 2020; y <= 2030; y++) years.push(y);

  const activeProgram = programs[currentTab];
  const filteredBatches = batches.filter(b => {
    const matchesSearch = b.label.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProgram = activeProgram ? b.program === activeProgram.id : true;
    return matchesSearch && matchesProgram;
  });

  const { user: currentUser } = useAuth();
  const canEdit = currentUser?.role !== 'VIEW';

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>Student Batches</Typography>
          <Typography variant="body1" color="text.secondary">Manage academic batches organized by program.</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <IconButton onClick={fetchData} disabled={loading}>
            <RefreshIcon />
          </IconButton>
          {canEdit && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenModal()}
            >
              Create Batch
            </Button>
          )}
        </Box>
      </Box>

      <Card sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs 
            value={currentTab} 
            onChange={(e, v) => setCurrentTab(v)} 
            variant="scrollable"
            scrollButtons="auto"
          >
            {programs.map((p, i) => (
              <Tab key={p.id} label={p.short_name} sx={{ fontWeight: 600 }} />
            ))}
            {programs.length === 0 && <Tab label="No Programs Found" disabled />}
          </Tabs>
        </Box>
        <CardContent>
          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              variant="outlined"
              size="small"
              placeholder={`Search batches in ${activeProgram?.short_name || '...'}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <Table>
              <TableHead sx={{ bgcolor: 'action.hover' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>LABEL</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>SEMESTER</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>YEAR</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>CATEGORY</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="center">STUDENTS</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="right">ACTIONS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4 }}><CircularProgress size={32} /></TableCell></TableRow>
                ) : filteredBatches.length === 0 ? (
                  <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4 }}><Typography color="text.secondary">No batches found for this program.</Typography></TableCell></TableRow>
                ) : (
                  filteredBatches.map((batch) => (
                    <TableRow key={batch.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{batch.label}</TableCell>
                      <TableCell>{batch.semester}</TableCell>
                      <TableCell>{batch.year}</TableCell>
                      <TableCell>{batch.category_name}</TableCell>
                      <TableCell align="center">{batch.students_count}</TableCell>
                      <TableCell align="right">
                        {canEdit && (
                          <Tooltip title="Toggle Graduate (Bulk)">
                            <IconButton size="small" onClick={() => handleToggleGraduate(batch.id)} color="success"><SchoolIcon fontSize="small" /></IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title="Batch Details & Students">
                          <IconButton size="small" onClick={() => navigate(`/batches/${batch.id}`)} color="primary"><ViewIcon fontSize="small" /></IconButton>
                        </Tooltip>
                        {canEdit && (
                          <>
                            <IconButton size="small" onClick={() => handleOpenModal(batch)}><EditIcon fontSize="small" /></IconButton>
                            <IconButton size="small" onClick={() => handleDelete(batch.id)} color="error"><DeleteIcon fontSize="small" /></IconButton>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingBatch ? 'Edit Batch' : 'Create Student Batch'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent dividers>
            <Stack spacing={3} sx={{ py: 1 }}>
              <TextField
                fullWidth
                select
                label="Program"
                required
                value={formData.program}
                onChange={(e) => handleProgramChange(e.target.value)}
              >
                {programs.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
              </TextField>

              <TextField
                fullWidth
                select
                label="Semester"
                required
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
              >
                <MenuItem value="SUMMER">Summer</MenuItem>
                <MenuItem value="FALL">Fall</MenuItem>
                <MenuItem value="SPRING">Spring</MenuItem>
              </TextField>

              <TextField
                fullWidth
                select
                label="Year"
                required
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
              >
                {years.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
              </TextField>

              <TextField
                fullWidth
                select
                label="Batch Category"
                required
                disabled={!formData.program}
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {categories.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
              </TextField>

              <TextField
                fullWidth
                label="Batch Label (e.g. Batch 01)"
                required
                value={formData.label}
                onChange={(e) => setFormData({ ...formData, label: e.target.value })}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">{editingBatch ? 'Update' : 'Create'}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Batches;
