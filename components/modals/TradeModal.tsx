
import React, { useState, useEffect, useMemo } from 'react';
import type { Trade, Strategy } from '../../types';
import { useLocale } from '../../LocaleContext';

const TradeModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (trade: Trade) => void;
    strategies: Strategy[];
    tradeToEdit?: Trade;
}> = ({ isOpen, onClose, onSave, strategies, tradeToEdit }) => {
    const { t } = useLocale();
    const isEditMode = !!tradeToEdit;
    const initialFormState: Omit<Trade, 'id' | 'pnl'> & { pnl?: number } = {
        coin: '', coinShort: '', type: 'Buy', date: '', time: '', exchange: 'Binance',
        quantity: 0, entryPrice: 0, exitPrice: 0, fee: 0, hash: '', notes: '',
    };
    
    const [formData, setFormData] = useState(initialFormState);
    const [calculatedPnl, setCalculatedPnl] = useState(0);

    useEffect(() => {
        if (isEditMode && isOpen) {
            setFormData(tradeToEdit);
            setCalculatedPnl(tradeToEdit.pnl);
        } else {
            setFormData(initialFormState);
            setCalculatedPnl(0);
        }
    }, [tradeToEdit, isEditMode, isOpen]);
    
    useEffect(() => {
        const { exitPrice, entryPrice, quantity, fee } = formData;
        const pnl = (Number(exitPrice) - Number(entryPrice)) * Number(quantity) - Number(fee);
        setCalculatedPnl(pnl || 0);
    }, [formData.exitPrice, formData.entryPrice, formData.quantity, formData.fee]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const newState = { ...prev, [name]: value };
            if (name === 'coin') {
                newState.coinShort = value.substring(0, 4).toUpperCase();
            }
            return newState;
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalTrade = {
            ...formData,
            id: isEditMode ? tradeToEdit.id : crypto.randomUUID(),
            pnl: calculatedPnl,
            quantity: Number(formData.quantity),
            entryPrice: Number(formData.entryPrice),
            exitPrice: Number(formData.exitPrice),
            fee: Number(formData.fee),
        };
        onSave(finalTrade);
        onClose();
    };

    const isFormValid = useMemo(() => {
        const { coin, date, time, quantity, entryPrice, exitPrice, fee } = formData;

        if (!coin.trim() || !date.trim() || !time.trim()) {
            return false;
        }

        const quantityStr = String(quantity);
        const entryPriceStr = String(entryPrice);
        const exitPriceStr = String(exitPrice);
        const feeStr = String(fee);

        if (quantityStr.trim() === '' || entryPriceStr.trim() === '' || exitPriceStr.trim() === '' || feeStr.trim() === '') {
             return false;
        }

        if (Number(quantity) <= 0 || Number(entryPrice) <= 0 || Number(exitPrice) <= 0) {
            return false;
        }

        if (Number(fee) < 0 || isNaN(Number(fee))) {
            return false;
        }

        return true;
    }, [formData]);


    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <div className="p-6 border-b dark:border-gray-700">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{isEditMode ? t('trades.modal.editTitle') : t('trades.modal.addTitle')}</h2>
                    </div>
                    <div className="p-6 max-h-[70vh] overflow-y-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('trades.modal.coin')}*</label><input type="text" name="coin" value={formData.coin} onChange={handleChange} className="mt-1 w-full form-input" required /></div>
                             <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('trades.modal.type')}</label><select name="type" value={formData.type} onChange={handleChange} className="mt-1 w-full form-input"><option>{t('trades.modal.buy')}</option><option>{t('trades.modal.sell')}</option></select></div>
                             <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('trades.modal.date')}*</label><input type="date" name="date" value={formData.date} onChange={handleChange} className="mt-1 w-full form-input" required/></div>
                             <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('trades.modal.time')}*</label><input type="time" name="time" value={formData.time} onChange={handleChange} className="mt-1 w-full form-input" step="1" required/></div>
                             <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('trades.modal.exchange')}</label><select name="exchange" value={formData.exchange} onChange={handleChange} className="mt-1 w-full form-input"><option>Binance</option><option>Coinbase</option><option>Kraken</option></select></div>
                             <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('trades.modal.strategy')}</label><select name="strategy" value={formData.strategy || ''} onChange={handleChange} className="mt-1 w-full form-input"><option value="">{t('common.none')}</option>{strategies.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                             <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('trades.modal.quantity')}*</label><input type="number" step="any" name="quantity" value={formData.quantity} onChange={handleChange} className="mt-1 w-full form-input" required/></div>
                             <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('trades.modal.entryPrice')}*</label><input type="number" step="any" name="entryPrice" value={formData.entryPrice} onChange={handleChange} className="mt-1 w-full form-input" required/></div>
                             <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('trades.modal.exitPrice')}*</label><input type="number" step="any" name="exitPrice" value={formData.exitPrice} onChange={handleChange} className="mt-1 w-full form-input" required/></div>
                             <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('trades.modal.fees')}*</label><input type="number" step="any" name="fee" value={formData.fee} onChange={handleChange} className="mt-1 w-full form-input" required/></div>
                             <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('trades.modal.hash')}</label><input type="text" name="hash" value={formData.hash} onChange={handleChange} className="mt-1 w-full form-input"/></div>
                             <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('trades.modal.notes')}</label><textarea name="notes" value={formData.notes} onChange={handleChange} rows={3} className="mt-1 w-full form-input"></textarea></div>
                        </div>
                         <div className={`mt-4 p-3 rounded-lg text-center font-bold text-lg ${calculatedPnl >= 0 ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300'}`}>
                            {t('trades.modal.calculatedPnl')}: ${calculatedPnl.toFixed(2)}
                        </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-3 flex justify-end gap-4 rounded-b-2xl">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">{t('common.cancel')}</button>
                        <button type="submit" disabled={!isFormValid} className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-green-400 text-white font-semibold rounded-lg shadow-md hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed">
                          {isEditMode ? t('common.saveChanges') : t('trades.addTrade')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TradeModal;
