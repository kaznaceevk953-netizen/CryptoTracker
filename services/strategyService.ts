
import type { Strategy } from '../types';

const CUD_STRATEGY_WEBHOOK_URL = 'https://nayt116.app.n8n.cloud/webhook-test/a293dc93-34d8-4711-938d-f8e61e1b6aa5';
const WEBHOOK_SUCCESS_MESSAGE = "The data was successfully UPDATED!!!";

const prepareStrategyPayload = (strategy: Strategy) => {
    const { createdDate, lastUsed, ...rest } = strategy;
    return {
      ...rest,
      tags: strategy.tags.join(', '),
      focusCoins: strategy.focusCoins.join(', '),
    };
};

interface Callbacks {
    onSuccess: () => void;
    onError: (error: Error) => void;
}

export const saveStrategy = async (strategy: Strategy, isEditing: boolean, userId: string, { onSuccess, onError }: Callbacks) => {
    const event = isEditing ? 'edit' : 'add';
    const payload = { event, user_id: userId, strategy: prepareStrategyPayload(strategy) };

    try {
        const response = await fetch(CUD_STRATEGY_WEBHOOK_URL, {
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

export const deleteStrategy = async (strategyId: string, userId: string, { onSuccess, onError }: Callbacks) => {
    const payload = { event: 'delete', user_id: userId, strategy: { id: strategyId } };
    try {
        const response = await fetch(CUD_STRATEGY_WEBHOOK_URL, {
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