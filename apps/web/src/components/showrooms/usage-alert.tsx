/**
 * DEC-457: the green alert of MUI in the tile of a product that the author takes on his road trips today.
 */
import Alert from '@mui/material/Alert';
import { requestMessages } from '@/messages/request';

export async function UsageAlert() {
  const { product } = await requestMessages();
  return (
    <Alert severity="success" role="note" sx={alertSx}>
      {product.current}
    </Alert>
  );
}

/** Lower than an alert of the page, and without its line, inside a card. */
const alertSx = {
  border: 0,
  borderRadius: '10px',
  py: 0.25,
  px: 1.5,
  fontSize: 14,
  lineHeight: 1.45,
  alignItems: 'center',
  '& .MuiAlert-icon': { mr: 1, py: 0.5, fontSize: 20 },
  '& .MuiAlert-message': { py: 0.5 },
} as const;
