import { useState } from 'react';
import { X, User, Mail, Calendar, FolderPlus, Clock, Building2 } from 'lucide-react';
import './ProfileModal.css';

const ProfileModal = ({ isOpen, onClose, user }) => {
    const [activeTab, setActiveTab] = useState('profile');

    if (!isOpen) return null;

    const mockProjects = [
        { id: 1, name: 'Villa Complex Design', status: 'in_progress', date: '2026-02-10', buildings: 3 },
        { id: 2, name: 'Office Tower', status: 'completed', date: '2026-02-05', buildings: 1 },
        { id: 3, name: 'Residential Block', status: 'draft', date: '2026-02-01', buildings: 2 },
    ];

    const handleNewProject = () => {
        console.log('Creating new project...');
        // TODO: Implement project creation
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-container" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="modal-header">
                    <div className="modal-title">
                        <User size={20} />
                        <h2>Profile</h2>
                    </div>
                    <button className="modal-close" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="modal-tabs">
                    <button
                        className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
                        onClick={() => setActiveTab('profile')}
                    >
                        <User size={16} />
                        Profile
                    </button>
                    <button
                        className={`tab ${activeTab === 'projects' ? 'active' : ''}`}
                        onClick={() => setActiveTab('projects')}
                    >
                        <Building2 size={16} />
                        Projects
                    </button>
                </div>

                {/* Content */}
                <div className="modal-content">
                    {activeTab === 'profile' && (
                        <div className="profile-section">
                            <div className="profile-info">
                                <div className="profile-avatar">
                                    <User size={40} />
                                </div>
                                <div className="profile-details">
                                    <h3>{user?.email || 'Guest User'}</h3>
                                    <p className="profile-role">Architect</p>
                                </div>
                            </div>

                            <div className="info-grid">
                                <div className="info-item">
                                    <Mail size={16} />
                                    <div>
                                        <label>Email</label>
                                        <p>{user?.email || 'Not logged in'}</p>
                                    </div>
                                </div>
                                <div className="info-item">
                                    <Calendar size={16} />
                                    <div>
                                        <label>Member Since</label>
                                        <p>February 2026</p>
                                    </div>
                                </div>
                                <div className="info-item">
                                    <Building2 size={16} />
                                    <div>
                                        <label>Total Projects</label>
                                        <p>{mockProjects.length}</p>
                                    </div>
                                </div>
                                <div className="info-item">
                                    <Clock size={16} />
                                    <div>
                                        <label>Active Projects</label>
                                        <p>{mockProjects.filter(p => p.status === 'in_progress').length}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'projects' && (
                        <div className="projects-section">
                            <div className="projects-header">
                                <h3>Project History</h3>
                                <button className="new-project-btn" onClick={handleNewProject}>
                                    <FolderPlus size={16} />
                                    New Project
                                </button>
                            </div>

                            <div className="projects-list">
                                {mockProjects.map((project) => (
                                    <div key={project.id} className="project-card">
                                        <div className="project-info">
                                            <h4>{project.name}</h4>
                                            <div className="project-meta">
                                                <span className={`status ${project.status}`}>
                                                    {project.status.replace('_', ' ')}
                                                </span>
                                                <span className="project-buildings">
                                                    <Building2 size={14} />
                                                    {project.buildings} {project.buildings === 1 ? 'Building' : 'Buildings'}
                                                </span>
                                                <span className="project-date">
                                                    <Calendar size={14} />
                                                    {project.date}
                                                </span>
                                            </div>
                                        </div>
                                        <button className="project-view-btn">View</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProfileModal;
