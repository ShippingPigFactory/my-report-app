import { 
  Box, 
  Typography, 
  Paper, 
  Button, 
  Divider,
  Stack,
  IconButton,
  Tooltip,
  Skeleton
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import type { AIResult } from '../App';
import { users } from '../data/userListData';

interface AIResultViewProps {
  selectedUserIds: string[];
  results: Record<string, AIResult>;
  loading: boolean;
}

const AIResultView = ({ selectedUserIds, results, loading }: AIResultViewProps) => {
  const handleCopy = (id: string) => {
    const result = results[id];
    if (!result) return;
    const text = `状態：\n${result.status}\n\n考察：\n${result.observation}`;
    navigator.clipboard.writeText(text);
  };

  const handleCopyPart = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const handleCopyAll = () => {
    const text = selectedUserIds
      .map(id => {
        const user = users.find(u => u.id === id);
        const result = results[id];
        if (!user || !result) return '';
        return `${user.name}さん\n状態：\n${result.status}\n\n考察：\n${result.observation}\n`;
      })
      .filter(t => t !== '')
      .join('\n---\n\n');
    navigator.clipboard.writeText(text);
  };

  if (loading && selectedUserIds.length > 0 && Object.keys(results).length === 0) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {[1, 2].map(i => (
          <Skeleton key={i} variant="rectangular" height={150} sx={{ borderRadius: 2 }} />
        ))}
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button 
          variant="outlined" 
          startIcon={<ContentCopyIcon />} 
          onClick={handleCopyAll}
          disabled={Object.keys(results).length === 0}
        >
          全件コピー
        </Button>
      </Box>

      {selectedUserIds.map(id => {
        const user = users.find(u => u.id === id);
        const result = results[id];
        
        if (!user) return null;

        return (
          <Paper key={id} variant="outlined" sx={{ p: 2, position: 'relative' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
              <Typography variant="subtitle1" fontWeight="bold">
                {user.name}さん
              </Typography>
              <Tooltip title="一括コピー">
                <IconButton size="small" onClick={() => handleCopy(id)} disabled={!result}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
            
            {!result ? (
              <Skeleton variant="text" sx={{ fontSize: '1rem' }} width="80%" />
            ) : (
              <Stack spacing={2}>
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary" fontWeight="bold">状態：</Typography>
                    <Tooltip title="「状態」をコピー">
                      <IconButton size="small" onClick={() => handleCopyPart(result.status)}>
                        <ContentCopyIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mt: 0.5 }}>
                    {result.status}
                  </Typography>
                </Box>
                <Divider />
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary" fontWeight="bold">考察：</Typography>
                    <Tooltip title="「考察」をコピー">
                      <IconButton size="small" onClick={() => handleCopyPart(result.observation)}>
                        <ContentCopyIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mt: 0.5 }}>
                    {result.observation}
                  </Typography>
                </Box>
              </Stack>
            )}
          </Paper>
        );
      })}
    </Box>
  );
};

export default AIResultView;
