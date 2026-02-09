import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

export const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const token = searchParams.get('token');

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (newPassword.length < 8) {
            setError('Password must be at least 8 characters long');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await authService.resetPassword(token, newPassword);
            setMessage(response?.message || 'Password reset successfully. Redirecting to login...');
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password. The link may have expired.');
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4f6' }}>
                <div style={{ backgroundColor: 'white', padding: '32px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', textAlign: 'center' }}>
                    <h2 style={{ color: '#dc2626', marginBottom: '16px' }}>Invalid Reset Link</h2>
                    <p style={{ color: '#4b5563', marginBottom: '24px' }}>This password reset link is invalid or missing a token.</p>
                    <button onClick={() => navigate('/login')} style={{ backgroundColor: '#2563eb', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#0f172a',
            backgroundImage: `
                radial-gradient(at 0% 0%, rgba(37, 99, 235, 0.15) 0, transparent 50%),
                radial-gradient(at 100% 0%, rgba(30, 64, 175, 0.15) 0, transparent 50%)
            `,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
            padding: '24px',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <div style={{
                width: '100%',
                maxWidth: '440px',
                zIndex: 1,
                animation: 'fadeIn 0.6s ease-out'
            }}>
                <div style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: '24px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                    padding: '48px',
                    color: 'white'
                }}>
                    <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                        <h1 style={{
                            fontSize: '28px',
                            fontWeight: '800',
                            marginBottom: '12px',
                            background: 'linear-gradient(to right, #fff, #94a3b8)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}>
                            New Security Key
                        </h1>
                        <p style={{ fontSize: '15px', color: '#94a3b8' }}>
                            Strengthen your account security with a new password.
                        </p>
                    </div>

                    {message ? (
                        <div style={{
                            padding: '20px',
                            backgroundColor: 'rgba(16, 185, 129, 0.1)',
                            color: '#6ee7b7',
                            borderRadius: '12px',
                            textAlign: 'center',
                            border: '1px solid rgba(16, 185, 129, 0.2)',
                            fontSize: '15px'
                        }}>
                            ✅ {message}
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#e2e8f0' }}>
                                    New Password
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="••••••••"
                                    style={{
                                        width: '100%',
                                        padding: '12px 16px',
                                        backgroundColor: 'rgba(15, 23, 42, 0.4)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '12px',
                                        fontSize: '15px',
                                        color: 'white',
                                        boxSizing: 'border-box',
                                        outline: 'none',
                                        transition: 'all 0.2s'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                                    onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                />
                            </div>

                            <div style={{ marginBottom: '32px' }}>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#e2e8f0' }}>
                                    Confirm New Password
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="••••••••"
                                    style={{
                                        width: '100%',
                                        padding: '12px 16px',
                                        backgroundColor: 'rgba(15, 23, 42, 0.4)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '12px',
                                        fontSize: '15px',
                                        color: 'white',
                                        boxSizing: 'border-box',
                                        outline: 'none',
                                        transition: 'all 0.2s'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                                    onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                                />
                            </div>

                            {error && (
                                <div style={{
                                    padding: '12px',
                                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                    color: '#fca5a5',
                                    borderRadius: '12px',
                                    fontSize: '13px',
                                    marginBottom: '24px',
                                    border: '1px solid rgba(239, 68, 68, 0.2)'
                                }}>
                                    ❌ {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    width: '100%',
                                    padding: '16px',
                                    backgroundColor: loading ? '#334155' : '#2563eb',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontSize: '16px',
                                    fontWeight: '700',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.25)',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {loading ? 'Processing...' : 'Update Security Key'}
                            </button>
                        </form>
                    )}

                    <div style={{ marginTop: '32px', textAlign: 'center' }}>
                        <button
                            onClick={() => navigate('/login')}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: '#94a3b8',
                                fontSize: '14px',
                                fontWeight: '500',
                                cursor: 'pointer',
                                transition: 'color 0.2s'
                            }}
                            onMouseOver={(e) => e.target.style.color = '#fff'}
                            onMouseOut={(e) => e.target.style.color = '#94a3b8'}
                        >
                            Return to System Entry
                        </button>
                    </div>
                </div>
            </div>
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default ResetPassword;
