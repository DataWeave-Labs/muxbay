import type { NextPage, NextPageContext } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface IErrorPageProps {
  statusCode?: number;
}

const ErrorPage: NextPage<IErrorPageProps> = ({ statusCode }) => (
  <>
    <Head>
      <title>{statusCode ? `${statusCode} - muxbay` : 'Error - muxbay'}</title>
    </Head>
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">{statusCode ?? 'Error'}</h1>
      <p className="text-sm text-muted-foreground">
        {statusCode
          ? `An error ${statusCode} occurred on the server.`
          : 'An unexpected client error occurred.'}
      </p>
      <Link href="/">
        <Button type="button" variant="outline" size="sm">
          Back to home
        </Button>
      </Link>
    </div>
  </>
);

ErrorPage.getInitialProps = ({ res, err }: NextPageContext) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};

export default ErrorPage;
