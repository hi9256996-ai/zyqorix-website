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
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ZYQORIX UI boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#07080D] text-[#F4F6FB] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-white/10 bg-[#0E1019] rounded-xl p-8 space-y-4">
            <h1 className="text-xl font-semibold tracking-tight text-white">
              Something interrupted this view
            </h1>
            <p className="text-sm text-[#A1A8BD] leading-relaxed">
              ZYQORIX encountered a runtime issue while syncing data or rendering this section.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-colors"
            >
              Reload view
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
