import type { Trade, Strategy } from '../types';

const CUD_TRADES_WEBHOOK_URL = 'https://nayt116.app.n8n.cloud/webhook-test/32ca30f1-c38a-424c-8d79-dfa4cfcf6803';
const WEBHOOK_SUCCESS_MESSAGE = "Action was done successfully!";

const prepareTradePayload = (trade: Trade, strategies: Strategy[]) => {
    const { strategy, time, ...tradeData } = trade;
    const fullDate = new Date(`${trade.date}T${trade.time || '00:00:00'}`).toISOString();

    let finalStrategyId = strategy;
    if (strategy) {
        const isId = strategies.some(s => s.id === strategy);
        if (!isId) {
            const foundByName = strategies.find(s => s.name === strategy);
            if (foundByName) {
                finalStrategyId = foundByName.id;
            }
        }
    }

    return { ...tradeData, date: fullDate, strategy_id: finalStrategyId };
};

interface Callbacks {
    onSuccess: () => void;
    onError: (error: Error) => void;
}

export const saveTrade = async (trade: Trade, isEditing: boolean, userId: string, strategies: Strategy[], { onSuccess, onError }: Callbacks) => {
    const event = isEditing ? 'edit' : 'add';
    const payload = { event, user_id: userId, trade: prepareTradePayload(trade, strategies) };

    try {
        const response = await fetch(CUD_TRADES_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const responseText = await response.text();
        if (response.ok && responseText === WEBHOOK_SUCCESS_MESSAGE) {
            onSuccess();
        } else {
            throw new Error(responseText || `Webhook failed with status ${response.status}`);
        }
    } catch (error: any) {
        onError(error);
    }
};

export const updateTrade = async (trade: Trade, userId: string, strategies: Strategy[], { onSuccess, onError }: Callbacks) => {
    await saveTrade(trade, true, userId, strategies, { onSuccess, onError });
};


export const deleteTrade = async (tradeId: string, userId: string, { onSuccess, onError }: Callbacks) => {
    const payload = { event: 'delete', user_id: userId, trade: { id: tradeId } };
    try {
        const response = await fetch(CUD_TRADES_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const responseText = await response.text();
        if (response.ok && responseText === WEBHOOK_SUCCESS_MESSAGE) {
            onSuccess();
        } else {
            throw new Error(responseText || `Webhook failed with status ${response.status}`);
        }
    } catch (error: any) {
        onError(error);
    }
};