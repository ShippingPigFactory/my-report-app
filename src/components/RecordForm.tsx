import { 
  Box, 
  TextField, 
  Typography, 
  Paper,
  IconButton
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { User } from '../data/userListData';
import type { UserInput } from '../App';

interface RecordFormProps {
  user: User;
  input: UserInput;
  onChange: (field: keyof UserInput, value: string) => void;
  onDelete: () => void;
}

const RecordForm = ({ user, input, onChange, onDelete }: RecordFormProps) => {
  return (
    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2, position: 'relative' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle1" fontWeight="bold">
          {user.name}さん
        </Typography>
        <IconButton size="small" onClick={onDelete} sx={{ color: 'text.secondary' }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          label="内容・様子"
          placeholder="作業内容や利用者の様子を入力"
          fullWidth
          multiline
          rows={4}
          value={input.content}
          onChange={(e) => onChange('content', e.target.value)}
          variant="outlined"
          size="small"
        />
      </Box>
    </Paper>
  );
};

export default RecordForm;
