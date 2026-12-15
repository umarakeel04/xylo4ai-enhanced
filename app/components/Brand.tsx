import Link from 'next/link';

export default function Brand() {
  return (
    <Link className="brand" href="/" aria-label="XYLO4AI home">
      <span className="brand-mark" aria-hidden="true" />
      <span>XYLO<span className="brand-accent">4AI</span></span>
    </Link>
  );
}
