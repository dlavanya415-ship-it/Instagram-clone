import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Something went wrong while rendering the page.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-zinc-950 p-6">
          <div className="max-w-md w-full border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 text-center space-y-4">
            <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              Unable to load view
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {this.state.message.startsWith('{')
                ? 'A permission or network check interrupted this action. Please reload to continue.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Reload Lumengram
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
