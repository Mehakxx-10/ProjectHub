import React from 'react';

/**
 * ErrorBoundary — catches render errors in its subtree so one broken page
 * doesn't white-screen the whole app. (Error boundaries must be class components.)
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // In a real app, send this to a logging service (Sentry etc.)
    if (typeof this.props.onError === 'function') this.props.onError(error, info);
  }

  handleReset() {
    this.setState({ hasError: false });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert" className="min-h-[50vh] flex flex-col items-center justify-center gap-4 p-8 text-center">
          <h2 className="font-sora font-extrabold text-2xl text-[#132A1D]">Something went wrong</h2>
          <p className="font-inter text-sm text-[#132A1D]/60 max-w-md">
            This page hit an unexpected error. You can try again, or go back to the dashboard.
          </p>
          <div className="flex gap-3">
            <button
              onClick={this.handleReset}
              className="px-5 py-2.5 rounded-xl bg-[#6D4CF2] text-white font-inter font-semibold text-sm cursor-pointer"
            >
              Try again
            </button>
            <a href="/dashboard" className="px-5 py-2.5 rounded-xl border border-[#132A1D]/15 font-inter font-semibold text-sm text-[#132A1D]">
              Go to dashboard
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
