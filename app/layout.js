import './globals.css';
import './envelope.css';

export const metadata = {
  title: 'Farida & Yossef — Wedding Invitation',
  description: 'You are cordially invited — kindly open this envelope.',
  themeColor: '#FAF7F2',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning={true}>{children}</body>
    </html>
  );
}
