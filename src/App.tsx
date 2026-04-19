import { useState, useEffect } from 'react';
import { 
  Box, 
  CssBaseline, 
  ThemeProvider, 
  Container, 
  Paper, 
  Typography, 
  Button, 
  CircularProgress,
  Alert,
  Snackbar,
  Grid
} from '@mui/material';
import theme from './theme';
import UserSelection from './components/UserSelection';
import RecordForm from './components/RecordForm';
import AIResultView from './components/AIResultView';
import { users } from './data/userListData';
import { useGemini } from './hooks/useGemini';

const STORAGE_KEY = 'my-report-app-data';

export interface UserInput {
  content: string;
}

export interface AIResult {
  status: string;
  observation: string;
}

function App() {
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [userInputs, setUserInputs] = useState<Record<string, UserInput>>({});
  const [aiResults, setAiResults] = useState<Record<string, AIResult>>({});
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const { generateRecords, loading, error } = useGemini();

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        
        // Migration logic: convert old task/condition to content
        const migratedInputs: Record<string, UserInput> = {};
        Object.entries(parsed.userInputs || {}).forEach(([id, input]: [string, any]) => {
          if (typeof input.content === 'string') {
            migratedInputs[id] = input;
          } else {
            const parts = [];
            if (input.task) parts.push(input.task);
            if (input.condition) parts.push(input.condition);
            migratedInputs[id] = { content: parts.join('\n') };
          }
        });

        setSelectedUserIds(parsed.selectedUserIds || []);
        setUserInputs(migratedInputs);
      } catch (e) {
        console.error('Failed to load storage', e);
      }
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ selectedUserIds, userInputs }));
  }, [selectedUserIds, userInputs]);

  const handleUserSelect = (id: string) => {
    setSelectedUserIds(prev => 
      prev.includes(id) ? prev.filter(u => u !== id) : [...prev, id]
    );
  };

  const handleBatchSelect = (ids: string[]) => {
    setSelectedUserIds(ids);
  };

  const handleInputChange = (id: string, field: keyof UserInput, value: string) => {
    setUserInputs(prev => ({
      ...prev,
      [id]: {
        ...(prev[id] || { content: '' }),
        [field]: value
      }
    }));
  };

  const handleGenerateAI = async () => {
    const selectedUsers = users.filter(u => selectedUserIds.includes(u.id));
    if (selectedUsers.length === 0) {
      setSnackbarMessage('利用者を選択してください');
      setSnackbarOpen(true);
      return;
    }

    const inputs = selectedUsers.map(user => ({
      name: user.name,
      content: userInputs[user.id]?.content || ''
    }));

    const results = await generateRecords(inputs);
    if (results) {
      const resultsMap: Record<string, AIResult> = {};
      selectedUsers.forEach((user, index) => {
        resultsMap[user.id] = results[index];
      });
      setAiResults(resultsMap);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
        <AppBar />
        
        <Box sx={{ flexGrow: 1, p: 3 }}>
          <Grid container spacing={3}>
            {/* Left Column: User Selection */}
            <Grid size={{ xs: 12, md: 3 }}>
              <Paper sx={{ p: 2, height: '100%', minHeight: '600px', overflow: 'auto' }}>
                <Typography variant="h6" gutterBottom>利用者選択</Typography>
                <UserSelection 
                  selectedUserIds={selectedUserIds} 
                  onSelect={handleUserSelect} 
                  onBatchSelect={handleBatchSelect}
                />
              </Paper>
            </Grid>

            {/* Right Column: Input Forms */}
            <Grid size={{ xs: 12, md: 9 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Paper sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>支援内容入力</Typography>
                  {selectedUserIds.length === 0 ? (
                    <Typography color="text.secondary">左側から利用者を選択してください</Typography>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Grid container spacing={2}>
                        {selectedUserIds.map(id => {
                          const user = users.find(u => u.id === id);
                          return user ? (
                            <Grid key={id} size={{ xs: 12, sm: 6, lg: 4 }}>
                              <RecordForm 
                                user={user}
                                input={userInputs[id] || { task: '', condition: '' }}
                                onChange={(field, value) => handleInputChange(id, field, value)}
                                onDelete={() => handleUserSelect(id)}
                              />
                            </Grid>
                          ) : null;
                        })}
                      </Grid>
                      
                      <Button 
                        variant="contained" 
                        size="large" 
                        onClick={handleGenerateAI}
                        disabled={loading}
                        startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
                        sx={{ mt: 2, alignSelf: 'flex-end', minWidth: 200 }}
                      >
                        {loading ? 'AI生成中...' : 'AIに送信'}
                      </Button>
                    </Box>
                  )}
                </Paper>

                {/* Bottom: AI Output */}
                {(Object.keys(aiResults).length > 0 || loading) && (
                  <Paper sx={{ p: 3, mb: 4 }}>
                    <Typography variant="h6" gutterBottom>生成結果</Typography>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    <AIResultView 
                      selectedUserIds={selectedUserIds}
                      results={aiResults}
                      loading={loading}
                    />
                  </Paper>
                )}
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Box>

      <Snackbar 
        open={snackbarOpen} 
        autoHideDuration={3000} 
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMessage}
      />
    </ThemeProvider>
  );
}

const AppBar = () => (
  <Paper square elevation={0} sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'primary.main', color: 'primary.contrastText' }}>
    <Container maxWidth={false}>
      <Typography variant="h5" fontWeight="bold">支援記録WEBアプリ</Typography>
    </Container>
  </Paper>
);

export default App;
