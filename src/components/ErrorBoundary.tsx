import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    (this as any).setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if ((this.state as any).hasError) {
      let errorMessage = "Algo salió mal. Por favor, intenta de nuevo.";
      
      try {
        if ((this.state as any).error?.message) {
          const parsed = JSON.parse((this.state as any).error.message);
          if (parsed.error && parsed.error.includes('permissions')) {
            errorMessage = "No tienes permisos suficientes para realizar esta acción.";
          }
        }
      } catch (e) {
        // Not a JSON error, use default
      }

      return (
        <div className="h-screen w-screen bg-black flex items-center justify-center p-6">
          <div className="max-w-md w-full glass-card p-8 text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="text-red-500 w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold mb-4">¡Ups! Error Inesperado</h2>
            <p className="text-gray-400 mb-8">{errorMessage}</p>
            <button 
              onClick={this.handleReset}
              className="w-full bg-brand-primary text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-brand-primary/90 transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              Recargar Aplicación
            </button>
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

export default ErrorBoundary;
