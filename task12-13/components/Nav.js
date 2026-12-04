import Link from 'next/link';

// Навигация через next/link — переход без перезагрузки страницы.
export default function Nav() {
  return (
    <nav className="nav">
      <Link href="/">Операции</Link>
      <Link href="/add">Добавить операцию</Link>
    </nav>
  );
}
