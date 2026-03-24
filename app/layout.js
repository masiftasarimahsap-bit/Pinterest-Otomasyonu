import './globals.css';

export const metadata = {
  title: 'PinFlow - Pinterest Otomasyon',
  description: 'Pinterest üzerinden otomatik pin paylaşarak Etsy mağazanıza trafik çekin',
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <body>
        {children}
      </body>
    </html>
  );
}
