import { 
  Box, 
  Checkbox, 
  FormControlLabel, 
  FormGroup, 
  Typography, 
  Accordion, 
  AccordionSummary, 
  AccordionDetails,
  Divider,
  Button,
  Stack
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { users, groups } from '../data/userListData';

interface UserSelectionProps {
  selectedUserIds: string[];
  onSelect: (id: string) => void;
  onBatchSelect: (ids: string[]) => void;
}

const UserSelection = ({ selectedUserIds, onSelect, onBatchSelect }: UserSelectionProps) => {
  const handlePresetSelect = (filter: 'A型' | 'B型' | 'all' | 'clear' | '川島' | '入田' | '一宮') => {
    let ids: string[] = [];
    if (filter === 'all') {
      ids = users.map(u => u.id);
    } else if (filter === 'clear') {
      ids = [];
    } else if (filter === 'A型' || filter === 'B型') {
      ids = users.filter(u => u.groups.some(g => g.type === filter)).map(u => u.id);
    } else {
      // Location filter
      ids = users.filter(u => u.groups.some(g => g.location === filter)).map(u => u.id);
    }
    onBatchSelect(ids);
  };

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>プリセット選択</Typography>
        <Stack spacing={1}>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button size="small" variant="outlined" onClick={() => handlePresetSelect('A型')}>A型</Button>
            <Button size="small" variant="outlined" onClick={() => handlePresetSelect('B型')}>B型</Button>
            <Button size="small" variant="outlined" onClick={() => handlePresetSelect('川島')}>川島</Button>
            <Button size="small" variant="outlined" onClick={() => handlePresetSelect('入田')}>入田</Button>
            <Button size="small" variant="outlined" onClick={() => handlePresetSelect('一宮')}>一宮</Button>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button size="small" variant="outlined" onClick={() => handlePresetSelect('all')}>全選択</Button>
            <Button size="small" variant="outlined" color="error" onClick={() => handlePresetSelect('clear')}>全解除</Button>
          </Box>
        </Stack>
      </Box>

      <Divider sx={{ my: 2 }} />

      {groups.map(group => (
        <Box key={group.type} sx={{ mb: 3 }}>
          <Typography variant="subtitle1" fontWeight="bold" sx={{ color: 'primary.main', mb: 1 }}>
            {group.type}
          </Typography>
          
          {group.locations.map(location => {
            // Filter users who belong to this specific group and location
            const groupUsers = users.filter(user => 
              user.groups.some(g => g.type === group.type && g.location === location)
            );

            if (groupUsers.length === 0) return null;

            return (
              <Accordion 
                key={`${group.type}-${location}`} 
                defaultExpanded 
                elevation={0}
                sx={{ 
                  '&:before': { display: 'none' },
                  border: '1px solid',
                  borderColor: 'divider',
                  mb: 1,
                  borderRadius: '8px !important'
                }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="body2" fontWeight="medium">{location}</Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ pt: 0 }}>
                  <FormGroup>
                    {groupUsers.map(user => (
                      <FormControlLabel
                        key={`${group.type}-${location}-${user.id}`}
                        control={
                          <Checkbox 
                            size="small"
                            checked={selectedUserIds.includes(user.id)}
                            onChange={() => onSelect(user.id)}
                          />
                        }
                        label={<Typography variant="body2">{user.name}</Typography>}
                      />
                    ))}
                  </FormGroup>
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Box>
      ))}
    </Box>
  );
};

export default UserSelection;
