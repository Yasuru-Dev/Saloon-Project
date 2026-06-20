import { ImageResponse } from 'next/og';

export const size = {
  width: 192,
  height: 192,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 90,
          background: '#07090E',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#F1D28C',
          border: '8px solid #D4AF37',
          borderRadius: '24%',
          fontFamily: 'sans-serif',
          fontWeight: 'bold',
        }}
      >
        HP
      </div>
    ),
    {
      ...size,
    }
  );
}
