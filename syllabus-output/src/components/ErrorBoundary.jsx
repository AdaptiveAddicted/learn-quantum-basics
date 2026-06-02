import { Component } from 'react';
import { Link } from 'react-router-dom';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="glass panel" style={{ margin: '40px auto', maxWidth: 480, textAlign: 'center' }}>
          <h2 style={{ marginTop: 0 }}>Something went wrong</h2>
          <p style={{ color: 'var(--text-muted)' }}>An unexpected error occurred. Your progress is saved.</p>
          <Link
            to="/"
            style={{ display: 'inline-block', marginTop: 12, padding: '8px 16px', background: 'var(--primary)', color: 'white', borderRadius: 10, textDecoration: 'none' }}
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Return home
          </Link>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
