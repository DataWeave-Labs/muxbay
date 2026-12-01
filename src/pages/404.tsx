import Head from 'next/head';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const Custom404 = () => (
  <>
    <Head>
      <title>404 - muxbay</title>
    </Head>
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">404</h1>
      <p className="text-sm text-muted-foreground">Page not found.</p>
      <Link href="/">
        <Button type="button" variant="outline" size="sm">
          Back to home
        </Button>
      </Link>
    </div>
  </>
);

export default Custom404;
