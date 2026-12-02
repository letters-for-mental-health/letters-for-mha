import { WriteLetter } from '../sections/WriteLetter';

/** /write: the letter form on its own page. QR codes point here, so SiteLayout drops the nav and footer for it. Title and canonical come from Seo.tsx. */
export default function Write() {
  return <WriteLetter />;
}
