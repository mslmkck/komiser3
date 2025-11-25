import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
    children: React.ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
    error?: Error;
    errorInfo?: React.ErrorInfo;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = {
            hasError: false,
            error: undefined,
            errorInfo: undefined
        };
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return {
            hasError: true,
            error
        };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        // Konsola logla
        console.error('🚨 Error caught by ErrorBoundary:', error);
        console.error('Component stack:', errorInfo.componentStack);

        // State'i güncelle
        this.setState({
            error,
            errorInfo
        });

        // İsterseniz Supabase'e de loglayabilirsiniz:
        /*
        import { supabase } from '../src/lib/supabase';
        
        supabase.from('error_logs').insert({
          error_message: error.message,
          error_stack: error.stack,
          component_stack: errorInfo.componentStack,
          timestamp: new Date().toISOString(),
          user_agent: navigator.userAgent
        });
        */
    }

    handleReset = () => {
        this.setState({
            hasError: false,
            error: undefined,
            errorInfo: undefined
        });
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
                    <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center border border-gray-100 dark:border-gray-700">
                        {/* İkon */}
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
                        </div>

                        {/* Başlık */}
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                            Bir Şeyler Yanlış Gitti
                        </h1>

                        {/* Açıklama */}
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            Üzgünüz, beklenmeyen bir hata oluştu. Lütfen sayfayı yenileyin veya daha sonra tekrar deneyin.
                        </p>

                        {/* Development mode'da hata detayları */}
                        {process.env.NODE_ENV === 'development' && this.state.error && (
                            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg text-left">
                                <p className="text-xs font-mono text-red-800 dark:text-red-300 font-bold mb-2">
                                    Hata Detayları (sadece development):
                                </p>
                                <p className="text-xs font-mono text-red-700 dark:text-red-400 whitespace-pre-wrap break-all">
                                    {this.state.error.message}
                                </p>
                            </div>
                        )}

                        {/* Butonlar */}
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <button
                                onClick={this.handleReset}
                                className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center gap-2"
                            >
                                Tekrar Dene
                            </button>
                            <button
                                onClick={() => window.location.reload()}
                                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                            >
                                <RefreshCw className="w-4 h-4" />
                                Sayfayı Yenile
                            </button>
                        </div>

                        {/* Yardım linki */}
                        <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
                            Sorun devam ederse lütfen yönetici ile iletişime geçin.
                        </p>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
