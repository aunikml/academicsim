import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Grid,
  Typography,
  Card,
  CardContent,
  Box,
  useTheme,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  TextField,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  Button
} from '@mui/material';
import {
  People as PeopleIcon,
  School as SchoolIcon,
  LibraryBooks as CoursesIcon,
  EmojiEvents as AwardIcon,
  Assignment as ThesisIcon,
  HistoryEdu as ProgramIcon,
  Search as SearchIcon,
  AccountCircle as StudentIcon,
  ArrowForward as ArrowIcon,
  PersonOff as DroppedIcon
} from '@mui/icons-material';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const theme = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery) {
        performSearch();
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard-stats/');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch dashboard stats', err);
    } finally {
      setLoading(false);
    }
  };

  const performSearch = async () => {
    setSearching(true);
    try {
      const res = await api.get(`/students/?search=${searchQuery}`);
      setSearchResults(res.data.slice(0, 5)); // Show top 5 results
    } catch (err) {
      console.error('Search failed', err);
    } finally {
      setSearching(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  if (!stats) return <Typography>Failed to load dashboard data.</Typography>;

  const academicStats = [
    { label: 'Total Enrollment', value: stats.global.total_students, icon: <PeopleIcon fontSize="large" />, color: theme.palette.primary.main, bg: 'rgba(99, 102, 241, 0.1)' },
    { label: 'Academic Programs', value: stats.global.total_programs, icon: <ProgramIcon fontSize="large" />, color: theme.palette.secondary.main, bg: 'rgba(168, 85, 247, 0.1)' },
    { label: 'Alumni (Graduated)', value: stats.global.graduated_students, icon: <AwardIcon fontSize="large" />, color: theme.palette.success.main, bg: 'rgba(34, 197, 94, 0.1)' },
    { label: 'Dropped Out', value: stats.global.dropped_out_students, icon: <DroppedIcon fontSize="large" />, color: theme.palette.error.main, bg: 'rgba(239, 68, 68, 0.1)' },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom sx={{ letterSpacing: -0.5 }}>
            Institutional Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Comprehensive overview of academic programs and enrollment metrics.
          </Typography>
        </Box>
        
        <Box sx={{ width: { xs: '100%', md: 400 }, position: 'relative' }}>
          <TextField
            fullWidth
            placeholder="Search student by ID, Name or Email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="primary" />
                </InputAdornment>
              ),
              endAdornment: searching && <CircularProgress size={20} />,
              sx: { borderRadius: 3, bgcolor: 'background.paper' }
            }}
          />
          
          <AnimatePresence>
            {searchQuery && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                style={{ 
                  position: 'absolute', 
                  top: '100%', 
                  left: 0, 
                  right: 0, 
                  zIndex: 10,
                  marginTop: 8
                }}
              >
                <Paper sx={{ borderRadius: 3, overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }}>
                  {searchResults.length > 0 ? (
                    <List sx={{ p: 0 }}>
                      {searchResults.map((student, index) => (
                        <React.Fragment key={student.id}>
                          <ListItem 
                            button 
                            onClick={() => navigate(`/students/${student.id}`)}
                            sx={{ py: 1.5, '&:hover': { bgcolor: 'action.hover' } }}
                          >
                            <ListItemAvatar>
                              <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.main' }}>
                                <StudentIcon />
                              </Avatar>
                            </ListItemAvatar>
                            <ListItemText 
                              primary={`${student.first_name} ${student.last_name}`}
                              secondary={`${student.student_id} • ${student.email}`}
                              primaryTypographyProps={{ fontWeight: 700 }}
                            />
                            <ArrowIcon fontSize="small" color="action" />
                          </ListItem>
                          {index < searchResults.length - 1 && <Divider />}
                        </React.Fragment>
                      ))}
                    </List>
                  ) : !searching ? (
                    <Box sx={{ p: 3, textAlign: 'center' }}>
                      <Typography variant="body2" color="text.secondary">No students found matching your search.</Typography>
                    </Box>
                  ) : null}
                </Paper>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>
      </Box>

      <motion.div variants={container} initial="hidden" animate="show">
        <Grid container spacing={3} sx={{ mb: 6 }}>
          {academicStats.map((stat, i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <motion.div variants={item}>
                <Card sx={{ height: '100%', borderRadius: 4, boxShadow: '0 4px 20px 0 rgba(0,0,0,0.05)' }}>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 3, 
                      bgcolor: stat.bg,
                      color: stat.color,
                      display: 'flex'
                    }}>
                      {stat.icon}
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                        {stat.label}
                      </Typography>
                      <Typography variant="h4" fontWeight={900}>
                        {stat.value}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12}>
            <motion.div variants={item}>
              <Card sx={{ borderRadius: 4, boxShadow: '0 4px 20px 0 rgba(0,0,0,0.05)' }}>
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
                    <SchoolIcon color="primary" />
                    <Typography variant="h5" fontWeight={800}>
                      Program Academic Summary
                    </Typography>
                  </Box>
                  
                  <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden' }}>
                    <Table>
                      <TableHead sx={{ bgcolor: 'action.hover' }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 800, py: 2 }}>ACADEMIC PROGRAM</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 800 }}>ACTIVE BATCHES</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 800 }}>TOTAL ENROLLMENT</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 800 }}>GRADUATED</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 800 }}>THESIS PHASE</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 800 }}>DROPPED OUT</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {stats.programs.map((prog) => (
                          <TableRow key={prog.id} hover>
                            <TableCell sx={{ py: 2.5 }}>
                              <Typography variant="subtitle1" fontWeight={800} color="primary.main">{prog.short_name}</Typography>
                              <Typography variant="body2" color="text.secondary" sx={{ opacity: 0.8 }}>{prog.name}</Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Typography variant="h6" fontWeight={700}>{prog.active_batches}</Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Typography variant="h6" fontWeight={700}>{prog.total_students}</Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Typography variant="h6" fontWeight={700} color="success.main">{prog.graduated}</Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Typography variant="h6" fontWeight={700} color="warning.main">
                                {prog.thesis_count || 0}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Typography variant="h6" fontWeight={700} color="error.main">
                                {prog.dropped_out_count || 0}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        </Grid>
      </motion.div>
    </Box>
  );
};

export default Dashboard;
