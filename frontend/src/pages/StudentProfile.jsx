import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Avatar,
  Chip,
  Divider,
  Switch,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Breadcrumbs,
  Link,
  CircularProgress,
  IconButton,
  Paper
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  School as SchoolIcon,
  CheckCircle as CompleteIcon,
  RadioButtonUnchecked as IncompleteIcon,
  Badge as BadgeIcon
} from '@mui/icons-material';

const StudentProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentData();
  }, [id]);

  const fetchStudentData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/students/${id}/`);
      setStudent(res.data);
    } catch (err) {
      console.error('Failed to fetch student profile', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCourse = async (studentCourseId) => {
    try {
      await api.post(`/student-courses/${studentCourseId}/toggle_completion/`);
      fetchStudentData();
    } catch (err) {
      console.error('Failed to toggle course', err);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  if (!student) return <Typography>Student not found.</Typography>;

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Breadcrumbs sx={{ mb: 2 }}>
          <Link component="button" variant="body2" onClick={() => navigate('/batches')} underline="hover" color="inherit">Batches</Link>
          <Link component="button" variant="body2" onClick={() => navigate(`/batches/${student.batch}`)} underline="hover" color="inherit">Batch Details</Link>
          <Typography variant="body2" color="text.primary">{student.student_id}</Typography>
        </Breadcrumbs>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton onClick={() => navigate(-1)} sx={{ bgcolor: 'background.paper', boxShadow: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" fontWeight={700}>Student Profile</Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Profile Card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', borderRadius: 3 }}>
            <CardContent sx={{ textAlign: 'center', pt: 4 }}>
              <Avatar
                sx={{ width: 100, height: 100, mx: 'auto', mb: 2, bgcolor: 'primary.main', fontSize: 40 }}
              >
                {student.first_name[0]}{student.last_name[0]}
              </Avatar>
              <Typography variant="h5" fontWeight={700}>{student.first_name} {student.last_name}</Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>{student.student_id}</Typography>
              <Box sx={{ mt: 2, mb: 3 }}>
                <Chip label={student.status} color="success" variant="contained" sx={{ fontWeight: 600 }} />
              </Box>
              
              <Divider sx={{ my: 3 }} />
              
              <Box sx={{ textAlign: 'left' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <EmailIcon color="action" fontSize="small" />
                  <Typography variant="body2">{student.email}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <PhoneIcon color="action" fontSize="small" />
                  <Typography variant="body2">{student.contact_number}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <BadgeIcon color="action" fontSize="small" />
                  <Typography variant="body2">Degree: {student.degree}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Course Progress */}
        <Grid item xs={12} md={8}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <SchoolIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>Course Information & Progress</Typography>
              </Box>
              
              <Paper variant="outlined" sx={{ borderRadius: 2 }}>
                <List sx={{ p: 0 }}>
                  {student.courses.length === 0 ? (
                    <ListItem><ListItemText primary="No courses assigned yet." /></ListItem>
                  ) : (
                    student.courses.map((sc, index) => (
                      <React.Fragment key={sc.id}>
                        <ListItem
                          sx={{ 
                            py: 2,
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            alignItems: { xs: 'flex-start', sm: 'center' },
                            gap: 2
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: 'auto' }}>
                            {sc.is_completed ? <CompleteIcon color="success" /> : <IncompleteIcon color="disabled" />}
                          </ListItemIcon>
                          
                          <ListItemText 
                            primary={sc.course_name} 
                            secondary={`Code: ${sc.course_code}`}
                            primaryTypographyProps={{ fontWeight: 600 }}
                            sx={{ m: 0, flex: 1 }}
                          />

                          <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: 1,
                            ml: { sm: 'auto' },
                            mt: { xs: 1, sm: 0 }
                          }}>
                            <Typography variant="caption" color={sc.is_completed ? "success.main" : "text.secondary"} fontWeight={600}>
                              {sc.is_completed ? "COMPLETE" : "INCOMPLETE"}
                            </Typography>
                            <Switch
                              checked={sc.is_completed}
                              onChange={() => handleToggleCourse(sc.id)}
                              color="success"
                            />
                          </Box>
                        </ListItem>
                        {index < student.courses.length - 1 && <Divider />}
                      </React.Fragment>
                    ))
                  )}
                </List>
              </Paper>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default StudentProfile;
