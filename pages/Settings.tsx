import React, { useState, useEffect, useRef } from 'react';
import { UserCircleIcon, LockClosedIcon, PaintBrushIcon, BellIcon, ArrowDownTrayIcon, LinkIcon, ArrowRightOnRectangleIcon, CameraIcon, SunIcon, MoonIcon, GlobeAltIcon, TrashIcon, ExclamationTriangleIcon, CopyIcon, CheckIcon } from '../constants';
import { useLocale } from '../LocaleContext';
import { useAppContext } from '../hooks/useAppContext';
import { useAuth } from '../AuthContext';
import { QRCodeSVG } from 'qrcode.react';
import type { Theme } from '../App';


const SettingsCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-gray-700">
            <h3 className="text-lg font-semibold flex items-center gap-3 text-gray-800 dark:text-gray-100">
                {icon}
                {title}
            </h3>
        </div>
        <div className="p-4 sm:p-6">
            {children}
        </div>
    </div>
);

const ToggleSwitch: React.FC<{ label: string; description: string; enabled: boolean; setEnabled: (enabled: boolean) => void; }> = ({ label, description, enabled, setEnabled }) => (
    <div className="flex items-center justify-between">
        <div>
            <p className="font-medium text-gray-800 dark:text-gray-200">{label}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
        </div>
        <button
            type="button"
            className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${enabled ? 'bg-cyan-500' : 'bg-gray-200 dark:bg-gray-600'}`}
            onClick={() => setEnabled(!enabled)}
            aria-checked={enabled}
            role="switch"
        >
            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
    </div>
);

const TwoFactorSetupModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    data: { qr_code_url?: string; secret?: string; } | null;
    onVerify: (code: string) => void;
    isVerifying: boolean;
}> = ({ isOpen, onClose, data, onVerify, isVerifying }) => {
    const { t } = useLocale();
    const [code, setCode] = useState('');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if(isOpen) setCode('');
    }, [isOpen]);

    const handleCopy = () => {
        if(data?.secret) {
            navigator.clipboard.writeText(data.secret);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    }

    if (!isOpen || !data) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <div className="text-center mb-6">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">{t('settings.security.enable2FA')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Scan the QR code or enter the key manually to set up authenticator.</p>
                    </div>

                    {data.qr_code_url && (
                        <div className="flex justify-center mb-6 p-4 bg-white rounded-xl border border-gray-200 dark:border-gray-700 w-fit mx-auto">
                            <QRCodeSVG value={data.qr_code_url} size={200} />
                        </div>
                    )}

                    <div className="mb-6">
                        <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold mb-2 text-center">Manual Entry Key</p>
                        <div className="flex items-center justify-center gap-2 bg-gray-100 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-200 dark:border-gray-600 group cursor-pointer" onClick={handleCopy}>
                            <code className="font-mono text-lg font-bold text-gray-800 dark:text-gray-200 tracking-wider">
                                {data.secret}
                            </code>
                            <button className="text-gray-400 group-hover:text-cyan-500 transition-colors">
                                {copied ? <CheckIcon className="w-5 h-5 text-green-500" /> : <CopyIcon className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Verification Code</label>
                        <input 
                            type="text" 
                            value={code}
                            onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, '').substring(0, 6))}
                            className="form-input text-center text-2xl tracking-[0.5em] font-mono"
                            placeholder="000000"
                            maxLength={6}
                            autoFocus
                        />
                    </div>
                    
                    <div className="mt-6 flex gap-3">
                         <button onClick={onClose} className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                            {t('common.cancel')}
                        </button>
                         <button 
                            onClick={() => onVerify(code)} 
                            disabled={isVerifying || code.length !== 6} 
                            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg shadow-md hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                        >
                            {isVerifying ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Verifying...
                                </>
                            ) : "Verify & Enable"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};


const ProfileCard: React.FC = () => {
    const { t } = useLocale();
    const { currentUser, updateUser } = useAuth();
    const { handleSetUserAvatar, addToast } = useAppContext();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        fullName: `${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`.trim(),
        username: currentUser?.username || '',
        email: currentUser?.email || '',
        phone: currentUser?.phoneNumber || '',
    });

    useEffect(() => {
        if (currentUser) {
            setFormData({
                fullName: `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim(),
                username: currentUser.username || '',
                email: currentUser.email || '',
                phone: currentUser.phoneNumber || '',
            });
        }
    }, [currentUser]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                handleSetUserAvatar(reader.result as string);
                addToast("Avatar updated successfully!", "success");
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSaveProfile = (e: React.FormEvent) => {
        e.preventDefault();
        if(currentUser) {
            const [firstName, ...lastNameParts] = formData.fullName.split(' ');
            const lastName = lastNameParts.join(' ');
            updateUser({
                ...currentUser,
                firstName,
                lastName,
                username: formData.username,
                email: formData.email,
                phoneNumber: formData.phone,
            });
            addToast("Profile updated successfully!", "success");
        }
    };

    return (
        <SettingsCard title={t('settings.profile.title')} icon={<UserCircleIcon className="w-6 h-6" />}>
            <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative">
                        <img
                            src={currentUser?.avatar || `https://i.pravatar.cc/96?u=${currentUser?.id}`}
                            alt="Avatar"
                            className="w-24 h-24 rounded-full object-cover"
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute bottom-0 right-0 p-1.5 bg-white dark:bg-gray-700 rounded-full shadow-md hover:bg-gray-100 dark:hover:bg-gray-600"
                        >
                            <CameraIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                        </button>
                        <input type="file" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" accept="image/*" />
                    </div>
                    <div className="flex-1 w-full space-y-4">
                        <div>
                            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('settings.profile.fullName')}</label>
                            <input type="text" name="fullName" id="fullName" value={formData.fullName} onChange={handleChange} className="mt-1 w-full form-input" />
                        </div>
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('settings.profile.username')}</label>
                            <input type="text" name="username" id="username" value={formData.username} onChange={handleChange} className="mt-1 w-full form-input" />
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('settings.profile.email')}</label>
                        <input type="email" name="email" id="email" value={formData.email} onChange={handleChange} className="mt-1 w-full form-input" />
                    </div>
                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('settings.profile.phone')}</label>
                        <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleChange} className="mt-1 w-full form-input" />
                    </div>
                </div>
                <div className="flex justify-end">
                    <button type="submit" className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg shadow-md hover:opacity-90 transition-opacity">
                        {t('common.saveChanges')}
                    </button>
                </div>
            </form>
        </SettingsCard>
    );
};

const SecurityCard: React.FC = () => {
    const { t } = useLocale();
    const { currentUser, updateUser } = useAuth();
    const { addToast } = useAppContext();
    const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });
    const [passwordError, setPasswordError] = useState('');
    const [passwordStrength, setPasswordStrength] = useState(0);

    // 2FA State
    const [twoFactorData, setTwoFactorData] = useState<{ qr_code_url?: string; secret?: string; } | null>(null);
    const [is2FAEnabled, setIs2FAEnabled] = useState(currentUser?.is2FAEnabled || false);
    const [isLoading2FA, setIsLoading2FA] = useState(false);
    const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    
    useEffect(() => {
        if (currentUser) {
            setIs2FAEnabled(currentUser.is2FAEnabled || false);
        }
    }, [currentUser]);

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({...prev, [name]: value}));
        if(name === 'new') checkPasswordStrength(value);
    };
    
    const checkPasswordStrength = (password: string) => {
        let strength = 0;
        if (password.length > 5) strength++;
        if (password.length > 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        setPasswordStrength(strength);
    };

    const handleUpdatePassword = (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordData.new !== passwordData.confirm) {
            setPasswordError(t('settings.security.passwordMismatch'));
            return;
        }
        // TODO: Implement actual password change logic
        console.log("Password change requested:", passwordData);
        setPasswordError('');
        setPasswordData({ current: '', new: '', confirm: '' });
        addToast("Password updated successfully!", "success");
    };
    
    const strengthIndicator = () => {
        const labels = [t('settings.security.strength.veryWeak'), t('settings.security.strength.weak'), t('settings.security.strength.medium'), t('settings.security.strength.strong'), t('settings.security.strength.veryStrong')];
        const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-lime-500', 'bg-green-500'];
        return (
            <div className="flex items-center gap-2 mt-2">
                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                    <div className={`${colors[passwordStrength -1] || ''} h-2 rounded-full`} style={{ width: `${(passwordStrength / 5) * 100}%` }}></div>
                </div>
                <span className="text-xs text-gray-500 w-24 text-right">{labels[passwordStrength - 1]}</span>
            </div>
        );
    };

    const handleEnable2FA = async () => {
        setIsLoading2FA(true);
        try {
            const response = await fetch('https://nayt116.app.n8n.cloud/webhook-test/b368ee1b-7eb9-4aa3-ac93-167bfe096c31', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'enable',
                    user_id: currentUser?.id
                })
            });
            const data = await response.json();
            if (data.qr_code_url && data.secret) {
                setTwoFactorData(data);
                setIs2FAModalOpen(true);
            }
        } catch (error) {
            console.error("Error enabling 2FA:", error);
            addToast("Failed to start 2FA setup", "error");
        } finally {
            setIsLoading2FA(false);
        }
    };
    
    const handleVerify2FA = async (code: string) => {
        setIsVerifying(true);
        // Mock verification logic
        setTimeout(() => {
            if (code.length === 6 && /^\d+$/.test(code)) {
                setIs2FAEnabled(true);
                if(currentUser) updateUser({ ...currentUser, is2FAEnabled: true });
                setTwoFactorData(null);
                setIs2FAModalOpen(false);
                addToast("Two-Factor Authentication Enabled!", "success");
            } else {
                addToast("Invalid verification code", "error");
            }
            setIsVerifying(false);
        }, 1000);
    };
    
    const handleDisable2FA = () => {
        // In a real app, this would require confirmation (e.g. password or current 2FA code)
        setIs2FAEnabled(false);
        if(currentUser) updateUser({ ...currentUser, is2FAEnabled: false });
        addToast("2FA Disabled", "success");
    };

    return (
        <SettingsCard title={t('settings.security.title')} icon={<LockClosedIcon className="w-6 h-6" />}>
            <div className="space-y-8">
                <div>
                    <h4 className="font-medium text-gray-800 dark:text-gray-200">{t('settings.security.changePassword')}</h4>
                    <form onSubmit={handleUpdatePassword} className="mt-4 space-y-4">
                        <input type="password" name="current" placeholder={t('settings.security.currentPassword')} value={passwordData.current} onChange={handlePasswordChange} className="w-full form-input" />
                        <div>
                            <input type="password" name="new" placeholder={t('settings.security.newPassword')} value={passwordData.new} onChange={handlePasswordChange} className="w-full form-input" />
                            {passwordData.new && strengthIndicator()}
                        </div>
                        <input type="password" name="confirm" placeholder={t('settings.security.confirmPassword')} value={passwordData.confirm} onChange={handlePasswordChange} className="w-full form-input" />
                        {passwordError && <p className="text-sm text-red-500">{passwordError}</p>}
                        <div className="flex justify-end">
                            <button type="submit" className="px-4 py-2 bg-cyan-500 text-white font-semibold text-sm rounded-lg hover:bg-cyan-600 transition-colors">{t('settings.security.updatePassword')}</button>
                        </div>
                    </form>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700"></div>
                <div>
                    <h4 className="font-medium text-gray-800 dark:text-gray-200">{t('settings.security.twoFactor')}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{t('settings.security.twoFactorDesc')}</p>
                    <div className="mt-4">
                        {is2FAEnabled ? (
                            <button onClick={handleDisable2FA} className="px-4 py-2 bg-red-500 text-white font-semibold text-sm rounded-lg hover:bg-red-600">Disable 2FA</button>
                        ) : (
                             <button onClick={handleEnable2FA} disabled={isLoading2FA} className="px-4 py-2 bg-cyan-500 text-white font-semibold text-sm rounded-lg hover:bg-cyan-600 disabled:opacity-50 flex items-center gap-2">
                                {isLoading2FA && (
                                    <svg className="animate-spin -ml-1 mr-1 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                )}
                                {isLoading2FA ? "Generating..." : t('settings.security.enable2FA')}
                            </button>
                        )}
                    </div>
                </div>
            </div>
            <TwoFactorSetupModal 
                isOpen={is2FAModalOpen}
                onClose={() => setIs2FAModalOpen(false)}
                data={twoFactorData}
                onVerify={handleVerify2FA}
                isVerifying={isVerifying}
            />
        </SettingsCard>
    );
};

const AppearanceCard: React.FC = () => {
    const { t, locale, setLocale } = useLocale();
    const { theme, setTheme, addToast } = useAppContext();
    const { currentUser } = useAuth();
    const [isThemeLoading, setIsThemeLoading] = useState(false);
    const [isLangLoading, setIsLangLoading] = useState(false);

    const handleThemeChange = async (newTheme: Theme) => {
        if (!currentUser) return;
        setIsThemeLoading(true);

        try {
            const response = await fetch('https://nayt116.app.n8n.cloud/webhook-test/8cc79e1e-453b-4b9d-804f-59b086ae27c5', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: currentUser.id,
                    theme: newTheme,
                    language: locale,
                }),
            });

            const responseData = await response.json();
            const data = Array.isArray(responseData) ? responseData[0] : responseData;

            if (response.ok && data && data.success) {
                setTheme(data.settings.theme);
                addToast(data.message || "Theme updated!", "success");
            } else {
                throw new Error(data?.message || "Failed to update theme");
            }
        } catch (error: any) {
            console.error("Error updating theme:", error);
            addToast(error.message || "An error occurred while saving theme.", "error");
        } finally {
            setIsThemeLoading(false);
        }
    };
    
    const handleLanguageChange = async (newLocale: 'en' | 'ru') => {
        if (!currentUser) return;
        setIsLangLoading(true);

        try {
            const response = await fetch('https://nayt116.app.n8n.cloud/webhook-test/a26e7989-0c9f-4ee0-8c13-2ddd86091c5a', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: currentUser.id,
                    language: newLocale,
                }),
            });
            const responseData = await response.json();
            const data = Array.isArray(responseData) ? responseData[0] : responseData;
            
            if (response.ok && data && data.success) {
                setLocale(data.language || newLocale);
                addToast(data.message || "Language updated successfully!", "success");
            } else {
                throw new Error(data?.message || "Failed to update language.");
            }
        } catch (error: any) {
            console.error("Error updating language:", error);
            addToast(error.message || "An error occurred while saving language.", "error");
        } finally {
            setIsLangLoading(false);
        }
    };


    return (
        <SettingsCard title={t('settings.appearance.title')} icon={<PaintBrushIcon className="w-6 h-6" />}>
            <div className="space-y-6">
                <div>
                    <label className="font-medium text-gray-800 dark:text-gray-200">{t('settings.appearance.theme')}</label>
                    <div className="mt-2 grid grid-cols-2 gap-4">
                        <button onClick={() => handleThemeChange('light')} disabled={isThemeLoading} className={`p-4 border rounded-lg transition-all ${theme === 'light' ? 'border-cyan-500 ring-2 ring-cyan-500' : 'dark:border-gray-600'} disabled:opacity-50`}>
                            <SunIcon className="w-8 h-8 mx-auto text-yellow-500" />
                            <p className="mt-2 font-semibold text-center dark:text-gray-200">{t('settings.appearance.light')}</p>
                        </button>
                         <button onClick={() => handleThemeChange('dark')} disabled={isThemeLoading} className={`p-4 border rounded-lg transition-all ${theme === 'dark' ? 'border-cyan-500 ring-2 ring-cyan-500' : 'dark:border-gray-600'} disabled:opacity-50`}>
                            <MoonIcon className="w-8 h-8 mx-auto text-indigo-400" />
                            <p className="mt-2 font-semibold text-center dark:text-gray-200">{t('settings.appearance.dark')}</p>
                        </button>
                    </div>
                </div>
                 <div>
                    <label className="font-medium text-gray-800 dark:text-gray-200">{t('settings.appearance.language')}</label>
                    <div className="mt-2 relative">
                        <GlobeAltIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        <select
                            value={locale}
                            onChange={e => handleLanguageChange(e.target.value as 'en' | 'ru')}
                            disabled={isLangLoading}
                            className="w-full pl-10 pr-4 py-2 border rounded-lg appearance-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white disabled:opacity-50"
                        >
                            <option value="en">English</option>
                            <option value="ru">Русский</option>
                        </select>
                    </div>
                </div>
            </div>
        </SettingsCard>
    );
};

const NotificationsCard: React.FC = () => {
    const { t } = useLocale();
    const { currentUser } = useAuth();
    const { addToast } = useAppContext();

    const defaultNotifications = {
        emailNotifications: true,
        pushNotifications: false,
        tradeAlerts: true,
        weeklyReports: false,
    };

    const [notifications, setNotifications] = useState(currentUser?.notifications || defaultNotifications);
    const [initialNotifications, setInitialNotifications] = useState(currentUser?.notifications || defaultNotifications);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (currentUser?.notifications) {
            const userNotifications = {
                emailNotifications: currentUser.notifications.emailNotifications,
                pushNotifications: currentUser.notifications.pushNotifications,
                tradeAlerts: currentUser.notifications.tradeAlerts,
                weeklyReports: currentUser.notifications.weeklyReports,
            };
            setNotifications(userNotifications);
            setInitialNotifications(userNotifications);
        }
    }, [currentUser]);

    const hasChanges = JSON.stringify(notifications) !== JSON.stringify(initialNotifications);

    const handleSaveChanges = async () => {
        if (!currentUser) return;
        setIsSaving(true);
        try {
            const response = await fetch('https://nayt116.app.n8n.cloud/webhook-test/f7783879-71d0-4a68-898b-17a212604e16', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: currentUser.id,
                    ...notifications,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to save notification settings.");
            }
            
            addToast("Notification settings saved!", "success");
            setInitialNotifications(notifications); // Update baseline state

        } catch (error: any) {
            addToast(error.message || "An error occurred.", "error");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <SettingsCard title={t('settings.notifications.title')} icon={<BellIcon className="w-6 h-6" />}>
            <div className="space-y-4">
                <ToggleSwitch 
                    label={t('settings.notifications.email')} 
                    description={t('settings.notifications.emailDesc')} 
                    enabled={notifications.emailNotifications} 
                    setEnabled={val => setNotifications(p => ({...p, emailNotifications: val}))} 
                />
                <ToggleSwitch 
                    label={t('settings.notifications.push')} 
                    description={t('settings.notifications.pushDesc')} 
                    enabled={notifications.pushNotifications} 
                    setEnabled={val => setNotifications(p => ({...p, pushNotifications: val}))} 
                />
                <ToggleSwitch 
                    label={t('settings.notifications.tradeAlerts')} 
                    description={t('settings.notifications.tradeAlertsDesc')} 
                    enabled={notifications.tradeAlerts} 
                    setEnabled={val => setNotifications(p => ({...p, tradeAlerts: val}))} 
                />
                <ToggleSwitch 
                    label={t('settings.notifications.weeklyReports')} 
                    description={t('settings.notifications.weeklyReportsDesc')} 
                    enabled={notifications.weeklyReports} 
                    setEnabled={val => setNotifications(p => ({...p, weeklyReports: val}))} 
                />
            </div>
            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                <button 
                    onClick={handleSaveChanges}
                    disabled={!hasChanges || isSaving}
                    className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg shadow-md hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[140px]"
                >
                    {isSaving ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Saving...
                        </>
                    ) : (
                        t('common.saveChanges')
                    )}
                </button>
            </div>
        </SettingsCard>
    );
};


const DataCard: React.FC = () => {
    const { t } = useLocale();
    const { currentUser, logout } = useAuth();
    const { addToast } = useAppContext();
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [confirmationText, setConfirmationText] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    const handleConfirmDelete = async () => {
        if (confirmationText !== 'DELETE' || !currentUser) return;
        setIsDeleting(true);
        try {
            const response = await fetch('https://nayt116.app.n8n.cloud/webhook-test/4207b180-f331-46f0-b76a-5339df28db62', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: currentUser.id,
                    confirmation: 'DELETE',
                }),
            });

            const responseData = await response.json();
            const result = Array.isArray(responseData) ? responseData[0] : responseData;
            
            if (response.ok && result && result.success) {
                addToast(result.message || t("settings.data.deleteModal.message3"), 'success');
                setIsDeleteModalOpen(false);
                setTimeout(() => {
                    logout();
                }, 1500);
            } else {
                throw new Error(result?.message || 'Failed to delete account.');
            }

        } catch (error: any) {
            addToast(error.message || 'An error occurred.', 'error');
        } finally {
            setIsDeleting(false);
        }
    };
    
    const openDeleteModal = () => {
        setConfirmationText('');
        setIsDeleting(false);
        setIsDeleteModalOpen(true);
    };

    return (
        <SettingsCard title={t('settings.data.title')} icon={<TrashIcon className="w-6 h-6 text-red-500"/>}>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div>
                    <h4 className="font-medium text-gray-800 dark:text-gray-200">{t('settings.data.deleteAccount')}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('settings.data.deleteAccountDesc')}</p>
                </div>
                <button onClick={openDeleteModal} className="mt-4 sm:mt-0 px-4 py-2 bg-red-600 text-white font-semibold text-sm rounded-lg hover:bg-red-700 transition-colors shrink-0">{t('settings.data.deleteAccount')}</button>
            </div>
            {isDeleteModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-sm w-full">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">{t('settings.data.deleteModal.title1')}</h3>
                        <p className="text-sm mt-2 text-gray-600 dark:text-gray-400" dangerouslySetInnerHTML={{ __html: t('settings.data.deleteModal.message2') }}/>
                        <div className="mt-4">
                            <input
                                type="text"
                                value={confirmationText}
                                onChange={(e) => setConfirmationText(e.target.value)}
                                className="w-full form-input"
                                placeholder='DELETE'
                                aria-label="Confirmation text for account deletion"
                            />
                        </div>
                        <div className="mt-4 flex justify-end gap-2">
                            <button onClick={() => setIsDeleteModalOpen(false)} disabled={isDeleting} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg">{t('common.cancel')}</button>
                            <button 
                                onClick={handleConfirmDelete} 
                                disabled={confirmationText !== 'DELETE' || isDeleting}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[140px]"
                            >
                                {isDeleting ? (
                                     <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                ) : (
                                    t('settings.data.deleteModal.confirm')
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </SettingsCard>
    );
}


const SettingsPage: React.FC = () => {
    const { t } = useLocale();
    const { logout } = useAuth();
    
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">{t('settings.title')}</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">{t('settings.subtitle')}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <ProfileCard />
                    <SecurityCard />
                </div>
                <div className="space-y-6">
                    <AppearanceCard />
                    <NotificationsCard />
                </div>
            </div>
            <DataCard />
            <div className="flex justify-end">
                 <button 
                    onClick={logout}
                    className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-100 font-semibold rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                    <ArrowRightOnRectangleIcon className="w-5 h-5" />
                    {t('settings.logout')}
                </button>
            </div>
        </div>
    );
};

export default SettingsPage;