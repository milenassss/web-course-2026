import Nav from '@/components/Nav';
import './globals.css';

export const metadata = {
  title: 'Zen Money — учёт финансов',
  description: 'Доходы, расходы и немного ясности.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <main>
          <header>
            <p className="eyebrow">Личные финансы</p>
            <h1>Zen Money</h1>
            <Nav />
          </header>
          {children}
        </main>
      </body>
    </html>
  );
}
