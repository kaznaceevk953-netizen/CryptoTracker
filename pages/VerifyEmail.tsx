import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircleIcon, XCircleIcon } from '../constants';

const VerifyEmail: React.FC = () => {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const verifyEmail = async () => {
            if (!token) {
                setError('Invalid verification token');
                setLoading(false);
                return;
            }

            try {
                // TODO: Implement actual email verification
                await new Promise(resolve => setTimeout(resolve, 1500));
                setSuccess(true);
            } catch (err: any) {
                setError(err.message || 'Failed to verify email');
            } finally {
                setLoading(false);
            }
        };

        verifyEmail();
    }, [token]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
                <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center">
                    <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-cyan-500 mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Verifying your email...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center">
                {success ? (
                    <>
                        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircleIcon className="w-8 h-8 text-green-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                            Email Verified!
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            Your email has been successfully verified. You can now access all features.
                        </p>
                        <Link
                            to="/login"
                            className="inline-block px-6 py-3 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity"
                        >
                            Continue to Login
                        </Link>
                    </>
                ) : (
                    <>
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                            <XCircleIcon className="w-8 h-8 text-red-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                            Verification Failed
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            {error || 'The verification link is invalid or has expired.'}
                        </p>
                        <div className="flex gap-4 justify-center">
                            <Link
                                to="/login"
                                className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                            >
                                Go to Login
                            </Link>
                            <button
                                onClick={() => window.location.reload()}
                                className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity"
                            >
                                Try Again
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default VerifyEmail;

