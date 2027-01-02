/**
 * DEC-454: whether the author takes a product on his road trips today: a green check and its sentence, or what he takes
 * now in its place; nothing for a product that says neither. `outingsHref` adds the link to the road trips, where the
 * line stands outside another link.
 */
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { Icon } from '@/components/layout/icon';
import { requestMessages } from '@/messages/request';

export async function UsageLine({
  isCurrent,
  replacement = null,
  outingsHref,
}: {
  isCurrent: boolean;
  replacement?: string | null;
  outingsHref?: string;
}) {
  if (!isCurrent) {
    return replacement ? (
      <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
        {replacement}
      </Typography>
    ) : null;
  }
  const { product } = await requestMessages();
  return (
    <Typography
      component="span"
      variant="body2"
      sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, color: 'success.main' }}
    >
      <Box component="span" sx={{ display: 'flex', flex: 'none', pt: '1px' }}>
        <Icon name="check" size={18} />
      </Box>
      <span>
        {product.current}
        {outingsHref && (
          <>
            {' · '}
            <Link href={outingsHref} underline="always" color="inherit">
              {product.seeOutings}
            </Link>
          </>
        )}
      </span>
    </Typography>
  );
}
