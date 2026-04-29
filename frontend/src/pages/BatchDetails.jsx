import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Breadcrumbs,
  Link,
  Tooltip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Select,
  MenuItem
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Upload as UploadIcon,
  Visibility as ViewIcon,
  Delete as DeleteIcon,
  FilePresent as FileIcon
} from '@mui/icons-material';

const BatchDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [batch, setBatch] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const fileInputRef = useRef(null);
  const { user: currentUser } = useAuth();
  const canEdit = currentUser?.role !== 'VIEW';

  useEffect(() => {
    fetchBatchData();
  }, [id]);

  const fetchBatchData = async () => {
    setLoading(true);
    try {
      const [batchRes, studentRes] = await Promise.all([
        api.get(`/batches/${id}/`),
        api.get(`/batches/${id}/students/`)
      ]);
      setBatch(batchRes.data);
      setStudents(studentRes.data);
    } catch (err) {
      console.error('Failed to fetch batch details', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await api.post(`/batches/${id}/upload-students/`, formData);
      setUploadResult({ type: 'success', message: res.data.message });
      fetchBatchData();
      setTimeout(() => {
        setIsUploadModalOpen(false);
        setUploadResult(null);
        setSelectedFile(null);
      }, 2000);
    } catch (err) {
      setUploadResult({ type: 'error', message: 'Failed to upload students' });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteStudent = async (studentId) => {
    try {
      await api.delete(`/students/${studentId}/`);
      fetchBatchData();
    } catch (err) {
      alert('Error deleting student');
    }
  };

  const getStatusChip = (status) => {
    const colors = {
      ACTIVE: 'success',
      INACTIVE: 'default',
      DROPPED_OUT: 'error',
      THESIS: 'info',
      GRADUATED: 'primary'
    };
    return <Chip label={status} color={colors[status] || 'default'} size="small" variant="outlined" />;
  };

  const handleUpdateStudent = async (studentId, field, value) => {
    try {
      await api.patch(`/students/${studentId}/`, { [field]: value });
      setStudents(prev => prev.map(s => s.id === studentId ? { ...s, [field]: value } : s));
    } catch (err) {
      alert('Failed to update student');
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  if (!batch) return <Typography>Batch not found.</Typography>;

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Breadcrumbs sx={{ mb: 2 }}>
          <Link component="button" variant="body2" onClick={() => navigate('/batches')} underline="hover" color="inherit">Batches</Link>
          <Typography variant="body2" color="text.primary">{batch.label}</Typography>
        </Breadcrumbs>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton onClick={() => navigate('/batches')} sx={{ bgcolor: 'background.paper', boxShadow: 1 }}>
              <ArrowBackIcon />
            </IconButton>
            <Box>
              <Typography variant="h4" fontWeight={700}>{batch.label}</Typography>
              <Typography variant="body2" color="text.secondary">
                {batch.program_name} | {batch.semester} {batch.year} | {batch.category_name}
              </Typography>
            </Box>
          </Box>
          {canEdit && (
            <Button variant="contained" startIcon={<UploadIcon />} onClick={() => setIsUploadModalOpen(true)}>
              Upload Students
            </Button>
          )}
        </Box>
      </Box>

      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom sx={{ mb: 3 }}>Enrolled Students</Typography>
          <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <Table>
              <TableHead sx={{ bgcolor: 'action.hover' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>NAME</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>EMAIL</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>DEGREE</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>STATUS</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="right">ACTIONS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {students.length === 0 ? (
                  <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4 }}>No students enrolled yet. Use CSV upload to add students.</TableCell></TableRow>
                ) : (
                  students.map((student) => (
                    <TableRow key={student.id} hover>
                      <TableCell sx={{ fontWeight: 600, color: 'primary.main' }}>{student.student_id}</TableCell>
                      <TableCell>{student.first_name} {student.last_name}</TableCell>
                      <TableCell>{student.email}</TableCell>
                      <TableCell>
                        <Select
                          size="small"
                          value={student.degree}
                          onChange={(e) => handleUpdateStudent(student.id, 'degree', e.target.value)}
                          disabled={!canEdit}
                          sx={{ minWidth: 100, fontSize: '0.875rem' }}
                        >
                          <MenuItem value="M.Ed">M.Ed</MenuItem>
                          <MenuItem value="MSc">MSc</MenuItem>
                          <MenuItem value="PGD">PGD</MenuItem>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Select
                          size="small"
                          value={student.status}
                          onChange={(e) => handleUpdateStudent(student.id, 'status', e.target.value)}
                          disabled={!canEdit}
                          sx={{ minWidth: 130, fontSize: '0.875rem' }}
                        >
                          <MenuItem value="ACTIVE">Active</MenuItem>
                          <MenuItem value="INACTIVE">Inactive</MenuItem>
                          <MenuItem value="DROPPED_OUT">Dropped Out</MenuItem>
                          <MenuItem value="THESIS">Thesis</MenuItem>
                          <MenuItem value="GRADUATED">Graduated</MenuItem>
                        </Select>
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="View Profile">
                          <IconButton size="small" color="primary" onClick={() => navigate(`/students/${student.id}`)}><ViewIcon fontSize="small" /></IconButton>
                        </Tooltip>
                        {canEdit && (
                          <IconButton size="small" color="error" onClick={() => handleDeleteStudent(student.id)}><DeleteIcon fontSize="small" /></IconButton>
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

      <Dialog open={isUploadModalOpen} onClose={() => !uploading && setIsUploadModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Upload Students via CSV</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ py: 2, textAlign: 'center' }}>
            <input type="file" accept=".csv" hidden ref={fileInputRef} onChange={handleFileChange} />
            <Box
              sx={{
                border: '2px dashed',
                borderColor: selectedFile ? 'primary.main' : 'divider',
                borderRadius: 2,
                p: 4,
                cursor: 'pointer',
                bgcolor: selectedFile ? 'primary.light' : 'transparent',
                transition: '0.3s',
                '&:hover': { bgcolor: 'action.hover' }
              }}
              onClick={() => fileInputRef.current.click()}
            >
              {selectedFile ? (
                <>
                  <FileIcon color="primary" sx={{ fontSize: 48, mb: 1 }} />
                  <Typography variant="body1" fontWeight={600}>{selectedFile.name}</Typography>
                  <Typography variant="caption" color="text.secondary">Click to change file</Typography>
                </>
              ) : (
                <>
                  <UploadIcon color="action" sx={{ fontSize: 48, mb: 1 }} />
                  <Typography variant="body1">Click to select CSV file</Typography>
                  <Typography variant="caption" color="text.secondary">Required headers: Student ID, First Name, Last Name, Email, Contact Number</Typography>
                </>
              )}
            </Box>
            
            {uploadResult && (
              <Alert severity={uploadResult.type} sx={{ mt: 3 }}>{uploadResult.message}</Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsUploadModalOpen(false)} disabled={uploading}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!selectedFile || uploading}
            onClick={handleUpload}
            startIcon={uploading ? <CircularProgress size={20} /> : <UploadIcon />}
          >
            {uploading ? 'Uploading...' : 'Start Upload'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BatchDetails;
