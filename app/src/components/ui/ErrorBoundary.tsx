import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error Boundary component to catch and display errors in child components.
 * Prevents entire app from crashing when a single component fails.
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log error to console (could also send to error tracking service)
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="p-6 flex flex-col items-center justify-center min-h-[200px] bg-term-panel border border-term-red/30 rounded">
          <div className="text-term-red font-bold text-[14px] uppercase tracking-widest mb-2">
            Component Error
          </div>
          <div className="text-term-text text-[12px] mb-4 max-w-md text-center">
            {this.state.error?.message || "An unexpected error occurred"}
          </div>
          <button
            onClick={this.handleRetry}
            className="px-4 py-1.5 bg-term-amber text-term-bg text-[11px] font-bold uppercase tracking-wider hover:bg-term-amber/80"
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Higher-order component wrapper for adding error boundary protection
 */
export function withErrorBoundary<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  displayName?: string
) {
  const WithErrorBoundary: React.FC<P> = (props) => (
    <ErrorBoundary>
      <WrappedComponent {...props} />
    </ErrorBoundary>
  );

  WithErrorBoundary.displayName = displayName || `withErrorBoundary(${WrappedComponent.displayName || WrappedComponent.name})`;
  
  return WithErrorBoundary;
}
