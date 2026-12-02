import { Link } from 'react-router-dom';
import { FlyingCrane } from '../components/motion/FlyingCrane';

export default function NotFound() {
  return (
    <div className="mx-auto grid max-w-page items-center gap-12 px-4 pb-16 pt-32 sm:px-8 sm:pt-40 md:grid-cols-[1.1fr_1fr]">
      <meta name="robots" content="noindex" />
      <div>
        <p className="label text-ink">404</p>
        <h1 className="h-page mt-5">This page flew off.</h1>
        <p className="lede mt-6 max-w-md">The link may be old, or there may be a typo in the address.</p>
        <Link to="/" className="btn-primary mt-10">Back to the home page</Link>
      </div>
      <div aria-hidden="true" className="relative grid aspect-square place-items-center overflow-hidden bg-green-deep">
        <div className="print-grain pointer-events-none absolute inset-0" />
        <FlyingCrane className="w-2/3 -rotate-6" />
      </div>
    </div>
  );
}
