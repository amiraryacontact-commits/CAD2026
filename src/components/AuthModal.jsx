import { useState } from 'react';
import { X, Mail, Lock } from 'lucide-react';
import './AuthModal.css';

const AuthModal = ({ isOpen, onClose, onAuth }) => {
    const [mode, setMode] = useState('login'); // 'login' or 'signup'
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await onAuth(mode, email, password);
            onClose();
        } catch (err) {
            setError(err.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>
                    <X size={20} />
                </button>

                <div className="auth-content">
                    <div className="auth-header">
                        <img src="/logo.svg" alt="Dizayn.pro" className="auth-logo" />
                        <h2>{mode === 'login' ? 'Sign In' : 'Sign Up'}</h2>
                        <p>Welcome to Dizayn.pro</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <Mail size={18} />
                            <input
                                type="email"
                                placeholder="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <Lock size={18} />
                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>

                        {error && <div className="error-message">{error}</div>}

                        <button type="submit" className="submit-btn" disabled={loading}>
                            {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Sign Up'}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <p>
                            {mode === 'login' ? "Don't have an account?" : "Already have an account?"}
                            <button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
                                {mode === 'login' ? 'Sign Up' : 'Sign In'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthModal;
