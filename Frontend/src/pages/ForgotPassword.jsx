import React, { useState, useRef, useEffect } from 'react';
import { Mail, Key, ShieldCheck, Lock, CheckCircle2, ArrowLeft, RefreshCw } from 'lucide-react';
import './Auth.css';

const ForgotPassword = () => {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [timer, setTimer] = useState(600); // 10 minutes in seconds

    const codeInputs = useRef([]);

    useEffect(() => {
        let interval;
        if (step === 2 && timer > 0) {
            interval = setInterval(() => {
                setTimer(prev => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [step, timer]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleSendCode = async (e) => {
        if (e) e.preventDefault();
        setError('');
        setMessage('');
        setIsLoading(true);
        try {
            const res = await fetch('http://localhost:7000/api/users/forgotpassword', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();
            if (res.ok) {
                if (step === 2) {
                    setMessage('A new code has been sent to your email.');
                }
                setStep(2);
                setTimer(600);
            } else {
                setError(data.message || 'Something went wrong');
            }
        } catch (err) {
            setError('Server error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        const verificationCode = code.join('');
        try {
            const res = await fetch('http://localhost:7000/api/users/verifycode', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code: verificationCode })
            });
            const data = await res.json();
            if (res.ok) {
                setStep(3);
            } else {
                setError(data.message || 'Invalid or expired code');
            }
        } catch (err) {
            setError('Server error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        setIsLoading(true);
        try {
            const res = await fetch('http://localhost:7000/api/users/resetpasswordwithcode', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code: code.join(''), password })
            });
            const data = await res.json();
            if (res.ok) {
                setStep(5);
            } else {
                setError(data.message || 'Failed to reset password');
            }
        } catch (err) {
            setError('Server error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCodeChange = (e, index) => {
        const value = e.target.value;
        if (isNaN(value)) return;

        const newCode = [...code];
        newCode[index] = value.substring(value.length - 1);
        setCode(newCode);

        if (value && index < 5) {
            codeInputs.current[index + 1].focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === 'Backspace' && !code[index] && index > 0) {
            codeInputs.current[index - 1].focus();
        }
    };

    const steps = [
        { id: 1, label: 'Request Reset' },
        { id: 2, label: 'Verify Code' },
        { id: 3, label: 'Code Verified' },
        { id: 4, label: 'Set Password' }
    ];

    return (
        <div className="auth-container">
            <div className="auth-card" style={{ maxWidth: '450px' }}>
                
                {/* Step Indicators */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', position: 'relative' }}>
                    {steps.map((s, i) => (
                        <div key={s.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, flex: 1 }}>
                            <div style={{ 
                                width: '28px', height: '28px', borderRadius: '50%', 
                                background: step >= s.id ? 'var(--admin-accent)' : '#2d2d3a',
                                color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '12px', fontWeight: 'bold', marginBottom: '8px',
                                border: step === s.id ? '4px solid rgba(124, 58, 237, 0.2)' : 'none',
                                transition: 'all 0.3s ease'
                            }}>
                                {step > s.id ? '✓' : s.id}
                            </div>
                            <span style={{ fontSize: '10px', color: step >= s.id ? '#fff' : '#6b7280', textAlign: 'center' }}>{s.label}</span>
                        </div>
                    ))}
                    <div style={{ 
                        position: 'absolute', top: '14px', left: '10%', right: '10%', height: '2px', 
                        background: '#2d2d3a', zIndex: 0 
                    }}>
                        <div style={{ 
                            width: `${((step - 1) / (steps.length - 1)) * 100}%`, 
                            height: '100%', background: 'var(--admin-accent)', transition: 'width 0.3s ease' 
                        }} />
                    </div>
                </div>

                {message && (
                    <div style={{ 
                        padding: '12px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', 
                        color: '#10b981', fontSize: '0.85rem', marginBottom: '20px', textAlign: 'center' 
                    }}>
                        {message}
                    </div>
                )}

                {error && (
                    <div style={{ 
                        padding: '12px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', 
                        color: '#ef4444', fontSize: '0.85rem', marginBottom: '20px', textAlign: 'center' 
                    }}>
                        {error}
                    </div>
                )}

                {/* STEP 1: Request Code */}
                {step === 1 && (
                    <div className="fade-in">
                        <div className="auth-header">
                            <div style={{ background: 'rgba(124, 58, 237, 0.1)', width: '60px', height: '60px', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                                <Key size={30} color="var(--admin-accent)" />
                            </div>
                            <h2>Forgot Password</h2>
                            <p>Enter your email to receive a 6-digit reset code</p>
                        </div>
                        <form onSubmit={handleSendCode}>
                            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <label style={{ alignSelf: 'flex-start' }}>EMAIL ADDRESS</label>
                                <div style={{ position: 'relative', width: '100%' }}>
                                    <Mail size={18} style={{ position: 'absolute', left: '12px', top: '15px', opacity: 0.5 }} />
                                    <input 
                                        type="email" placeholder="name@example.com" value={email} 
                                        onChange={(e) => setEmail(e.target.value)} required
                                        style={{ paddingLeft: '40px', width: '100%' }}
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                                <button type="submit" className="auth-submit" disabled={isLoading} style={{ width: '100%' }}>
                                    {isLoading ? <RefreshCw className="spin" size={20} /> : 'Send Reset Code'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* STEP 2: Verify Code */}
                {step === 2 && (
                    <div className="fade-in">
                        <div className="auth-header">
                            <div style={{ background: 'rgba(124, 58, 237, 0.1)', width: '60px', height: '60px', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                                <ShieldCheck size={30} color="var(--admin-accent)" />
                            </div>
                            <h2>Verify Code</h2>
                            <p>Enter the 6-digit code sent to <br/><span style={{ color: 'var(--admin-accent)' }}>{email}</span></p>
                        </div>
                        <form onSubmit={handleVerifyCode}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '25px' }}>
                                {code.map((digit, i) => (
                                    <input 
                                        key={i}
                                        ref={el => codeInputs.current[i] = el}
                                        type="text" maxLength="1" value={digit}
                                        onChange={(e) => handleCodeChange(e, i)}
                                        onKeyDown={(e) => handleKeyDown(e, i)}
                                        style={{ 
                                            width: '45px', height: '55px', textAlign: 'center', fontSize: '1.5rem',
                                            fontWeight: 'bold', background: '#1a1a24', border: '1px solid #2d2d3a',
                                            color: '#fff'
                                        }}
                                    />
                                ))}
                            </div>
                            <div style={{ textAlign: 'center', marginBottom: '25px', fontSize: '0.85rem' }}>
                                <span style={{ color: '#6b7280' }}>Code will expire in </span>
                                <span style={{ color: '#ef4444', fontWeight: 'bold' }}>{formatTime(timer)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                                <button type="submit" className="auth-submit" disabled={isLoading} style={{ width: '100%' }}>
                                    {isLoading ? <RefreshCw className="spin" size={20} /> : 'Verify Code'}
                                </button>
                            </div>
                            <div style={{ textAlign: 'center', marginTop: '15px' }}>
                                <button 
                                    type="button" onClick={handleSendCode}
                                    style={{ background: 'none', border: 'none', color: 'var(--admin-accent)', cursor: 'pointer', fontSize: '0.85rem' }}
                                >
                                    Resend Code
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* STEP 3: Code Verified */}
                {step === 3 && (
                    <div className="fade-in" style={{ textAlign: 'center' }}>
                        <div style={{ background: 'rgba(16, 185, 129, 0.1)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 25px' }}>
                            <CheckCircle2 size={50} color="#10b981" />
                        </div>
                        <h2 style={{ marginBottom: '10px' }}>Code Verified</h2>
                        <p style={{ color: '#6b7280', marginBottom: '30px' }}>Your code has been verified successfully. <br/> Please set your new password.</p>
                        <button onClick={() => setStep(4)} className="auth-submit">
                            Continue
                        </button>
                    </div>
                )}

                {/* STEP 4: Set New Password */}
                {step === 4 && (
                    <div className="fade-in">
                        <div className="auth-header">
                            <div style={{ background: 'rgba(124, 58, 237, 0.1)', width: '60px', height: '60px', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                                <Lock size={30} color="var(--admin-accent)" />
                            </div>
                            <h2>Set New Password</h2>
                            <p>Create a strong new password for your account</p>
                        </div>
                        <form onSubmit={handleResetPassword}>
                            <div className="form-group">
                                <label>NEW PASSWORD</label>
                                <input 
                                    type="password" value={password} onChange={(e) => setPassword(e.target.value)} 
                                    required minLength="6" placeholder="••••••••"
                                />
                            </div>
                            <div className="form-group">
                                <label>CONFIRM PASSWORD</label>
                                <input 
                                    type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} 
                                    required minLength="6" placeholder="••••••••"
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                                <button type="submit" className="auth-submit" disabled={isLoading} style={{ width: '100%' }}>
                                    {isLoading ? <RefreshCw className="spin" size={20} /> : 'Set New Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* STEP 5: Password Updated */}
                {step === 5 && (
                    <div className="fade-in" style={{ textAlign: 'center' }}>
                        <div style={{ background: 'rgba(16, 185, 129, 0.1)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 25px' }}>
                            <CheckCircle2 size={50} color="#10b981" />
                        </div>
                        <h2 style={{ marginBottom: '10px' }}>Password Updated</h2>
                        <p style={{ color: '#6b7280', marginBottom: '30px' }}>Your password has been reset successfully.</p>
                        <button onClick={() => window.location.href = '/login'} className="auth-submit">
                            Go to Login
                        </button>
                    </div>
                )}

                <div className="auth-footer" style={{ marginTop: '25px', borderTop: '1px solid #2d2d3a', paddingTop: '20px' }}>
                    <a href="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#6b7280', textDecoration: 'none', fontSize: '0.9rem' }}>
                        <ArrowLeft size={16} /> Back to Login
                    </a>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
