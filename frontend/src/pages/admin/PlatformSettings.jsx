import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService from '../../services/ApiService';
import AdminHeader from '../../components/AdminHeader';

const PlatformSettings = () => {
    const [college, setCollege] = useState({
        name: '',
        city: '',
        state: '',
        phone: '',
        website: '',
        address: ''
    });
    const [settings, setSettings] = useState({
        ONE_OFFER_POLICY_ENABLED: 'false'
    });
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await ApiService.get('/college/me');
            if (response) {
                setCollege({
                    name: response.name || '',
                    city: response.city || '',
                    state: response.state || '',
                    phone: response.phone || '',
                    website: response.website || '',
                    address: response.address || ''
                });
            }

            // Fetch System Settings
            const settingsRes = await ApiService.get('/settings');
            if (settingsRes) {
                const s = {};
                settingsRes.forEach(setting => {
                    s[setting.settingKey] = setting.settingValue;
                });
                setSettings(prev => ({ ...prev, ...s }));
            }
        } catch (error) {
            console.error('Failed to fetch profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await Promise.all([
                ApiService.put('/college/profile', college),
                ApiService.post('/settings/bulk', settings)
            ]);
            alert('Settings updated successfully!');
        } catch (error) {
            alert('Failed to update settings: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleChange = (e) => {
        setCollege({ ...college, [e.target.name]: e.target.value });
    };

    const handleSettingChange = (e) => {
        const { name, checked, type, value } = e.target;
        setSettings({ ...settings, [name]: type === 'checkbox' ? (checked ? 'true' : 'false') : value });
    };

    if (loading) return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
            <AdminHeader title="Platform Settings" />
            <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>
                Loading settings...
            </div>
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
            <AdminHeader title="Platform Settings" />

            <div style={{ padding: '30px 40px' }}>
                <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>
                            Manage your college profile and configurations
                        </p>
                    </div>
                    <button
                        onClick={() => navigate('/dashboard')}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#f1f5f9',
                            color: '#475569',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            fontSize: '14px'
                        }}
                    >
                        ← Back to Dashboard
                    </button>
                </div>

                <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', maxWidth: '800px' }}>
                    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '24px' }}>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155' }}>College Name</label>
                            <input
                                type="text"
                                name="name"
                                value={college.name}
                                onChange={handleChange}
                                style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155' }}>City</label>
                                <input
                                    type="text"
                                    name="city"
                                    value={college.city}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155' }}>State</label>
                                <input
                                    type="text"
                                    name="state"
                                    value={college.state}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155' }}>Contact Phone</label>
                            <input
                                type="text"
                                name="phone"
                                value={college.phone}
                                onChange={handleChange}
                                style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155' }}>Address</label>
                            <textarea
                                name="address"
                                value={college.address}
                                onChange={handleChange}
                                rows="3"
                                style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontFamily: 'inherit' }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#334155' }}>Website URL</label>
                            <input
                                type="url"
                                name="website"
                                value={college.website}
                                onChange={handleChange}
                                placeholder="https://example.com"
                                style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                            />
                        </div>

                        <div style={{ padding: '24px 0', borderTop: '2px solid #f1f5f9', marginTop: '12px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e293b', marginBottom: '20px' }}>Placement Policy</h3>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                <div>
                                    <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: 'bold', color: '#334155' }}>One-Offer Policy</h4>
                                    <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>If enabled, students who accept an offer cannot apply for other jobs. Existing pending applications will be withdrawn.</p>
                                </div>
                                <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        name="ONE_OFFER_POLICY_ENABLED"
                                        checked={settings.ONE_OFFER_POLICY_ENABLED === 'true'}
                                        onChange={handleSettingChange}
                                        style={{ opacity: 0, width: 0, height: 0 }}
                                    />
                                    <span style={{
                                        position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
                                        backgroundColor: settings.ONE_OFFER_POLICY_ENABLED === 'true' ? '#3b82f6' : '#ccc',
                                        transition: '.4s', borderRadius: '34px'
                                    }}>
                                        <span style={{
                                            position: 'absolute', content: '""', height: '20px', width: '20px', left: '3px', bottom: '3px',
                                            backgroundColor: 'white', transition: '.4s', borderRadius: '50%',
                                            transform: settings.ONE_OFFER_POLICY_ENABLED === 'true' ? 'translateX(24px)' : 'translateX(0)'
                                        }} />
                                    </span>
                                </label>
                            </div>
                        </div>

                        <div style={{ paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
                            <button
                                type="submit"
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: '#3b82f6',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    fontSize: '16px'
                                }}
                            >
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PlatformSettings;
