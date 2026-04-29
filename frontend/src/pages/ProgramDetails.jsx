import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Tabs,
  Tab,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Breadcrumbs,
  Link,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  Book as BookIcon,
  Category as CategoryIcon
} from '@mui/icons-material';

const ProgramDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [program, setProgram] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [courseFormData, setCourseFormData] = useState({ code: '', name: '' });
  const [categoryFormData, setCategoryFormData] = useState({ name: '' });

  useEffect(() => {
    fetchProgram();
  }, [id]);

  const fetchProgram = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/programs/${id}/`);
      setProgram(res.data);
    } catch (err) {
      console.error('Failed to fetch program details', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => setTabValue(newValue);

  // Course handlers
  const handleOpenCourseModal = (course = null) => {
    setEditingItem(course);
    setCourseFormData(course ? { code: course.code, name: course.name } : { code: '', name: '' });
    setIsCourseModalOpen(true);
  };

  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/courses/${editingItem.id}/`, { ...courseFormData, program: id });
      } else {
        await api.post('/courses/', { ...courseFormData, program: id });
      }
      fetchProgram();
      setIsCourseModalOpen(false);
    } catch (err) { alert('Error saving course'); }
  };

  const handleCourseDelete = async (courseId) => {
    try { await api.delete(`/courses/${courseId}/`); fetchProgram(); }
    catch (err) { alert('Error deleting course'); }
  };

  // Category handlers
  const handleOpenCategoryModal = (category = null) => {
    setEditingItem(category);
    setCategoryFormData(category ? { name: category.name } : { name: '' });
    setIsCategoryModalOpen(true);
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/batch-categories/${editingItem.id}/`, { ...categoryFormData, program: id });
      } else {
        await api.post('/batch-categories/', { ...categoryFormData, program: id });
      }
      fetchProgram();
      setIsCategoryModalOpen(false);
    } catch (err) { alert('Error saving category'); }
  };

  const handleCategoryDelete = async (catId) => {
    try { await api.delete(`/batch-categories/${catId}/`); fetchProgram(); }
    catch (err) { alert('Error deleting category'); }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><Typography>Loading...</Typography></Box>;
  if (!program) return <Typography>Program not found.</Typography>;

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Breadcrumbs sx={{ mb: 2 }}>
          <Link component="button" variant="body2" onClick={() => navigate('/programs')} underline="hover" color="inherit">Programs</Link>
          <Typography variant="body2" color="text.primary">{program.short_name}</Typography>
        </Breadcrumbs>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton onClick={() => navigate('/programs')} sx={{ bgcolor: 'background.paper', boxShadow: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h4" fontWeight={700}>{program.name}</Typography>
            <Typography variant="body2" color="text.secondary">Code: {program.short_name}</Typography>
          </Box>
        </Box>
      </Box>

      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} sx={{ px: 2 }}>
            <Tab label="Courses" icon={<BookIcon />} iconPosition="start" />
            <Tab label="Batch Categories" icon={<CategoryIcon />} iconPosition="start" />
          </Tabs>
        </Box>
        <CardContent>
          {tabValue === 0 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6" fontWeight={600}>Courses</Typography>
                <Button variant="outlined" startIcon={<AddIcon />} onClick={() => handleOpenCourseModal()}>Add Course</Button>
              </Box>
              <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
                <Table>
                  <TableHead sx={{ bgcolor: 'action.hover' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>COURSE CODE</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>COURSE NAME</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>ACTIONS</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {program.courses.length === 0 ? (
                      <TableRow><TableCell colSpan={3} align="center">No courses added yet.</TableCell></TableRow>
                    ) : (
                      program.courses.map((course) => (
                        <TableRow key={course.id} hover>
                          <TableCell sx={{ fontWeight: 600 }}>{course.code}</TableCell>
                          <TableCell>{course.name}</TableCell>
                          <TableCell align="right">
                            <IconButton size="small" onClick={() => handleOpenCourseModal(course)} color="primary"><EditIcon fontSize="small" /></IconButton>
                            <IconButton size="small" onClick={() => handleCourseDelete(course.id)} color="error"><DeleteIcon fontSize="small" /></IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {tabValue === 1 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6" fontWeight={600}>Batch Categories</Typography>
                <Button variant="outlined" startIcon={<AddIcon />} onClick={() => handleOpenCategoryModal()}>Add Category</Button>
              </Box>
              <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
                <Table>
                  <TableHead sx={{ bgcolor: 'action.hover' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>CATEGORY NAME</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>ACTIONS</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {program.batch_categories.length === 0 ? (
                      <TableRow><TableCell colSpan={2} align="center">No categories added yet.</TableCell></TableRow>
                    ) : (
                      program.batch_categories.map((cat) => (
                        <TableRow key={cat.id} hover>
                          <TableCell>{cat.name}</TableCell>
                          <TableCell align="right">
                            <IconButton size="small" onClick={() => handleOpenCategoryModal(cat)} color="primary"><EditIcon fontSize="small" /></IconButton>
                            <IconButton size="small" onClick={() => handleCategoryDelete(cat.id)} color="error"><DeleteIcon fontSize="small" /></IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Course Modal */}
      <Dialog open={isCourseModalOpen} onClose={() => setIsCourseModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{editingItem ? 'Edit Course' : 'Add New Course'}</DialogTitle>
        <form onSubmit={handleCourseSubmit}>
          <DialogContent dividers>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField fullWidth label="Course Code" required value={courseFormData.code} onChange={(e) => setCourseFormData({ ...courseFormData, code: e.target.value })} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Course Name" required value={courseFormData.name} onChange={(e) => setCourseFormData({ ...courseFormData, name: e.target.value })} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions><Button onClick={() => setIsCourseModalOpen(false)}>Cancel</Button><Button type="submit" variant="contained">Save</Button></DialogActions>
        </form>
      </Dialog>

      {/* Category Modal */}
      <Dialog open={isCategoryModalOpen} onClose={() => setIsCategoryModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{editingItem ? 'Edit Category' : 'Add New Category'}</DialogTitle>
        <form onSubmit={handleCategorySubmit}>
          <DialogContent dividers>
            <Grid item xs={12}>
              <TextField fullWidth label="Category Name (e.g. Regular, Executive)" required value={categoryFormData.name} onChange={(e) => setCategoryFormData({ ...categoryFormData, name: e.target.value })} />
            </Grid>
          </DialogContent>
          <DialogActions><Button onClick={() => setIsCategoryModalOpen(false)}>Cancel</Button><Button type="submit" variant="contained">Save</Button></DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default ProgramDetails;
