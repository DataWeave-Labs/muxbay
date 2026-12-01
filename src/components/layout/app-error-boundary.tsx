import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface IAppErrorBoundaryProps {
  children: ReactNode;
  label?: string;
  fullPage?: boolean;
}

interface IAppErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<IAppErrorBoundaryProps, IAppErrorBoundaryState> {
  constructor(props: IAppErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): IAppErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[ErrorBoundary${this.props.label ? `:${this.props.label}` : ''}]`, error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        className={
          this.props.fullPage
            ? 'flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center'
            : 'flex h-full min-h-[160px] flex-col items-center justify-center gap-3 p-6 text-center'
        }
      >
        <div className="flex items-center gap-2 text-destructive">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">
            {this.props.label ? `${this.props.label} encountered an error` : 'Something went wrong'}
          </p>
        </div>
        {this.state.message && (
          <p className="max-w-md text-xs text-muted-foreground break-words">
            {this.state.message}
          </p>
        )}
        <Button type="button" variant="outline" size="sm" onClick={this.handleRetry}>
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
          Retry
        </Button>
      </div>
    );
  }
}

export default AppErrorBoundary;
