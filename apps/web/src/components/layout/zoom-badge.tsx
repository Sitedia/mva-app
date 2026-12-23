/**
 * GAL-09: the icon of four arrows to the four corners, at the bottom right corner of a photo that opens in the
 * slideshow, as the button of the photo at 360 degrees (PANO-04). It only shows: the link around the photo opens it,
 * and says so to the screen readers.
 */
import ZoomOutMapIcon from '@mui/icons-material/ZoomOutMap';
import Box from '@mui/material/Box';

export function ZoomBadge({ small = false }: { small?: boolean }) {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        right: small ? 6 : 8,
        bottom: small ? 6 : 8,
        display: 'flex',
        p: small ? 0.5 : 0.625,
        borderRadius: '50%',
        color: '#fff',
        bgcolor: 'rgb(0 0 0 / 40%)',
        pointerEvents: 'none',
      }}
    >
      <ZoomOutMapIcon sx={{ fontSize: small ? 18 : 24 }} />
    </Box>
  );
}
