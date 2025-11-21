import React, { useState, useEffect } from 'react';
import type { ApiConnection } from '../../types';
import { useLocale } from '../../LocaleContext';
import { ExclamationTriangleIcon } from '../../constants';

const ApiConnectionModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (api: ApiConnection) => void;
    apiToEdit?: ApiConnection;
}> = ({ isOpen, onClose, onSave, apiToEdit }) => {
    const { t } = useLocale();
    const isEditMode = !!apiToEdit;

    const initialFormState = {
        exchange: '' as 'Binance' | 'Coinbase' | 'Kraken' | '',
        apiKey: '',
        apiSecret: '',
        passphrase: '',
    };

    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        if (isEditMode && isOpen) {
            setFormData({
                exchange: apiToEdit.exchange,
                apiKey: apiToEdit.apiKey,
                apiSecret: apiToEdit.apiSecret,
                passphrase: apiToEdit.passphrase || '',
            });
        } else if (!isEditMode && isOpen) {
            setFormData(initialFormState);
        }
    }, [apiToEdit, isEditMode, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalConnection: ApiConnection = {
            id: isEditMode ? apiToEdit.id : crypto.randomUUID(),
            exchange: formData.exchange as 'Binance' | 'Coinbase' | 'Kraken',
            apiKey: formData.apiKey,
            apiSecret: formData.apiSecret,
            passphrase: formData.passphrase,
            // These are defaults/placeholders, backend should handle the real values
            status: isEditMode ? apiToEdit.status : 'Connected',
            lastSync: isEditMode ? apiToEdit.lastSync : 'Just now',
            permissions: isEditMode ? apiToEdit.permissions : ['Read'],
            stats: isEditMode ? apiToEdit.stats : { tradesImported: 0, created: new Date().toISOString().split('T')[0] },
        };
        onSave(finalConnection);
        onClose();
    };

    const isFormValid = formData.exchange && formData.apiKey && formData.apiSecret;

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <div className="p-8">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6 text-center">
                            {isEditMode ? t('apis.modal.editTitle') : t('apis.modal.title')}
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="exchange" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('apis.modal.exchange')}</label>
                                <select id="exchange" name="exchange" value={formData.exchange} onChange={handleChange} required className="form-input" disabled={isEditMode}>
                                    <option value="" disabled>{t('apis.modal.selectExchange')}</option>
                                    <option>Binance</option>
                                    <option>Coinbase</option>
                                    <option>Kraken</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('apis.apiKey')}</label>
                                <input type="text" id="apiKey" name="apiKey" value={formData.apiKey} onChange={handleChange} required placeholder={t('apis.modal.apiKeyPlaceholder')} className="form-input" />
                            </div>
                            <div>
                                <label htmlFor="apiSecret" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('apis.apiSecret')}</label>
                                <input type="password" id="apiSecret" name="apiSecret" value={formData.apiSecret} onChange={handleChange} required placeholder={t('apis.modal.apiSecretPlaceholder')} className="form-input" />
                            </div>
                            <div>
                                <label htmlFor="passphrase" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('apis.modal.passphrase')}</label>
                                <input type="password" id="passphrase" name="passphrase" value={formData.passphrase} onChange={handleChange} placeholder={t('apis.modal.passphrasePlaceholder')} className="form-input" />
                            </div>
                            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-500/30 rounded-lg flex items-start gap-3">
                                <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-yellow-800 dark:text-yellow-200" dangerouslySetInnerHTML={{ __html: t('apis.modal.warning') }} />
                            </div>
                            <div className="flex items-center justify-end gap-4 pt-4">
                                <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">
                                    {t('common.cancel')}
                                </button>
                                <button type="submit" disabled={!isFormValid} className="px-6 py-2 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg shadow-md hover:opacity-90 transition-opacity disabled:opacity-50">
                                    {isEditMode ? t('common.saveChanges') : t('apis.modal.connect')}
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ApiConnectionModal;